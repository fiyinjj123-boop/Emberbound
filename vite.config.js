import { defineConfig } from 'vite';
import { attachOnlineRooms } from './server/online-rooms.js';

function onlineRooms() {
  const attach = (server) => {
    const rooms = attachOnlineRooms(server.httpServer);
    server.httpServer.once('close', () => rooms.close());
  };
  return {
    name: 'emberbound-online-rooms',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Emberbound/' : './',
  plugins: [onlineRooms()],
  build: { chunkSizeWarningLimit: 700 },
});

