# Santa's Robot Workshop

A regular browser website, not an iOS application. Nine selectable building-brick and robot math missions unlock scrambled symbols. A shared countdown from **5 to 1** animates them into **3D-PRINTER**.

**Play:** https://djezzzl.github.io/son_new_year_2027/

**Source:** https://github.com/djezzzl/son_new_year_2027

## Open the story

Use Node.js 22 or newer:

```sh
npm start
```

Open **http://localhost:4173**. Runtime dependencies and a build step are not needed.

To open it in Safari on an iPad connected to the same Wi-Fi:

```sh
npm start -- --host 0.0.0.0
```

Open `http://YOUR-COMPUTER-LAN-IP:4173` on the iPad. Use the computer's Wi-Fi/LAN address, not `localhost` or `0.0.0.0`. The computer must stay running; allow port 4173 through its firewall if needed. No app installation is required.

For a permanent website, upload `index.html`, `styles.css`, `src/`, and `assets/` to any static web host. Use HTTPS. The local server is for development/home use, not an internet-facing production server.

### GitHub Pages

The `Publish Christmas story` workflow tests and deploys the website whenever `master` is pushed. In the repository's **Settings > Pages**, select **GitHub Actions** as the source. Only `index.html`, `styles.css`, `src/`, and `assets/` are included in the deployed site; development files and tests stay in the repository.

To update the public story, change the files and push to `master`. The repository and Pages site are public, including any recordings you add to `assets/`.

## What is included

- Nine approved questions, selectable in any order.
- Numeric answer input with iPad keyboard support, two optional hints per question, and unlimited retries.
- One unique reward per question, including separate tiles for the two R characters.
- A deliberately scrambled symbol tray; the hyphen appears only during the finale.
- A deliberate **Start the magic** button after all nine answers. Count aloud together.
- Glowing animated reveal, optional final video, replay, and confirmed parent reset.
- Browser-local progress, visible storage/media errors, reduced-motion support, and inline video controls.
- Original robot illustrations and brick-inspired styling; no external images, fonts, tracking, or accounts.

The site works immediately in text-first mode. Actual Santa recordings are not included.

## Add your Santa recordings

Create `assets/videos/` and put your recordings there. Export MP4 using **H.264 video and AAC audio**, preferably 720p or 1080p. Landscape 16:9 suits the mission panel; portrait recordings also fit without cropping. Keep each question clip short, speak slowly, and do not say its answer or symbol.

Edit the matching entries in `src/content.js`, for example:

```js
export const videos = {
  welcome: 'assets/videos/welcome.mp4',
  delivery: 'assets/videos/delivery.mp4',
  production: 'assets/videos/production.mp4',
  energy: 'assets/videos/energy.mp4',
  repair: 'assets/videos/repair.mp4',
  wheels: 'assets/videos/wheels.mp4',
  sequence: 'assets/videos/sequence.mp4',
  fleet: 'assets/videos/fleet.mp4',
  crates: 'assets/videos/crates.mp4',
  build: 'assets/videos/build.mp4',
  finale: 'assets/videos/finale.mp4',
};
```

Leave any entry `null` until its video is ready. Clips have native play/replay controls and do not autoplay, so Safari does not require sound autoplay permissions. Questions can be answered without finishing a clip. Filenames must match exactly, including case.

For a physical gift hunt, set `giftLocation` in the same file:

```js
export const giftLocation = 'Your next clue is waiting beside the Christmas tree!';
```

It appears only after the reveal. Leave it empty to omit the instruction.

### Recording scripts

**Welcome:** "Ho ho ho! Hello, young inventor! I have a special surprise for you. Hidden in my robot workshop are nine mystery symbols. Choose any mission, solve its puzzle, and collect a symbol. There's no rush, and you can ask for a hint. When you have them all, we'll count down together and let Christmas magic uncover the surprise!"

For each mission, start with a short greeting such as "Welcome to the assembly bay, inventor!" and read its question below. Keep each clip independent: missions can be chosen in any order. You can add encouragement such as "Take your time. I love seeing how you think!"

| Video key | Question to read | Parent's answer |
| --- | --- | --- |
| `delivery` | Santa's workshop has 48 red bricks and 37 blue bricks. A robot uses 29 bricks to build a vehicle. How many bricks remain? | 56 |
| `production` | Each robot needs 14 pieces. Santa builds 6 robots and a charging station that needs 18 more pieces. How many pieces does he use altogether? | 102 |
| `energy` | There are 96 energy cubes to share equally among 8 robots. How many cubes does each robot receive? | 12 |
| `repair` | A mechanic has 125 spare parts. She uses 47 to repair a truck and 38 to repair a robot. How many parts remain? | 40 |
| `wheels` | There are 7 boxes with 8 wheels in each. The builders use 19 wheels. How many wheels are left? | 37 |
| `sequence` | A robot displays 12, 19, 28, 39, 52. The jumps grow by the same amount each time. What number comes next? | 67 |
| `fleet` | Three large robots need 24 bricks each. Two small robots need 18 bricks each. How many bricks are needed altogether? | 108 |
| `crates` | Four identical crates contain the same number of bricks. There are also 17 loose bricks. Altogether, Santa counts 85 bricks. How many bricks are in each crate? | 17 |
| `build` | Santa has 126 bricks. He builds 7 vehicles using 14 bricks each, then shares all the remaining bricks equally among 4 robots. How many bricks does each robot get? | 7 |

**Finale** (available after the animated reveal): "You discovered it! Your gift is a 3D printer! It builds real objects, one little layer at a time. What would you love to invent? With a grown-up helping, you can learn to turn your ideas into things you can hold. Merry Christmas, inventor!"

The website supplies the countdown, so do not put another countdown in the finale recording. The text on screen covers the essential instructions even without videos.

## Before Christmas

Try the complete adventure on the actual iPad, including playing every recording. Check the volume and Wi-Fi. Use **Grown-up corner > Reset adventure** afterward so the first visit starts with no collected symbols.

Progress belongs to this browser and website address. Changing devices, ports, or domains starts separate progress. Private browsing and browser storage policies may prevent saving; the site warns visibly and remains playable while open.

This is a surprise experience, not a secure puzzle system: answers and the gift name exist in the client source. Keep recordings private unless you intentionally want them publicly accessible.

## Development checks

```sh
npm install
npm test
npx playwright install chromium webkit
npm run test:browser
```

The browser suite covers Chromium and WebKit in iPad portrait and landscape, arbitrary mission order, retries, hints, persistence, video fallback, countdown/reveal, reduced motion, and reset. Playwright's Linux WebKit build needs its supported system libraries; see its installation output if they are missing. Use `npm run test:browser -- --project=chromium` for Chromium alone.

The small video in `test/fixtures/briefing.mp4` is a generated, silent test pattern for playback checks, not a Santa recording.
