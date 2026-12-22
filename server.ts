import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';
import { type ClientMessage, type ServerMessage } from './shared/gameData.ts';
import { GameManager } from './server/gameEngine.ts';

interface ConnectedClient {
  ws: WebSocket;
  roomCode: string | null;
  playerId: string | null;
}

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const clients = new Set<ConnectedClient>();

  const sendToClient = (client: ConnectedClient, msg: ServerMessage) => {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(msg));
    }
  };

  const gameManager = new GameManager((roomCode: string) => {
    for (const client of clients) {
      if (client.roomCode === roomCode && client.playerId) {
        const state = gameManager.getSanitizedState(roomCode, client.playerId);
        if (state) sendToClient(client, { type: 'state', state });
      }
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  wss.on('connection', (ws) => {
    const client: ConnectedClient = { ws, roomCode: null, playerId: null };
    clients.add(client);

    ws.on('message', (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientMessage;
      } catch {
        sendToClient(client, { type: 'error', message: 'Dữ liệu gửi lên không hợp lệ.' });
        return;
      }

      if (msg.type === 'ping') {
        sendToClient(client, { type: 'pong' });
        return;
      }

      if (msg.type === 'create_room') {
        const res = gameManager.createRoom(msg.playerName);
        client.roomCode = res.roomCode;
        client.playerId = res.playerId;
        const state = gameManager.getSanitizedState(res.roomCode, res.playerId);
        if (state) sendToClient(client, { type: 'state', state });
        return;
      }

      if (msg.type === 'join_room') {
        const res = gameManager.joinRoom(msg.roomCode, msg.playerName, msg.playerId);
        if ('error' in res) {
          sendToClient(client, { type: 'error', message: res.error });
          return;
        }
        client.roomCode = res.roomCode;
        client.playerId = res.playerId;
        const state = gameManager.getSanitizedState(res.roomCode, res.playerId);
        if (state) sendToClient(client, { type: 'state', state });
        return;
      }

      if (!client.roomCode || !client.playerId) {
        sendToClient(client, { type: 'error', message: 'Bạn chưa tham gia phòng nào.' });
        return;
      }

      let error: string | null = null;
      switch (msg.type) {
        case 'set_mode':
          error = gameManager.setMode(client.roomCode, client.playerId, msg.mode);
          break;
        case 'set_char_count':
          error = gameManager.setCharCount(client.roomCode, client.playerId, msg.count);
          break;
        case 'add_bots':
          error = gameManager.addBots(client.roomCode, client.playerId);
          break;
        case 'remove_bots':
          error = gameManager.removeBots(client.roomCode, client.playerId);
          break;
        case 'draft_char':
          error = gameManager.draftChar(client.roomCode, client.playerId, msg.charId);
          break;
        case 'start_game':
          error = gameManager.startGame(client.roomCode, client.playerId);
          break;
        case 'move_pawn':
          error = gameManager.movePawn(client.roomCode, client.playerId, msg.roomId);
          break;
        case 'stay_put':
          error = gameManager.stayPut(client.roomCode, client.playerId);
          break;
        case 'make_suggestion':
          error = gameManager.makeSuggestion(
            client.roomCode,
            client.playerId,
            msg.suspectCardId,
            msg.weaponCardId
          );
          break;
        case 'respond_disprove':
          error = gameManager.respondDisprove(
            client.roomCode,
            client.playerId,
            msg.cardId,
            msg.fakeNoCard
          );
          break;
        case 'ack_disprove':
          error = gameManager.ackDisprove(client.roomCode, client.playerId);
          break;
        case 'ack_room_clue':
          error = gameManager.ackRoomClue(client.roomCode, client.playerId);
          break;
        case 'solve_artifact':
          error = gameManager.solveArtifact(
            client.roomCode,
            client.playerId,
            msg.artifactId,
            msg.optionId
          );
          break;
        case 'use_ability':
          error = gameManager.useAbility(client.roomCode, client.playerId);
          break;
        case 'use_item':
          error = gameManager.useItem(client.roomCode, client.playerId, msg.itemUid);
          break;
        case 'purify_dread':
          error = gameManager.purifyDread(client.roomCode, client.playerId);
          break;
        case 'traitor_sabotage':
          error = gameManager.traitorSabotage(client.roomCode, client.playerId);
          break;
        case 'traitor_redact':
          error = gameManager.traitorRedact(client.roomCode, client.playerId);
          break;
        case 'traitor_swap_clue':
          error = gameManager.traitorSwapClue(client.roomCode, client.playerId);
          break;
        case 'make_accusation':
          error = gameManager.makeAccusation(
            client.roomCode,
            client.playerId,
            msg.suspectCardId,
            msg.weaponCardId,
            msg.roomCardId,
            msg.accompliceCardId
          );
          break;
        case 'restart_lobby':
          error = gameManager.restartLobby(client.roomCode, client.playerId);
          break;
        case 'set_bot_speed':
          error = gameManager.setBotSpeed(client.roomCode, client.playerId, msg.speed);
          break;
        case 'ready_to_play':
          error = gameManager.readyToPlay(client.roomCode, client.playerId);
          break;
        case 'call_meeting':
          error = gameManager.callMeeting(client.roomCode, client.playerId);
          break;
        case 'send_meeting_chat':
          error = gameManager.sendMeetingChat(client.roomCode, client.playerId, msg.text);
          break;
        case 'cast_meeting_vote':
          error = gameManager.castMeetingVote(client.roomCode, client.playerId, msg.targetCharId);
          break;
        case 'leave_room':
          gameManager.leaveRoom(client.roomCode, client.playerId);
          client.roomCode = null;
          client.playerId = null;
          break;
      }

      if (error) {
        sendToClient(client, { type: 'error', message: error });
      }
    });

    ws.on('close', () => {
      if (client.roomCode && client.playerId) {
        gameManager.setDisconnected(client.roomCode, client.playerId);
      }
      clients.delete(client);
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Khu Tập Thể Cũ server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
