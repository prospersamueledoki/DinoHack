# 🦖 DinoHack

**One dinosaur. Two experiences. Unlimited chaos.**

![DinoHack Demo](assets/DinoHack-demo.gif)

DinoHack is a dependency-free, open-source browser gaming project featuring two independent experiences: a game modification toolkit for compatible Chrome-Dino-style games and an original standalone arcade runner.

## 🎮 Two Ways to Play

### 1. DinoHack Mod

Take control of compatible web-hosted Dino runner games with a collection of gameplay modifications and enhancements.

**Available editions:**
- **DevTools Edition** — Inject DinoHack directly through the browser's Developer Tools console.
- **Chrome Extension** — Activate DinoHack on supported tabs through a Manifest V3 browser extension.

### 2. DinoHack Arcade

An original standalone 2D arcade runner built from scratch.

Play independently of Chromium's built-in dinosaur game, using modern browsers including Chrome, Edge, Brave, Firefox and Safari.

## ⚡ Quick Start

### DinoHack Arcade

1. Download or clone this repository.
2. Open `arcade/index.html` in a modern browser.
3. Start playing!

No build process, package installation or third-party dependencies required.

**Controls**

| Key | Action |
|---|---|
| `Space` / `ArrowUp` | Jump |
| `ArrowDown` | Duck |
| `F` / `J` | Fire |
| `P` | Pause |
| `R` | Restart after game over |

Touch devices automatically use on-screen controls.

### DinoHack Mod — DevTools Edition

1. Open a compatible web-hosted Dino runner.
2. Open Developer Tools (`F12`).
3. Navigate to the Console.
4. Paste the contents of `browser-hack/devtools/dinohack.js`.
5. Press Enter.

The modification exposes a JavaScript API through `window.dinoHack`.

Try:

```javascript
dinoHack.godMode()
dinoHack.autoPlay()
dinoHack.shoot()
dinoHack.destroy()
```

**Compatibility note:** The DevTools edition expects a game exposing the Chromium-style `Runner.getInstance()` API. It is not designed to work with every dinosaur game.

It cannot be injected into Chrome's protected `chrome://dino` page through a normal browser extension.

### DinoHack Mod — Chrome Extension

1. Navigate to `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `browser-hack/extension` folder.
5. Open a compatible web-hosted Dino runner.
6. Click the DinoHack extension icon.
7. Select **Activate on this tab**.

The extension uses Chrome's `activeTab` and `scripting` permissions. Injection happens only after the user explicitly activates it on the current tab.

Browser-internal pages, Chrome Web Store pages and other restricted pages cannot be injected into.

## 📁 Repository Structure

```text
DinoHack/
├── browser-hack/
│   ├── devtools/
│   │   └── dinohack.js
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
├── assets/
│   └── DinoHack-demo.gif
├── LICENSE
├── CONTRIBUTING.md
└── CHANGELOG.md
```

## 🛡️ Project Principles

DinoHack is built around a few simple principles:

- No third-party runtime dependencies.
- No analytics, tracking, accounts or advertisements.
- No remote code execution.
- Reversible modifications.
- Original, independent Arcade gameplay.
- Both editions remain independently usable.

## 🚀 What's Next?

DinoHack is just getting started.

Future development may include:

- Improved dinosaur sprites and animations.
- More weapons and gameplay abilities.
- Power-ups and boss encounters.
- Sound effects and additional visual effects.
- Persistent upgrades and progression.
- Progressive Web App (PWA) support.
- More arcade gameplay features.

Follow the repository to keep up with development and future releases.

## 🤝 Contributing

Contributions, bug reports, ideas and suggestions are welcome!

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## 📜 License

DinoHack is released under the **MIT License**.

See [LICENSE](LICENSE) for details.

---

**Made with JavaScript and a little dinosaur chaos. 🦖**
