import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { questions } from '../src/game.js';

const answers = [56, 102, 12, 40, 37, 67, 108, 17, 7];
const pageErrors = new WeakMap();

test.beforeEach(({ page }) => {
  pageErrors.set(page, []);
  page.on('pageerror', error => pageErrors.get(page).push(error.message));
});

test.afterEach(({ page }) => {
  expect(pageErrors.get(page), 'The story must not raise uncaught JavaScript errors').toEqual([]);
});

async function openChallenge(page, number) {
  await page.locator(`[data-question-index="${number}"]`).click();
  await expect(page.locator('#question-dialog')).toBeVisible();
}

async function answerChallenge(page, number, answer) {
  await openChallenge(page, number);
  await page.getByLabel('Your answer').fill(String(answer));
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('#answer-feedback')).toContainText('You unlocked');
  await page.getByRole('button', { name: 'Back to workshop' }).click();
}

test('touch-friendly home, retries, hints and persistent rewards', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: "Santa's robot workshop" })).toBeVisible();
  await expect(page.locator('[data-question-index]')).toHaveCount(9);
  await expect(page.getByRole('button', { name: 'Start the magic' })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const sizes = await page.locator('[data-question-index]').evaluateAll(
    cards => cards.map(card => ({ width: card.offsetWidth, height: card.offsetHeight })),
  );
  expect(sizes.every(size => size.width >= 44 && size.height >= 44)).toBe(true);
  await openChallenge(page, 3);
  await expect(page.locator('#question-video')).toBeVisible();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('#answer-feedback')).toContainText('Type an answer');
  await page.getByLabel('Your answer').fill('41');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('#answer-feedback')).toContainText('try again');
  await page.getByRole('button', { name: 'Give me a hint' }).click();
  await expect(page.locator('#hint-text')).not.toBeEmpty();
  await page.getByLabel('Your answer').fill('40');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('#answer-feedback')).toContainText('You unlocked');
  await page.getByRole('button', { name: 'Back to workshop' }).click();
  await page.reload();
  await expect(page.locator('#progress-label')).toHaveText('1 of 9 symbols collected');
  await expect(page.locator('[data-question-index="3"]')).toBeDisabled();
  await expect(page.locator('.symbol-tile.collected')).toHaveCount(1);
});

test('all nine rewards, deliberate countdown, ordered reveal and replay', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  for (const number of [8, 2, 5, 0, 7, 1, 6, 4, 3]) {
    await answerChallenge(page, number, answers[number]);
  }
  await expect(page.locator('.symbol-tile.collected')).toHaveCount(9);
  await expect(page.locator('#progress-label')).toHaveText('9 of 9 symbols collected');
  await page.getByRole('button', { name: 'Start the magic' }).click();
  for (const number of ['5', '4', '3', '2', '1']) {
    await expect(page.locator('#countdown-number')).toHaveText(number);
  }
  await expect(page.locator('#reveal-word')).toHaveAttribute('aria-label', '3D-PRINTER');
  await expect(page.locator('#reveal-message')).toBeVisible();
  expect(await page.locator('#reveal-word .reveal-tile').allTextContents()).toEqual(
    ['3', 'D', '-', 'P', 'R', 'I', 'N', 'T', 'E', 'R'],
  );
  const positions = await page.locator('#reveal-word .reveal-tile').evaluateAll(
    tiles => tiles.map(tile => tile.getBoundingClientRect().left),
  );
  expect(positions.every((left, index) => index === 0 || left > positions[index - 1])).toBe(true);
  await page.getByRole('button', { name: 'Back to workshop' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Replay the magic' })).toBeEnabled();
  await page.getByRole('button', { name: 'Replay the magic' }).click();
  await expect(page.locator('#countdown-number')).toHaveText('5');
});

test('parent reset requires confirmation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await answerChallenge(page, 0, 56);
  await page.getByRole('button', { name: 'Grown-up corner' }).click();
  await page.getByRole('button', { name: 'Reset adventure' }).click();
  await expect(page.locator('#reset-confirmation')).toBeVisible();
  await page.getByRole('button', { name: 'Keep progress' }).click();
  await expect(page.locator('#progress-label')).toHaveText('1 of 9 symbols collected');
  await page.getByRole('button', { name: 'Reset adventure' }).click();
  await page.getByRole('button', { name: 'Yes, start over' }).click();
  await page.getByRole('button', { name: 'Close grown-up corner' }).click();
  await expect(page.locator('#progress-label')).toHaveText('0 of 9 symbols collected');
});

test('storage failures are visible without blocking play', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error('Storage unavailable'); };
  });
  await page.goto('/');
  await answerChallenge(page, 0, 56);
  await expect(page.locator('#storage-notice')).toContainText('cannot be saved');
  await expect(page.locator('#progress-label')).toHaveText('1 of 9 symbols collected');
});

test('corrupt saves are reported and the adventure remains playable', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('santas-robot-workshop-v1', '{'));
  await page.goto('/');
  await expect(page.locator('#storage-notice')).toContainText('could not be read');
  await answerChallenge(page, 1, 102);
  await expect(page.locator('#progress-label')).toHaveText('1 of 9 symbols collected');
});

test('configured Santa videos have inline controls and broken videos fall back to text', async ({ page }) => {
  const fixture = await readFile(new URL('./fixtures/briefing.mp4', import.meta.url));
  await page.route('**/src/content.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export const videos = {welcome: '/assets/videos/briefing.mp4', delivery: '/assets/videos/briefing.mp4', production: '/assets/videos/missing.mp4'}; export const giftLocation = '';`,
  }));
  await page.route('**/assets/videos/briefing.mp4', route => {
    const range = route.request().headers().range;
    const match = range?.match(/^bytes=(\d+)-(\d*)$/);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), fixture.length - 1) : fixture.length - 1;
      return route.fulfill({
        status: 206, contentType: 'video/mp4',
        headers: { 'Content-Range': `bytes ${start}-${end}/${fixture.length}`, 'Accept-Ranges': 'bytes' },
        body: fixture.subarray(start, end + 1),
      });
    }
    return route.fulfill({ contentType: 'video/mp4', body: fixture });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'A message from Santa' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, young inventor!' })).toBeVisible();
  await expect(page.locator('#welcome-video')).toBeVisible();
  await page.getByRole('button', { name: "Let's explore" }).click();
  await openChallenge(page, 0);
  await expect(page.locator('#question-video')).toBeVisible();
  await expect(page.locator('#question-video')).toHaveAttribute('playsinline', '');
  await expect(page.locator('#question-video')).toHaveAttribute('controls', '');
  await expect.poll(() => page.locator('#question-video').evaluate(video => video.readyState)).toBeGreaterThanOrEqual(1);
  await page.locator('#question-video').evaluate(video => video.play());
  await expect.poll(() => page.locator('#question-video').evaluate(video => video.currentTime)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Back to workshop' }).click();
  await openChallenge(page, 1);
  await expect(page.locator('#video-error')).toContainText("couldn't load");
  await expect(page.locator('#santa-placeholder')).toBeVisible();
  await expect(page.locator('#question-text')).toContainText('14 pieces');
});

test('recorded videos load for the welcome, each mission and the finale', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'A message from Santa' }).click();
  await expect(page.locator('#welcome-video')).toHaveAttribute('src', 'assets/videos/welcome.mp4');
  await expect.poll(() => page.locator('#welcome-video').evaluate(video => video.readyState)).toBeGreaterThanOrEqual(1);
  await page.getByRole('button', { name: "Let's explore" }).click();
  for (const [index, question] of questions.entries()) {
    await openChallenge(page, index);
    await expect(page.locator('#question-video')).toHaveAttribute('src', `assets/videos/${question.id}.mp4`);
    await expect.poll(() => page.locator('#question-video').evaluate(video => video.readyState)).toBeGreaterThanOrEqual(1);
    await page.getByRole('button', { name: 'Back to workshop' }).click();
  }
  await page.evaluate(ids => {
    localStorage.setItem('santas-robot-workshop-v1', JSON.stringify({ version: 1, solved: ids, revealed: false }));
  }, questions.map(question => question.id));
  await page.reload();
  await page.getByRole('button', { name: 'Start the magic' }).click();
  await expect(page.locator('#final-video')).toHaveAttribute('src', 'assets/videos/finale.mp4', { timeout: 8000 });
  await expect.poll(() => page.locator('#final-video').evaluate(video => video.readyState)).toBeGreaterThanOrEqual(1);
});

test('countdown can be cancelled and reduced motion still shows the final gift', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(ids => {
    localStorage.setItem('santas-robot-workshop-v1', JSON.stringify({ version: 1, solved: ids, revealed: false }));
  }, questions.map(question => question.id));
  await page.goto('/');
  await page.getByRole('button', { name: 'Start the magic' }).click();
  await expect(page.locator('#countdown-number')).toHaveText('5');
  await expect(page.locator('#reveal-dialog [data-close]')).toBeFocused();
  await page.getByRole('button', { name: 'Back to workshop' }).click();
  await expect(page.locator('#reveal-dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Start the magic' }).click();
  await expect(page.locator('#reveal-message')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#reveal-word')).toHaveAttribute('aria-label', '3D-PRINTER');
  await expect(page.locator('#reveal-announcement')).toHaveAttribute('role', 'status');
  await expect(page.locator('#reveal-announcement')).toContainText('3D printer');
  await expect(page.locator('#reveal-dialog [data-close]')).toBeFocused();
});
