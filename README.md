# Emberbound

A browser-playable 3D creature adventure set in Astra.

## Play online

The game is served by a Node.js WebSocket server so players can host rooms and join with a six-character code. On Render, the included `render.yaml` and `Dockerfile` build the game and online room server together.

## Local development

```sh
pnpm install
pnpm dev
```

## Production

```sh
pnpm install
pnpm build
pnpm start
```

The production server serves the built game and online rooms on the same port. Set `PORT` in the hosting environment.

## Deployment

Deploy the repository as a Render Blueprint using `render.yaml`. The Docker build creates the original biome terrain maps, builds the 3D client, and starts the WebSocket server.
