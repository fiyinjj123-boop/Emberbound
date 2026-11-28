# Emberbound Web

Emberbound is a browser-playable 3D creature adventure with five large biomes, online two-player rooms, battles, quests, a shop, a home, and mobile controls.

## Run it

With Node.js installed, open this folder in PowerShell and run:

```powershell
./Start-Website.ps1
```

Then open the local address Vite prints (usually `http://localhost:5173`). The development server also provides the online room service. Keep its terminal open while playing.

For the built game, run `npm start` from this folder or double-click `dist/PLAY-EMBERBOUND.bat`. The game server serves the website and its WebSocket room service together. Keep its window open while playing.

## Build for hosting

```powershell
./Build-Website.ps1
```

Run `npm run build` to create the approximately 25 MB game in `dist/`. Online rooms require the Node server in this project; static-only hosting will display the game but cannot connect online rooms. To let friends join from outside your computer, deploy this Node server on a public host with WebSocket support and HTTPS.

## First launch on GitHub Pages

The included GitHub Actions workflow builds the game and publishes it to:

`https://fiyinjj123-boop.github.io/Emberbound/`

In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source. The first publish then starts automatically after the workflow is added to `main`.

GitHub Pages hosts the playable solo game. Online rooms need a separate live WebSocket server; they are not available on this static first-launch site. The included `server.mjs` can still power online rooms when deployed to a WebSocket-capable host later.

## Controls

- Move: **WASD**, **Space** to jump, **Shift** to crouch, **E** to interact.
- Online: choose **ONLINE PLAY**, host a room, then share its six-character code. Friends join with that code.
- Battle: **1/2** for moves or items, **G** guard, **C** befriend, **R** retreat/rest.
- Camera: **right-click** to lock the mouse and move to look; **Esc** unlocks; scroll to zoom; **F5** switches perspective; **F6** resets it.
- Mobile: drag the left stick and use the right-side action buttons.

