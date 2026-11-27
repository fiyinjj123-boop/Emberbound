import { WebSocketServer, WebSocket } from 'ws';

const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function attachOnlineRooms(httpServer) {
  const rooms = new Map();
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
  const send = (socket, message) => {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };
  const roomCode = () => {
    let code;
    do { code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(''); }
    while (rooms.has(code));
    return code;
  };
  const broadcast = (room, sender, message) => {
    for (const peer of room.players) if (peer !== sender) send(peer, message);
  };

  httpServer.on('upgrade', (request, socket, head) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path !== '/multiplayer') return;
    sockets.handleUpgrade(request, socket, head, (client) => sockets.emit('connection', client, request));
  });

  sockets.on('connection', (client) => {
    client.roomCode = null;
    client.playerId = 0;
    client.lastMoveAt = 0;
    client.on('message', (raw) => {
      let message;
      try { message = JSON.parse(raw.toString()); } catch { return send(client, { type: 'room-error', message: 'That message could not be read.' }); }
      if (!message || typeof message.type !== 'string') return;

      if (message.type === 'create-room') {
        if (client.roomCode) return;
        const code = roomCode();
        const initialX = Number(message.x), initialZ = Number(message.z), initialYaw = Number(message.yaw);
        const room = {
          players: [client], area: Math.max(0, Math.min(4, Math.floor(Number(message.area) || 0))),
          questStep: Math.max(0, Math.min(4, Math.floor(Number(message.questStep) || 0))),
          latest: [initialX, initialZ, initialYaw].every(Number.isFinite) ? {
            x: Math.max(-36, Math.min(36, initialX)), z: Math.max(-36, Math.min(36, initialZ)),
            yaw: Math.atan2(Math.sin(initialYaw), Math.cos(initialYaw)),
            area: Math.max(0, Math.min(4, Math.floor(Number(message.area) || 0))),
            questStep: Math.max(0, Math.min(4, Math.floor(Number(message.questStep) || 0))), jump: 0, crouch: false,
          } : null,
        };
        rooms.set(code, room);
        client.roomCode = code; client.playerId = 1;
        send(client, { type: 'room-created', room: code, playerId: 1 });
        return;
      }

      if (message.type === 'join-room') {
        const code = String(message.room ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        const room = rooms.get(code);
        if (!room) return send(client, { type: 'room-error', message: 'Room not found. Check the code and try again.' });
        if (room.players.length >= 2) return send(client, { type: 'room-error', message: 'That room already has two players.' });
        if (client.roomCode) return;
        room.players.push(client);
        client.roomCode = code; client.playerId = 2;
        send(client, { type: 'room-joined', room: code, playerId: 2, area: room.area, questStep: room.questStep, peer: room.latest });
        broadcast(room, client, { type: 'peer-joined', playerId: 2, area: room.area, questStep: room.questStep });
        return;
      }

      const room = rooms.get(client.roomCode);
      if (!room) return;
      if (message.type === 'move') {
        const now = Date.now();
        if (now - client.lastMoveAt < 35) return;
        client.lastMoveAt = now;
        const x = Number(message.x), z = Number(message.z), yaw = Number(message.yaw);
        if (![x, z, yaw].every(Number.isFinite)) return;
        const move = {
          x: Math.max(-36, Math.min(36, x)), z: Math.max(-36, Math.min(36, z)),
          yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)),
          area: Math.max(0, Math.min(4, Math.floor(Number(message.area) || 0))),
          questStep: Math.max(0, Math.min(4, Math.floor(Number(message.questStep) || 0))),
          jump: Math.max(0, Math.min(2, Number(message.jump) || 0)), crouch: Boolean(message.crouch),
        };
        room.area = move.area; room.questStep = Math.max(room.questStep, move.questStep); room.latest = move;
        broadcast(room, client, { type: 'peer-move', playerId: client.playerId, ...move });
      } else if (message.type === 'leave') {
        client.close(1000, 'Left room');
      }
    });

    client.on('close', () => {
      const room = rooms.get(client.roomCode);
      if (!room) return;
      room.players = room.players.filter((peer) => peer !== client);
      broadcast(room, client, { type: 'peer-left' });
      if (!room.players.length) rooms.delete(client.roomCode);
    });
  });

  return { close: () => sockets.close() };
}
