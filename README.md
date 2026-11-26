# DinoHack

**One dinosaur. Two experiences. Unlimited chaos.**

DinoHack is a dependency-free, open-source browser gaming project with two separate editions:

- **DinoHack Mod** — a reversible JavaScript modification for compatible web-hosted Chrome-Dino-style games. Includes a DevTools build and a Manifest V3 extension.
- **DinoHack Arcade** — an original standalone 2D arcade runner that works in modern browsers, including Chrome, Edge, Brave, Firefox and Safari.

## Quick start

### DinoHack Arcade

Open `arcade/index.html` in a modern browser. No build step or package installation is required.

Controls:
- `Space` / `ArrowUp`: jump
- `ArrowDown`: duck
- `F` / `J`: fire
- `P`: pause
- `R`: restart after game over

On touch devices, use the on-screen controls.

### DinoHack Mod — DevTools

1. Open a compatible web-hosted Dino runner.
2. Open DevTools → Console.
3. Paste the contents of `browser-hack/devtools/dinohack.js`.
4. Press Enter.

The mod exposes `window.dinoHack`. Try `dinoHack.godMode()`, `dinoHack.autoPlay()`, `dinoHack.shoot()` and `dinoHack.destroy()`.

**Compatibility:** the DevTools edition expects a game exposing the Chromium-style `Runner.getInstance()` API. It is not a universal hack for every dinosaur game. It cannot be injected into Chrome's protected `chrome://dino` page by a normal extension.

### DinoHack Mod — Chrome extension

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose **Load unpacked**.
4. Select the `browser-hack/extension` folder.
5. Open a compatible web-hosted Dino runner and click the DinoHack extension icon.
6. Press **Activate on this tab**.

The extension uses `activeTab` and `scripting`: it only injects after the user explicitly activates it on the current tab. Browser-internal pages, Chrome Web Store pages and other restricted pages cannot be injected into.

## Repository layout

```text
DinoHack/
├── browser-hack/
│   ├── devtools/dinohack.js
│   └── extension/
│       ├── manifest.json
│       ├── popup.html
│       ├── popup.css
│       └── popup.js
├── arcade/
│   ├── index.html
│   ├── styles.css
│   └── src/
│       ├── game.js
│       ├── renderer.js
│       └── input.js
├── LICENSE
├── CONTRIBUTING.md
└── CHANGELOG.md
```

## Project principles

- No third-party runtime dependencies.
- No analytics, accounts, tracking or ads.
- No remote code execution.
- Modifications should be reversible.
- Arcade gameplay is original and independent of Chromium's game code.
- Keep the two editions independently usable.

## Current status

This is the initial playable scaffold. Arcade currently includes movement, jumping, ducking, firing, cacti, drones, collisions, score, pause/restart and touch controls. Boss waves, persistent upgrades, sound, sprites and PWA packaging are planned follow-ups.

## License

MIT. See [LICENSE](LICENSE).
