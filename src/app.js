import { questions, createState, checkAnswer, solveQuestion, canReveal, revealGift, restoreState, finalTiles } from './game.js';
import { videos, giftLocation } from './content.js';
import { icon } from './art.js';

const $ = selector => document.querySelector(selector);
const storageKey = 'santas-robot-workshop-v1';
let state = createState();
let activeQuestion;
let hintIndex = 0;
let revealRun = 0;

function showStorageNotice(message) {
  $('#storage-notice').textContent = message;
  $('#storage-notice').hidden = false;
}

function loadProgress() {
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch (error) {
    console.warn('Workshop storage unavailable:', error);
    showStorageNotice('Progress cannot be loaded or saved on this browser. You can still play; keep this page open.');
    return;
  }
  try {
    state = restoreState(saved);
  } catch (error) {
    console.warn('Invalid workshop progress:', error);
    showStorageNotice('Saved progress could not be read. A fresh adventure is ready; use the grown-up corner to reset the save.');
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    $('#storage-notice').hidden = true;
  } catch (error) {
    console.warn('Workshop progress could not be saved:', error);
    showStorageNotice('Progress cannot be saved on this browser. You can still play; keep this page open.');
  }
}

function renderWorkshop() {
  $('#progress-label').textContent = `${state.solved.length} of 9 symbols collected`;
  $('#symbol-tray').innerHTML = questions.map((question, index) => {
    const solved = state.solved.includes(question.id);
    return `<div class="symbol-tile ${question.color} ${solved ? 'collected' : ''}" aria-label="${solved ? `Collected symbol ${question.symbol}` : `Mystery symbol ${index + 1}, not collected`}"><span>${solved ? question.symbol : '?'}</span><i aria-hidden="true"></i></div>`;
  }).join('');
  $('#question-grid').innerHTML = questions.map((question, index) => {
    const solved = state.solved.includes(question.id);
    return `<button class="mission-card ${question.color} ${solved ? 'solved' : ''}" type="button" data-question-index="${index}" ${solved ? 'disabled' : ''}><div class="card-top"><span class="card-number">0${index + 1}</span><span class="card-status">${solved ? 'COMPLETE' : 'MISSION'}</span></div><div class="card-content"><span class="mission-icon">${icon(question.icon)}</span><div><h3>${question.title}</h3><span class="card-category">${question.category}</span></div><span class="card-arrow" aria-hidden="true">${solved ? '&#10003;' : '&#8599;'}</span></div><div class="card-footer"><span>${solved ? 'Symbol collected' : 'Solve & collect a symbol'}</span><span aria-hidden="true">${solved ? question.symbol : '&#10022;'}</span></div></button>`;
  }).join('');
  const ready = canReveal(state);
  $('#magic-button').disabled = !ready;
  $('#magic-button').innerHTML = `${state.revealed ? 'Replay the magic' : 'Start the magic'} <span aria-hidden="true">&#10022;</span>`;
  $('#magic-description').textContent = ready
    ? 'All symbols found! Gather together and count down from 5.'
    : 'Find all 9 symbols to unlock the big surprise.';
  $('#collection-status').textContent = ready ? 'READY FOR MAGIC' : "LET'S FIND THEM";
  $('.magic-panel').classList.toggle('ready', ready);
}

function configureVideo(video, placeholder, notice, path) {
  video.pause();
  video.removeAttribute('src');
  video.hidden = true;
  video.load();
  if (placeholder) placeholder.hidden = !path ? false : true;
  notice.hidden = true;
  video.onerror = () => {
    video.hidden = true;
    if (placeholder) placeholder.hidden = false;
    notice.textContent = "Santa's video couldn't load. You can still read the message and continue.";
    notice.hidden = false;
  };
  if (path) {
    video.src = path;
    video.hidden = false;
  }
}

function openQuestion(index) {
  activeQuestion = questions[index];
  if (!activeQuestion || state.solved.includes(activeQuestion.id)) return;
  hintIndex = 0;
  $('#question-category').textContent = activeQuestion.category;
  $('#question-number').textContent = `MISSION 0${index + 1} / 09`;
  $('#question-title').textContent = activeQuestion.title;
  $('#question-text').textContent = activeQuestion.text;
  $('#question-dialog').setAttribute('aria-labelledby', 'question-title');
  $('#question-dialog').setAttribute('aria-describedby', 'question-text');
  $('#question-visual').innerHTML = `<span class="mission-icon ${activeQuestion.color}">${icon(activeQuestion.icon)}</span>${activeQuestion.visual.map(label => `<span class="visual-chip">${label}</span>`).join('')}`;
  $('#answer-form').hidden = false;
  $('#answer-form').reset();
  $('#answer-input').removeAttribute('aria-invalid');
  $('#answer-feedback').textContent = '';
  $('#answer-feedback').className = 'answer-feedback';
  $('#reward-display').hidden = true;
  $('#hint-area').hidden = false;
  $('#hint-text').textContent = '';
  $('#hint-button').disabled = false;
  $('#hint-button').innerHTML = '<span aria-hidden="true">&#10022;</span> Give me a hint';
  configureVideo($('#question-video'), $('#santa-placeholder'), $('#video-error'), videos[activeQuestion.id]);
  $('#question-dialog').showModal();
}

$('#question-grid').addEventListener('click', event => {
  const card = event.target.closest('[data-question-index]');
  if (card) openQuestion(Number(card.dataset.questionIndex));
});

$('#answer-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!activeQuestion) return;
  const input = $('#answer-input').value;
  const result = checkAnswer(activeQuestion.id, input);
  const feedback = $('#answer-feedback');
  if (result !== 'correct') {
    feedback.textContent = {
      empty: 'Type an answer, then we can check it together.',
      invalid: 'Use a whole number for your answer, like 42.',
      incorrect: "Not quite yet. Take another look and try again. You've got this!",
    }[result];
    $('#answer-input').setAttribute('aria-invalid', 'true');
    $('#answer-input').focus();
    $('#answer-input').select();
    return;
  }
  state = solveQuestion(state, activeQuestion.id, input);
  saveProgress();
  renderWorkshop();
  feedback.textContent = `Brilliant thinking! You unlocked the symbol ${activeQuestion.symbol}.`;
  feedback.classList.add('success');
  $('#answer-form').hidden = true;
  $('#hint-area').hidden = true;
  $('#reward-symbol').textContent = activeQuestion.symbol;
  $('#reward-symbol').className = `reward-symbol ${activeQuestion.color}`;
  $('#reward-display').hidden = false;
  $('#question-video').pause();
  $('#mission-back').focus();
});

$('#hint-button').addEventListener('click', () => {
  $('#hint-text').textContent = activeQuestion.hints[hintIndex];
  hintIndex += 1;
  const finished = hintIndex >= activeQuestion.hints.length;
  $('#hint-button').disabled = finished;
  $('#hint-button').textContent = finished ? 'Take your time. You can do this!' : 'One more hint';
});

document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.close).close());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => {
    dialog.querySelectorAll('video').forEach(video => video.pause());
    if (dialog.id === 'reveal-dialog') revealRun += 1;
  });
});

$('#welcome-button').addEventListener('click', () => {
  configureVideo($('#welcome-video'), $('#welcome-placeholder'), $('#welcome-video-error'), videos.welcome);
  $('#welcome-dialog').showModal();
});

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function startMagic() {
  if (!canReveal(state) || $('#reveal-dialog').open) return;
  const run = ++revealRun;
  const word = $('#reveal-word');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  word.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  word.classList.remove('revealed');
  word.setAttribute('aria-label', 'Nine scrambled mystery symbols');
  word.innerHTML = questions.map(question => `<span class="reveal-tile ${question.color}" data-tile-id="${question.id}">${question.symbol}</span>`).join('');
  $('#reveal-message').hidden = true;
  $('#countdown-number').hidden = false;
  $('#reveal-heading').textContent = "Let's count down together!";
  $('#reveal-instructions').textContent = 'Say the numbers out loud. Something wonderful is coming...';
  $('#countdown-number').textContent = '5';
  $('#reveal-announcement').textContent = '';
  $('#reveal-dialog').showModal();
  $('#reveal-dialog [data-close]').focus({ preventScroll: true });
  for (let number = 5; number >= 1; number -= 1) {
    $('#countdown-number').textContent = String(number);
    await wait(1000);
    if (run !== revealRun) return;
  }
  $('#countdown-number').hidden = true;
  $('#reveal-heading').textContent = 'A little Christmas magic...';
  $('#reveal-instructions').textContent = 'Your mystery symbols are finding their places!';
  const origins = new Map([...word.children].map(tile => [tile.dataset.tileId, tile.getBoundingClientRect()]));
  for (const tile of finalTiles()) {
    let element = word.querySelector(`[data-tile-id="${tile.id}"]`);
    if (!element) {
      element = document.createElement('span');
      element.className = `reveal-tile ${tile.color}`;
      element.dataset.tileId = tile.id;
      element.textContent = tile.symbol;
    }
    word.append(element);
  }
  if (!reducedMotion) {
    for (const element of word.children) {
      const before = origins.get(element.dataset.tileId);
      const after = element.getBoundingClientRect();
      if (before) {
        element.animate([
          { transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) rotate(-8deg)`, filter: 'brightness(1)' },
          { transform: 'translate(0, -24px) rotate(5deg)', filter: 'brightness(1.8)', offset: 0.65 },
          { transform: 'translate(0, 0) rotate(0)', filter: 'brightness(1)' },
        ], { duration: 1600, easing: 'cubic-bezier(.22,.7,.22,1)' });
      } else {
        element.animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1600 });
      }
    }
    await wait(1650);
    if (run !== revealRun) return;
  }
  word.classList.add('revealed');
  word.setAttribute('aria-label', '3D-PRINTER');
  $('#reveal-heading').textContent = 'You discovered your surprise!';
  $('#reveal-instructions').textContent = 'Something wonderful for a wonderful imagination.';
  $('#reveal-message').hidden = false;
  $('#gift-location').textContent = giftLocation;
  $('#gift-location').hidden = !giftLocation;
  configureVideo($('#final-video'), null, $('#final-video-error'), videos.finale);
  state = revealGift(state);
  saveProgress();
  renderWorkshop();
  $('#reveal-dialog [data-close]').focus({ preventScroll: true });
  $('#reveal-announcement').textContent = 'Your Christmas surprise is a 3D printer. Merry Christmas, inventor!';
}

$('#magic-button').addEventListener('click', startMagic);
$('#parent-button').addEventListener('click', () => {
  $('#reset-confirmation').hidden = true;
  $('#reset-button').hidden = false;
  const configured = Object.values(videos).filter(Boolean).length;
  $('#video-setup-status').textContent = `${configured} of 11 Santa videos configured.`;
  $('#parent-dialog').showModal();
});
$('#reset-button').addEventListener('click', () => {
  $('#reset-confirmation').hidden = false;
  $('#reset-button').hidden = true;
  $('#cancel-reset').focus();
});
$('#cancel-reset').addEventListener('click', () => {
  $('#reset-confirmation').hidden = true;
  $('#reset-button').hidden = false;
  $('#reset-button').focus();
});
$('#confirm-reset').addEventListener('click', () => {
  state = createState();
  saveProgress();
  renderWorkshop();
  $('#reset-confirmation').hidden = true;
  $('#reset-button').hidden = false;
  $('#reset-button').focus();
});

loadProgress();
renderWorkshop();
