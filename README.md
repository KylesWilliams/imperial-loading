# Imperial Loading

[![CI](https://github.com/KylesWilliams/imperial-loading/actions/workflows/tests.yml/badge.svg)](https://github.com/KylesWilliams/imperial-loading/actions)

**v0.1.0 development preview · MIT · HTML / CSS / JavaScript**

An original, game-mode-neutral static loading interface for Garry's Mod. No backend, package installation, external fonts, third-party artwork, analytics or required network services. The interface presents real client-reported status, file progress and server metadata rather than inventing connection progress.

## Features

- Three original visual themes: Obsidian, Herald and Glacier.
- English and Turkish interface labels, selected by the game language when reported.
- Configurable brand, subtitle, community rules and rotating tips.
- Server name, map, game mode, maximum slots and elapsed display.
- File download counts, status and current resource from game callbacks.
- Explicit browser demo; no simulated progress during real connections.
- No collection or display of SteamID or loading URL. Host-level logging is outside this project.

## Preview

Open index.html in a browser with the query parameter `?demo=1`, or serve the folder locally:

```sh
python -m http.server 8000
```

Visit http://localhost:8000/?demo=1 to see the synthetic example. Append `&theme=herald` or `&theme=glacier` for alternate palettes. Edit config.js before deployment. The default page waits for real client callbacks.

## Installation

Host the contents of main on a static HTTPS host, then set the server's loading URL in its own configuration:

```text
sv_loadingurl "https://YOUR-HOST.example/"
```

Do not append SteamID or other player identifiers to the URL. Use the five JavaScript loading callbacks described in the [Facepunch documentation](https://wiki.facepunch.com/gmod/Loading_URL). This page does not send game data anywhere. The percentage reflects reported file counts only, not connection completion or download bytes; no percentage is displayed until both counts are available and consistent.

## Validation

Run `node tests/loading.test.js` with Node.js 22. Automated tests cover state, invalid counts, callback behavior and ignored identifiers. Browser visual checks, old renderer compatibility and in-game callback delivery remain unverified. CSS variables have basic color fallbacks, but exact theme rendering is not guaranteed on legacy renderers.

## Legacy edition

The former Imperial Legacy Jedi vs Sith screen is preserved unchanged on the separate [legacy-jedi-vs-sith branch](https://github.com/KylesWilliams/imperial-loading/tree/legacy-jedi-vs-sith). The MIT license on main applies to the new original project, not to third-party material in the archived version. If your server was using the previous main-hosted page, redeploy the archived branch separately before switching it to the new interface.

Part of [Imperial Open Source](https://github.com/KylesWilliams/imperial-docs). Independent project, not affiliated with Facepunch or Valve.
