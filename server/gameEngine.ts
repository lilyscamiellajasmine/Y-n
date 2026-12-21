import crypto from 'crypto';
import {
  APARTMENT_RULES,
  CARD_BY_ID,
  CHARACTERS,
  CHAR_BY_ID,
  CharacterId,
  ClueCard,
  GameMode,
  GameOverInfo,
  GamePhase,
  LogEntry,
  MotiveSummary,
  PawnState,
  PlayerInfo,
  PublicRoomState,
  ROOM_BY_ID,
  ROOM_CARDS,
  ROOMS,
  RoomId,
  SuggestionState,
  TurnStage,
  VictimDossier,
  WEAPON_CARDS,
  getValidMoves,
} from '../shared/gameData';
import { CHARACTER_STORIES, generateMurderMotive } from '../shared/motives';

interface BotMemory {
  knownCards: Set<string>;
}

interface InternalRoom {
  roomCode: string;
  hostId: string;
  mode: GameMode;
  targetCharCount: 4 | 5 | 6;
  phase: GamePhase;
  players: PlayerInfo[];
  round: number;
  dread: number;
  maxDread: number;
  lampStabilizedRound: number | null;
  lockedRoomId: RoomId | null;
  lockedUntilRound: number | null;
  hauntedRoomId: RoomId;
  turnOrder: CharacterId[];
  activeSuspectCards: ClueCard[];
  victim: VictimDossier | null;
  motive: MotiveSummary | null;
  currentTurnIdx: number;
  turnStage: TurnStage;
  pawns: Partial<Record<CharacterId, PawnState>>;
  solution: {
    suspect: ClueCard;
    weapon: ClueCard;
    room: ClueCard;
  } | null;
  traitorOwnerId: string | null;
  traitorCharIds: CharacterId[];
  suggestion: SuggestionState | null;
  pendingDisproveReveal: {
    toOwnerId: string;
    fromCharId: CharacterId;
    card: ClueCard;
  } | null;
  logs: LogEntry[];
  gameOver: GameOverInfo | null;
  knownByPlayer: Record<string, Set<string>>;
  privateHintsByPlayer: Record<string, { id: string; text: string; cardId?: string }[]>;
  botMemories: Partial<Record<CharacterId, BotMemory>>;
  botTimer: NodeJS.Timeout | null;
  lastActivityAt: number;
}

const BOT_NAMES = [
  'Chú Hải (Bot)',
  'Cô Mai (Bot)',
  'Anh Tuấn (Bot)',
  'Chị Lan (Bot)',
  'Bác Phúc (Bot)',
  'Em Linh (Bot)',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeRoomCode(existing: Set<string>): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!existing.has(code)) return code;
  }
  return crypto.randomBytes(2).toString('hex').toUpperCase();
}

function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

export class GameManager {
  private rooms = new Map<string, InternalRoom>();
  private onStateChange: (roomCode: string) => void;

  constructor(onStateChange: (roomCode: string) => void) {
    this.onStateChange = onStateChange;
    setInterval(() => {
      const now = Date.now();
      for (const [code, room] of this.rooms.entries()) {
        const anyConnected = room.players.some((p) => !p.isBot && p.connected);
        if (!anyConnected && now - room.lastActivityAt > 3 * 60 * 60 * 1000) {
          if (room.botTimer) clearTimeout(room.botTimer);
          this.rooms.delete(code);
        }
      }
    }, 10 * 60 * 1000);
  }

  getRoom(roomCode: string): InternalRoom | undefined {
    return this.rooms.get(roomCode.toUpperCase());
  }

  createRoom(playerName: string): { roomCode: string; playerId: string } {
    const cleanName = (playerName || 'Cư dân').trim().slice(0, 16) || 'Cư dân';
    const roomCode = makeRoomCode(new Set(this.rooms.keys()));
    const playerId = uid('p');

    const room: InternalRoom = {
      roomCode,
      hostId: playerId,
      mode: '4-6P',
      targetCharCount: 4,
      phase: 'LOBBY',
      players: [
        {
          id: playerId,
          name: cleanName,
          isHost: true,
          isBot: false,
          connected: true,
          draftedChars: ['bao_ve'],
        },
      ],
      round: 1,
      dread: 0,
      maxDread: 10,
      lampStabilizedRound: null,
      lockedRoomId: null,
      lockedUntilRound: null,
      hauntedRoomId: 'phong_404',
      turnOrder: [],
      activeSuspectCards: [],
      victim: null,
      motive: null,
      currentTurnIdx: 0,
      turnStage: 'MOVE',
      pawns: {},
      solution: null,
      traitorOwnerId: null,
      traitorCharIds: [],
      suggestion: null,
      pendingDisproveReveal: null,
      logs: [],
      gameOver: null,
      knownByPlayer: {},
      privateHintsByPlayer: {},
      botMemories: {},
      botTimer: null,
      lastActivityAt: Date.now(),
    };

    this.rooms.set(roomCode, room);
    return { roomCode, playerId };
  }

  joinRoom(
    roomCodeInput: string,
    playerName: string,
    existingPlayerId?: string
  ): { roomCode: string; playerId: string } | { error: string } {
    const roomCode = roomCodeInput.trim().toUpperCase();
    const room = this.rooms.get(roomCode);
    if (!room) {
      return { error: `Không tìm thấy phòng "${roomCode}". Vui lòng kiểm tra lại mã phòng.` };
    }
    room.lastActivityAt = Date.now();

    if (existingPlayerId) {
      const existing = room.players.find((p) => p.id === existingPlayerId && !p.isBot);
      if (existing) {
        existing.connected = true;
        if (playerName.trim()) existing.name = playerName.trim().slice(0, 16);
        this.emit(room);
        return { roomCode, playerId: existing.id };
      }
    }

    if (room.phase !== 'LOBBY') {
      return { error: 'Ván chơi tại phòng này đã bắt đầu. Hãy chờ ván mới.' };
    }

    const maxPlayers = this.getMaxPlayers(room);
    const humans = room.players.filter((p) => !p.isBot);
    if (humans.length >= maxPlayers) {
      return { error: `Phòng đã đủ ${maxPlayers} người chơi cho chế độ này.` };
    }

    if (room.players.length >= maxPlayers) {
      const botIdx = room.players.findIndex((p) => p.isBot);
      if (botIdx >= 0) room.players.splice(botIdx, 1);
    }

    const cleanName = (playerName || 'Cư dân').trim().slice(0, 16) || 'Cư dân';
    const playerId = uid('p');
    const freeChars = this.getFreeChars(room);

    room.players.push({
      id: playerId,
      name: cleanName,
      isHost: false,
      isBot: false,
      connected: true,
      draftedChars: freeChars.slice(0, 1),
    });

    this.autoFillDrafts(room);
    this.emit(room);
    return { roomCode, playerId };
  }

  setDisconnected(roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return;
    player.connected = false;
    room.lastActivityAt = Date.now();
    this.emit(room);
  }

  leaveRoom(roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    room.lastActivityAt = Date.now();

    if (room.phase === 'LOBBY') {
      room.players = room.players.filter((p) => p.id !== playerId);
      if (room.hostId === playerId) {
        const nextHuman = room.players.find((p) => !p.isBot);
        if (nextHuman) {
          nextHuman.isHost = true;
          room.hostId = nextHuman.id;
        } else {
          if (room.botTimer) clearTimeout(room.botTimer);
          this.rooms.delete(roomCode);
          return;
        }
      }
      this.emit(room);
    } else {
      const player = room.players.find((p) => p.id === playerId);
      if (player) {
        player.connected = false;
        this.emit(room);
      }
    }
  }

  setMode(roomCode: string, playerId: string, mode: GameMode): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể đổi chế độ lúc này.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được đổi chế độ.';

    room.mode = mode;
    if (mode !== '4-6P' && room.targetCharCount === 5) {
      room.targetCharCount = 4;
    }

    const maxPlayers = this.getMaxPlayers(room);
    while (room.players.length > maxPlayers) {
      const botIdx = room.players.findIndex((p) => p.isBot);
      if (botIdx >= 0) room.players.splice(botIdx, 1);
      else break;
    }

    const perPlayer = this.getCharsPerPlayer(room);
    for (const p of room.players) {
      if (p.draftedChars.length > perPlayer) {
        p.draftedChars = p.draftedChars.slice(0, perPlayer);
      }
    }
    this.autoFillDrafts(room);
    this.emit(room);
    return null;
  }

  setCharCount(roomCode: string, playerId: string, count: 4 | 5 | 6): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể đổi số lượng nhân vật lúc này.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được đổi thiết lập.';

    room.targetCharCount = room.mode === '4-6P' ? count : count === 5 ? 4 : count;

    const maxPlayers = this.getMaxPlayers(room);
    while (room.players.length > maxPlayers) {
      const botIdx = room.players.findIndex((p) => p.isBot);
      if (botIdx >= 0) room.players.splice(botIdx, 1);
      else break;
    }

    const perPlayer = this.getCharsPerPlayer(room);
    for (const p of room.players) {
      if (p.draftedChars.length > perPlayer) {
        p.draftedChars = p.draftedChars.slice(0, perPlayer);
      }
    }
    this.autoFillDrafts(room);
    this.emit(room);
    return null;
  }

  addBots(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể thêm Bot lúc này.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được thêm Bot AI.';

    const maxPlayers = this.getMaxPlayers(room);
    let added = 0;
    while (room.players.length < maxPlayers) {
      const usedNames = new Set(room.players.map((p) => p.name));
      const botName =
        BOT_NAMES.find((n) => !usedNames.has(n)) || `Cư dân Bot ${room.players.length + 1}`;
      room.players.push({
        id: uid('bot'),
        name: botName,
        isHost: false,
        isBot: true,
        connected: true,
        draftedChars: [],
      });
      added++;
    }
    if (added === 0) return 'Phòng đã đủ số lượng người chơi.';
    this.autoFillDrafts(room);
    this.emit(room);
    return null;
  }

  removeBots(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể gỡ Bot lúc này.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được gỡ Bot.';
    room.players = room.players.filter((p) => !p.isBot);
    this.emit(room);
    return null;
  }

  draftChar(roomCode: string, playerId: string, charId: CharacterId): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể đổi nhân vật khi đã vào ván.';
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return 'Không tìm thấy người chơi.';
    if (!CHAR_BY_ID[charId]) return 'Nhân vật không tồn tại.';

    const perPlayer = this.getCharsPerPlayer(room);

    if (player.draftedChars.includes(charId)) {
      if (player.draftedChars.length > 1) {
        player.draftedChars = player.draftedChars.filter((id) => id !== charId);
      }
      this.emit(room);
      return null;
    }

    const otherOwner = room.players.find(
      (p) => p.id !== playerId && p.draftedChars.includes(charId)
    );
    if (otherOwner && !otherOwner.isBot) {
      return `Nhân vật này đã được ${otherOwner.name} chọn.`;
    }
    if (otherOwner && otherOwner.isBot) {
      otherOwner.draftedChars = otherOwner.draftedChars.filter((id) => id !== charId);
    }

    if (player.draftedChars.length >= perPlayer) {
      player.draftedChars = [...player.draftedChars.slice(1), charId];
    } else {
      player.draftedChars.push(charId);
    }

    this.autoFillDrafts(room);
    this.emit(room);
    return null;
  }

  startGame(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Ván chơi đã bắt đầu.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được bắt đầu ván.';

    if (room.mode === '4-6P' && room.players.length < 4) {
      return 'Cần tối thiểu 4 cư dân (hoặc nhấn "Thêm Bot AI") để bắt đầu.';
    }
    if ((room.mode === '2P_TRAITOR' || room.mode === '2P_COOP') && room.players.length < 2) {
      return 'Cần đủ 2 người chơi (hoặc nhấn "Thêm Bot AI") để bắt đầu.';
    }

    this.autoFillDrafts(room);

    // Collect the 4-6 drafted characters in canonical order
    const draftedSet = new Set<CharacterId>();
    for (const p of room.players) {
      for (const c of p.draftedChars) draftedSet.add(c);
    }
    const turnOrder: CharacterId[] = CHARACTERS.map((c) => c.id).filter((id) =>
      draftedSet.has(id)
    );

    if (turnOrder.length < 4) {
      return 'Cần chọn đủ tối thiểu 4 nhân vật để mở ván.';
    }

    // Active suspect cards = ONLY the 4-6 characters selected in this match!
    const activeSuspectCards: ClueCard[] = turnOrder.map((cid) => {
      const ch = CHAR_BY_ID[cid];
      return {
        id: ch.cardId,
        name: ch.name,
        category: 'SUSPECT' as const,
        detail: `${ch.fullName} · ${ch.roleTitle}`,
      };
    });

    // Randomly pick VICTIM from UNSELECTED characters!
    const unselectedChars = CHARACTERS.filter((c) => !draftedSet.has(c.id));
    const victimDef = unselectedChars[Math.floor(Math.random() * unselectedChars.length)];

    // Randomly pick SOLUTION (Culprit strictly from SELECTED active characters!)
    const suspectPool = shuffle(activeSuspectCards);
    const weaponPool = shuffle(WEAPON_CARDS);
    const roomPool = shuffle(ROOM_CARDS);

    const solution = {
      suspect: suspectPool[0],
      weapon: weaponPool[0],
      room: roomPool[0],
    };

    const culpritDef =
      CHARACTERS.find((c) => c.cardId === solution.suspect.id) || CHAR_BY_ID[turnOrder[0]];

    const generatedMotive = generateMurderMotive(
      culpritDef.id,
      victimDef.id,
      culpritDef.name,
      victimDef.name,
      solution.weapon.name,
      solution.room.name
    );

    const victimDossier: VictimDossier = {
      charId: victimDef.id,
      name: victimDef.name,
      fullName: victimDef.fullName,
      roleTitle: victimDef.roleTitle,
      bio: CHARACTER_STORIES[victimDef.id].bio,
      clueHint: generatedMotive.clueHint,
    };

    const remainingDeck = shuffle([
      ...suspectPool.slice(1),
      ...weaponPool.slice(1),
      ...roomPool.slice(1),
    ]);

    const pawns: Partial<Record<CharacterId, PawnState>> = {};
    for (const p of room.players) {
      for (const cid of p.draftedChars) {
        const ch = CHAR_BY_ID[cid];
        pawns[cid] = {
          charId: cid,
          ownerId: p.id,
          ownerName: p.name,
          isBot: p.isBot,
          roomId: ch.startRoom,
          prevRoomId: null,
          turnsInSameRoom: 0,
          eliminated: false,
          abilityUsed: false,
          sabotageCooldown: 0,
          fakeDisproveUsed: false,
          handCount: 0,
          hand: [],
        };
      }
    }

    // Deal remaining cards evenly among active pawns
    remainingDeck.forEach((card, idx) => {
      const targetCharId = turnOrder[idx % turnOrder.length];
      pawns[targetCharId]!.hand!.push(card);
    });
    for (const cid of turnOrder) {
      pawns[cid]!.handCount = pawns[cid]!.hand!.length;
    }

    room.knownByPlayer = {};
    room.privateHintsByPlayer = {};
    room.botMemories = {};

    for (const p of room.players) {
      room.knownByPlayer[p.id] = new Set<string>();
      room.privateHintsByPlayer[p.id] = [];
      for (const cid of p.draftedChars) {
        for (const card of pawns[cid]?.hand || []) {
          room.knownByPlayer[p.id].add(card.id);
        }
      }
    }
    for (const cid of turnOrder) {
      room.botMemories[cid] = {
        knownCards: new Set((pawns[cid]?.hand || []).map((c) => c.id)),
      };
    }

    // Assign Traitor ("Vong Nhập") if not pure coop
    let traitorOwnerId: string | null = null;
    let traitorCharIds: CharacterId[] = [];
    if (room.mode !== '2P_COOP') {
      const picked = shuffle(room.players)[0];
      traitorOwnerId = picked.id;
      traitorCharIds = [...picked.draftedChars];
    }

    room.phase = 'PLAYING';
    room.round = 1;
    room.dread = 0;
    room.lampStabilizedRound = null;
    room.lockedRoomId = null;
    room.lockedUntilRound = null;
    room.hauntedRoomId = 'phong_404';
    room.turnOrder = turnOrder;
    room.activeSuspectCards = activeSuspectCards;
    room.victim = victimDossier;
    room.motive = { title: generatedMotive.title, detail: generatedMotive.detail };
    room.currentTurnIdx = 0;
    room.turnStage = 'MOVE';
    room.pawns = pawns;
    room.solution = solution;
    room.traitorOwnerId = traitorOwnerId;
    room.traitorCharIds = traitorCharIds;
    room.suggestion = null;
    room.pendingDisproveReveal = null;
    room.gameOver = null;
    room.logs = [];

    this.addLog(
      room,
      'danger',
      `Phát hiện thi thể của ${victimDef.name} (${victimDef.fullName})! Manh mối hiện trường: ${victimDossier.clueHint}`
    );
    this.addLog(
      room,
      'gold',
      `${turnOrder.length} cư dân có mặt tại khu B3 trở thành nghi phạm chính. Hãy vạch trần hung thủ trước khi Oán Khí chạm 10.`
    );
    if (room.mode !== '2P_COOP') {
      this.addLog(
        room,
        'normal',
        'Một người trong phòng đang bị Vong Nhập và biết rõ toàn bộ động cơ vụ án.'
      );
    }

    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  restartLobby(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room) return 'Không tìm thấy phòng.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới có thể tạo ván mới.';
    if (room.botTimer) clearTimeout(room.botTimer);

    room.phase = 'LOBBY';
    room.round = 1;
    room.dread = 0;
    room.lampStabilizedRound = null;
    room.lockedRoomId = null;
    room.lockedUntilRound = null;
    room.suggestion = null;
    room.pendingDisproveReveal = null;
    room.gameOver = null;
    room.solution = null;
    room.victim = null;
    room.motive = null;
    room.activeSuspectCards = [];
    room.traitorOwnerId = null;
    room.traitorCharIds = [];
    room.logs = [];
    room.pawns = {};
    this.emit(room);
    return null;
  }

  movePawn(roomCode: string, playerId: string, roomId: RoomId): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'MOVE');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    const valid = getValidMoves(pawn.roomId);
    if (!valid.includes(roomId)) {
      return 'Không thể di chuyển tới phòng đó từ vị trí hiện tại.';
    }

    const fromRoom = ROOM_BY_ID[pawn.roomId];
    const toRoom = ROOM_BY_ID[roomId];
    pawn.prevRoomId = pawn.roomId;
    pawn.roomId = roomId;
    pawn.turnsInSameRoom = 0;
    room.turnStage = 'ACTION';

    const usedShortcut = fromRoom.shortcut === roomId;
    this.addLog(
      room,
      'normal',
      `${CHAR_BY_ID[activeChar].name} di chuyển từ ${fromRoom.name} tới ${toRoom.name}${usedShortcut ? ' (qua ống kỹ thuật)' : ''}.`
    );

    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  stayPut(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'MOVE');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    pawn.prevRoomId = pawn.roomId;
    pawn.turnsInSameRoom += 1;
    room.turnStage = 'ACTION';

    this.addLog(
      room,
      'normal',
      `${CHAR_BY_ID[activeChar].name} nán lại trong ${ROOM_BY_ID[pawn.roomId].name}.`
    );
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  makeSuggestion(
    roomCode: string,
    playerId: string,
    suspectCardId: string,
    weaponCardId: string
  ): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    const currentRoomDef = ROOM_BY_ID[pawn.roomId];
    const suspectCard = room.activeSuspectCards.find((c) => c.id === suspectCardId);
    const weaponCard = CARD_BY_ID[weaponCardId];
    if (!suspectCard) return 'Nghi phạm không thuộc danh sách màn chơi này.';
    if (!weaponCard || weaponCard.category !== 'WEAPON') return 'Hung khí không hợp lệ.';

    const responderOrder: CharacterId[] = [];
    for (let i = 1; i < room.turnOrder.length; i++) {
      const idx = (room.currentTurnIdx + i) % room.turnOrder.length;
      responderOrder.push(room.turnOrder[idx]);
    }

    room.suggestion = {
      askerCharId: activeChar,
      askerOwnerId: pawn.ownerId,
      suspectCardId,
      weaponCardId,
      roomCardId: currentRoomDef.cardId,
      pendingResponderCharId: null,
      responderOrder,
      checkedResponders: [],
      disprovedByCharId: null,
      revealedCard: null,
      nobodyDisproved: false,
    };

    this.addLog(
      room,
      'gold',
      `${CHAR_BY_ID[activeChar].name} lập giả thuyết: ${suspectCard.name} · ${weaponCard.name} · ${currentRoomDef.name}.`
    );

    room.turnStage = 'DISPROVE';
    this.advanceDisproveQueue(room);
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  respondDisprove(
    roomCode: string,
    playerId: string,
    cardId: string | null,
    fakeNoCard?: boolean
  ): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || room.turnStage !== 'DISPROVE' || !room.suggestion) {
      return 'Hiện không có giả thuyết nào chờ bác bỏ.';
    }
    const sug = room.suggestion;
    const responderChar = sug.pendingResponderCharId;
    if (!responderChar) return 'Không tới lượt bác bỏ.';
    const responderPawn = room.pawns[responderChar]!;
    if (responderPawn.ownerId !== playerId) return 'Không phải lượt bác bỏ của bạn.';

    const targetIds = new Set([sug.suspectCardId, sug.weaponCardId, sug.roomCardId]);
    const matches = (responderPawn.hand || []).filter((c) => targetIds.has(c.id));

    if (fakeNoCard) {
      if (!room.traitorCharIds.includes(responderChar) || responderPawn.fakeDisproveUsed) {
        return 'Không thể dùng quyền giấu vật chứng.';
      }
      responderPawn.fakeDisproveUsed = true;
      sug.checkedResponders.push(responderChar);
      this.addLog(
        room,
        'normal',
        `${CHAR_BY_ID[responderChar].name} lắc đầu, khẳng định không có manh mối liên quan.`
      );
      sug.pendingResponderCharId = null;
      this.advanceDisproveQueue(room);
      this.emit(room);
      this.scheduleBotIfNeeded(room);
      return null;
    }

    if (matches.length === 0) {
      sug.checkedResponders.push(responderChar);
      sug.pendingResponderCharId = null;
      this.advanceDisproveQueue(room);
      this.emit(room);
      this.scheduleBotIfNeeded(room);
      return null;
    }

    const chosen = matches.find((c) => c.id === cardId);
    if (!chosen) return 'Vui lòng chọn 1 lá bài khớp với giả thuyết để bác bỏ.';

    this.recordDisproveReveal(room, responderChar, chosen);
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  ackDisprove(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || !room.suggestion) return null;
    if (room.suggestion.askerOwnerId !== playerId) return null;
    if (room.turnStage !== 'DONE') return null;

    room.pendingDisproveReveal = null;
    room.suggestion = null;
    this.finishTurnWithRuleCheck(room);
    return null;
  }

  useAbility(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (pawn.abilityUsed) return 'Nhân vật này đã dùng kỹ năng riêng trong ván.';
    pawn.abilityUsed = true;

    const ch = CHAR_BY_ID[activeChar];

    if (ch.abilityKind === 'LOCK') {
      room.lockedRoomId = pawn.roomId;
      room.lockedUntilRound = room.round + 1;
      this.addLog(
        room,
        'teal',
        `${ch.name} dùng ${ch.abilityName}: niêm phong ${ROOM_BY_ID[pawn.roomId].name} đến hết vòng sau (miễn phạt Oán Khí).`
      );
    } else if (ch.abilityKind === 'FIX_LAMP') {
      room.lampStabilizedRound = room.round + 1;
      const before = room.dread;
      room.dread = Math.max(0, room.dread - 1);
      this.addLog(
        room,
        'teal',
        `${ch.name} dùng ${ch.abilityName}: đèn Hành Lang Tối ổn định đến hết vòng sau${before > room.dread ? ', giảm 1 Oán Khí.' : '.'}`
      );
    } else if (ch.abilityKind === 'PEEK') {
      const known = room.knownByPlayer[pawn.ownerId] || new Set<string>();
      const candidateCards: { fromChar: CharacterId; card: ClueCard }[] = [];
      for (const cid of room.turnOrder) {
        if (cid === activeChar || room.pawns[cid]!.ownerId === pawn.ownerId) continue;
        for (const card of room.pawns[cid]!.hand || []) {
          if (!known.has(card.id)) candidateCards.push({ fromChar: cid, card });
        }
      }
      if (candidateCards.length > 0) {
        const picked = candidateCards[Math.floor(Math.random() * candidateCards.length)];
        known.add(picked.card.id);
        room.knownByPlayer[pawn.ownerId] = known;
        if (room.botMemories[activeChar]) room.botMemories[activeChar]!.knownCards.add(picked.card.id);
        const hints = room.privateHintsByPlayer[pawn.ownerId] || [];
        hints.unshift({
          id: uid('hint'),
          cardId: picked.card.id,
          text: `${ch.abilityName} từ ${CHAR_BY_ID[picked.fromChar].name}: đang giữ lá "${picked.card.name}".`,
        });
        room.privateHintsByPlayer[pawn.ownerId] = hints;
        this.addLog(room, 'teal', `${ch.name} dùng ${ch.abilityName}, lặng lẽ ghi thêm manh mối vào sổ.`);
      } else {
        this.addLog(room, 'normal', `${ch.name} dùng ${ch.abilityName} nhưng không thấy manh mối mới.`);
      }
    } else if (ch.abilityKind === 'INSPECT_ROOM') {
      const currentRoomDef = ROOM_BY_ID[pawn.roomId];
      const isMurderRoom = room.solution?.room.id === currentRoomDef.cardId;
      const known = room.knownByPlayer[pawn.ownerId] || new Set<string>();
      if (!isMurderRoom) {
        known.add(currentRoomDef.cardId);
        room.knownByPlayer[pawn.ownerId] = known;
        if (room.botMemories[activeChar]) room.botMemories[activeChar]!.knownCards.add(currentRoomDef.cardId);
      }
      const hints = room.privateHintsByPlayer[pawn.ownerId] || [];
      hints.unshift({
        id: uid('hint'),
        cardId: currentRoomDef.cardId,
        text: isMurderRoom
          ? `${ch.abilityName.toUpperCase()} ${currentRoomDef.name}: Dấu vết trùng khớp — ĐÂY CHÍNH LÀ HIỆN TRƯỜNG!`
          : `${ch.abilityName} ${currentRoomDef.name}: Không có dấu vết gây án (loại trừ phòng này).`,
      });
      room.privateHintsByPlayer[pawn.ownerId] = hints;
      this.addLog(room, 'teal', `${ch.name} hoàn tất ${ch.abilityName} tại ${currentRoomDef.name}.`);
    }

    this.finishTurnWithRuleCheck(room);
    return null;
  }

  traitorSabotage(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (!room.traitorCharIds.includes(activeChar)) {
      return 'Chỉ Vong Nhập mới có thể thực hiện hành động này.';
    }
    if (pawn.sabotageCooldown > 0) {
      return `Cần chờ thêm ${pawn.sabotageCooldown} lượt nữa để Gieo Oán.`;
    }

    pawn.sabotageCooldown = 2;
    this.raiseDread(room, 1, 'Một tiếng gõ cửa nặng nề vang lên từ tầng trên không rõ nguồn gốc');
    if ((room.phase as GamePhase) !== 'PLAYING') {
      this.emit(room);
      return null;
    }

    this.finishTurnWithRuleCheck(room);
    return null;
  }

  makeAccusation(
    roomCode: string,
    playerId: string,
    suspectCardId: string,
    weaponCardId: string,
    roomCardId: string
  ): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room || !room.solution || !room.victim || !room.motive) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    const suspect = room.activeSuspectCards.find((c) => c.id === suspectCardId);
    const weapon = CARD_BY_ID[weaponCardId];
    const rCard = CARD_BY_ID[roomCardId];
    if (!suspect || !weapon || !rCard) return 'Hồ sơ kết luận chưa đầy đủ.';

    const isCorrect =
      suspect.id === room.solution.suspect.id &&
      weapon.id === room.solution.weapon.id &&
      rCard.id === room.solution.room.id;

    if (isCorrect) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: 'CIVILIANS',
        reason: `${CHAR_BY_ID[activeChar].name} (${pawn.ownerName}) đã đọc đúng toàn bộ Hồ Sơ Oan Khuất. Sự thật được phơi bày!`,
        accuserName: `${CHAR_BY_ID[activeChar].name} (${pawn.ownerName})`,
        accusedGuess: { suspect, weapon, room: rCard },
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
      };
      this.addLog(room, 'teal', `KẾT LUẬN CHÍNH XÁC! ${room.gameOver.reason}`);
      this.emit(room);
      return null;
    }

    pawn.eliminated = true;
    this.addLog(
      room,
      'danger',
      `${CHAR_BY_ID[activeChar].name} kết luận SAI (${suspect.name} · ${weapon.name} · ${rCard.name}) và bị oan hồn nuốt chửng!`
    );
    this.raiseDread(room, 2, 'Lời buộc tội sai làm oán khí bùng phát dữ dội');

    if ((room.phase as GamePhase) !== 'PLAYING') {
      this.emit(room);
      return null;
    }

    const aliveCivilians = room.turnOrder.filter(
      (cid) => !room.pawns[cid]!.eliminated && !room.traitorCharIds.includes(cid)
    );
    if (aliveCivilians.length === 0) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: room.mode === '2P_COOP' ? 'DREAD' : 'TRAITOR',
        reason: 'Toàn bộ Cư Dân đều đã bị loại khỏi cuộc điều tra.',
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
      };
      this.emit(room);
      return null;
    }

    this.advanceToNextTurn(room);
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  getSanitizedState(roomCode: string, viewerPlayerId: string): PublicRoomState | null {
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const viewerIsTraitor = room.traitorOwnerId === viewerPlayerId && room.phase !== 'LOBBY';
    const showAllHands = room.phase === 'GAME_OVER';

    const sanitizedPawns: Partial<Record<CharacterId, PawnState>> = {};
    for (const cid of room.turnOrder) {
      const p = room.pawns[cid];
      if (!p) continue;
      sanitizedPawns[cid] = {
        ...p,
        hand:
          showAllHands || (p.ownerId === viewerPlayerId && room.phase !== 'LOBBY')
            ? p.hand
            : undefined,
      };
    }

    let sanitizedSuggestion: SuggestionState | null = null;
    if (room.suggestion) {
      const s = room.suggestion;
      let matchingCardIdsForMe: string[] | undefined;
      if (
        room.turnStage === 'DISPROVE' &&
        s.pendingResponderCharId &&
        room.pawns[s.pendingResponderCharId]?.ownerId === viewerPlayerId
      ) {
        const targets = new Set([s.suspectCardId, s.weaponCardId, s.roomCardId]);
        matchingCardIdsForMe = (room.pawns[s.pendingResponderCharId]!.hand || [])
          .filter((c) => targets.has(c.id))
          .map((c) => c.id);
      }

      sanitizedSuggestion = {
        askerCharId: s.askerCharId,
        askerOwnerId: s.askerOwnerId,
        suspectCardId: s.suspectCardId,
        weaponCardId: s.weaponCardId,
        roomCardId: s.roomCardId,
        pendingResponderCharId: s.pendingResponderCharId,
        responderOrder: s.responderOrder,
        checkedResponders: s.checkedResponders,
        matchingCardIdsForMe,
        disprovedByCharId: s.disprovedByCharId,
        revealedCard: s.askerOwnerId === viewerPlayerId ? s.revealedCard : null,
        nobodyDisproved: s.nobodyDisproved,
      };
    }

    const activeRules = APARTMENT_RULES.filter((r) => room.dread >= r.minDread);

    const roleLabel =
      room.phase === 'LOBBY'
        ? 'Chờ chia vai'
        : room.mode === '2P_COOP'
          ? 'Cư Dân Hợp Tác'
          : viewerIsTraitor
            ? 'Vong Nhập (Kẻ Phá Hoại)'
            : 'Cư Dân (Điều Tra Viên)';

    const viewerReveal =
      room.pendingDisproveReveal && room.pendingDisproveReveal.toOwnerId === viewerPlayerId
        ? {
            fromCharId: room.pendingDisproveReveal.fromCharId,
            card: room.pendingDisproveReveal.card,
          }
        : null;

    return {
      roomCode: room.roomCode,
      hostId: room.hostId,
      mode: room.mode,
      targetCharCount: room.targetCharCount,
      phase: room.phase,
      players: room.players.map((p) => ({ ...p, draftedChars: [...p.draftedChars] })),
      round: room.round,
      dread: room.dread,
      maxDread: room.maxDread,
      lampStabilizedRound: room.lampStabilizedRound,
      lockedRoomId: room.lockedRoomId,
      hauntedRoomId: room.hauntedRoomId,
      turnOrder: room.turnOrder,
      activeSuspectCards: room.activeSuspectCards,
      victim: room.victim,
      currentTurnIdx: room.currentTurnIdx,
      turnStage: room.turnStage,
      pawns: sanitizedPawns,
      activeRules,
      suggestion: sanitizedSuggestion,
      logs: room.logs.slice(0, 60),
      gameOver: room.gameOver,
      viewerPlayerId,
      viewerIsTraitor,
      viewerRoleLabel: roleLabel,
      viewerTraitorSolution: viewerIsTraitor ? room.solution : null,
      viewerTraitorMotive: viewerIsTraitor ? room.motive : null,
      viewerPrivateHints: room.privateHintsByPlayer[viewerPlayerId] || [],
      viewerKnownCardIds: Array.from(room.knownByPlayer[viewerPlayerId] || []),
      viewerRevealedDisprove: viewerReveal,
    };
  }

  private getMaxPlayers(room: InternalRoom): number {
    return room.mode === '4-6P' ? room.targetCharCount : 2;
  }

  private getCharsPerPlayer(room: InternalRoom): number {
    if (room.mode === '4-6P') return 1;
    return room.targetCharCount === 6 ? 3 : 2;
  }

  private advanceDisproveQueue(room: InternalRoom) {
    const sug = room.suggestion;
    if (!sug) return;
    const targets = new Set([sug.suspectCardId, sug.weaponCardId, sug.roomCardId]);

    for (const responderChar of sug.responderOrder) {
      if (sug.checkedResponders.includes(responderChar)) continue;
      const responderPawn = room.pawns[responderChar];
      if (!responderPawn) continue;
      const matches = (responderPawn.hand || []).filter((c) => targets.has(c.id));
      if (matches.length === 0) {
        sug.checkedResponders.push(responderChar);
        continue;
      }
      sug.pendingResponderCharId = responderChar;
      return;
    }

    sug.pendingResponderCharId = null;
    sug.nobodyDisproved = true;
    room.turnStage = 'DONE';
    this.addLog(
      room,
      'gold',
      `Không ai bác bỏ được giả thuyết của ${CHAR_BY_ID[sug.askerCharId].name}! Cả khu tập thể im bặt...`
    );

    const askerPawn = room.pawns[sug.askerCharId]!;
    if (askerPawn.isBot) {
      if (room.botTimer) clearTimeout(room.botTimer);
      room.botTimer = setTimeout(() => {
        if (room.phase !== 'PLAYING' || !room.suggestion) return;
        room.suggestion = null;
        this.finishTurnWithRuleCheck(room);
      }, 950);
    }
  }

  private recordDisproveReveal(room: InternalRoom, fromChar: CharacterId, card: ClueCard) {
    const sug = room.suggestion;
    if (!sug) return;

    sug.pendingResponderCharId = null;
    sug.disprovedByCharId = fromChar;
    sug.revealedCard = card;
    room.turnStage = 'DONE';

    const askerOwnerId = sug.askerOwnerId;
    if (!room.knownByPlayer[askerOwnerId]) room.knownByPlayer[askerOwnerId] = new Set();
    room.knownByPlayer[askerOwnerId].add(card.id);

    if (room.botMemories[sug.askerCharId]) {
      room.botMemories[sug.askerCharId]!.knownCards.add(card.id);
    }

    const askerPawn = room.pawns[sug.askerCharId]!;
    if (!askerPawn.isBot) {
      room.pendingDisproveReveal = {
        toOwnerId: askerOwnerId,
        fromCharId: fromChar,
        card,
      };
      const hints = room.privateHintsByPlayer[askerOwnerId] || [];
      hints.unshift({
        id: uid('hint'),
        cardId: card.id,
        text: `${CHAR_BY_ID[fromChar].name} đã kín đáo đưa lá "${card.name}" cho ${CHAR_BY_ID[sug.askerCharId].name}.`,
      });
      room.privateHintsByPlayer[askerOwnerId] = hints;
    }

    this.addLog(
      room,
      'teal',
      `${CHAR_BY_ID[fromChar].name} đã bác bỏ giả thuyết và đưa bí mật 1 lá cho ${CHAR_BY_ID[sug.askerCharId].name}.`
    );

    if (askerPawn.isBot) {
      if (room.botTimer) clearTimeout(room.botTimer);
      room.botTimer = setTimeout(() => {
        if (room.phase !== 'PLAYING') return;
        room.suggestion = null;
        this.finishTurnWithRuleCheck(room);
      }, 950);
    }
  }

  private finishTurnWithRuleCheck(room: InternalRoom) {
    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    const isLocked =
      room.lockedRoomId === pawn.roomId && (room.lockedUntilRound ?? 0) >= room.round;

    if (!isLocked) {
      if (pawn.roomId === 'phong_404') {
        const othersHere = room.turnOrder.some(
          (cid) =>
            cid !== activeChar && !room.pawns[cid]!.eliminated && room.pawns[cid]!.roomId === 'phong_404'
        );
        if (!othersHere) {
          this.raiseDread(
            room,
            1,
            `Phạm quy tại Phòng 404: ${CHAR_BY_ID[activeChar].name} ở một mình`
          );
        }
      }

      if (
        (room.phase as GamePhase) === 'PLAYING' &&
        pawn.roomId === 'hanh_lang' &&
        (room.lampStabilizedRound === null || room.lampStabilizedRound < room.round)
      ) {
        this.raiseDread(
          room,
          1,
          `Phạm quy Hành Lang Tối: ${CHAR_BY_ID[activeChar].name} nán lại dưới đèn hỏng`
        );
      }

      if ((room.phase as GamePhase) === 'PLAYING' && room.dread >= 5 && pawn.turnsInSameRoom >= 1) {
        this.raiseDread(
          room,
          1,
          `Phạm quy nấn ná: ${CHAR_BY_ID[activeChar].name} không chịu rời phòng cũ`
        );
      }
    }

    if (pawn.sabotageCooldown > 0) pawn.sabotageCooldown -= 1;

    if ((room.phase as GamePhase) === 'PLAYING') {
      this.advanceToNextTurn(room);
    }
    this.emit(room);
    this.scheduleBotIfNeeded(room);
  }

  private advanceToNextTurn(room: InternalRoom) {
    const total = room.turnOrder.length;
    for (let step = 1; step <= total; step++) {
      const nextIdx = (room.currentTurnIdx + step) % total;
      if (nextIdx <= room.currentTurnIdx) {
        room.round += 1;
        if (room.lockedUntilRound !== null && room.round > room.lockedUntilRound) {
          room.lockedRoomId = null;
          room.lockedUntilRound = null;
        }
        if (room.lampStabilizedRound !== null && room.round > room.lampStabilizedRound) {
          room.lampStabilizedRound = null;
        }
        room.hauntedRoomId = ROOMS[(room.round - 1) % ROOMS.length].id;
      }
      const nextChar = room.turnOrder[nextIdx];
      if (!room.pawns[nextChar]!.eliminated) {
        room.currentTurnIdx = nextIdx;
        room.turnStage = 'MOVE';
        return;
      }
    }
  }

  private raiseDread(room: InternalRoom, amount: number, reason: string) {
    room.dread = Math.min(room.maxDread, room.dread + amount);
    this.addLog(room, 'danger', `${reason} (+${amount} Oán Khí · ${room.dread}/${room.maxDread}).`);

    if (room.dread === 5) {
      this.addLog(
        room,
        'danger',
        'CẢNH BÁO: Oán Khí chạm mốc 5! Quy tắc "Không nấn ná phòng cũ" chính thức có hiệu lực.'
      );
    }

    if (room.dread >= room.maxDread && room.solution && room.victim && room.motive) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: room.mode === '2P_COOP' ? 'DREAD' : 'TRAITOR',
        reason:
          room.mode === '2P_COOP'
            ? 'Thanh Oán Khí chạm ngưỡng 10. Cánh cửa sắt khu tập thể đóng sầm mãi mãi.'
            : 'Thanh Oán Khí chạm ngưỡng 10! Vong Nhập đã thành công nhấn chìm khu tập thể.',
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
      };
    }
  }

  private scheduleBotIfNeeded(room: InternalRoom) {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    if (room.phase !== 'PLAYING') return;

    if (room.turnStage === 'DISPROVE' && room.suggestion?.pendingResponderCharId) {
      const responder = room.pawns[room.suggestion.pendingResponderCharId]!;
      if (!responder.isBot) return;

      room.botTimer = setTimeout(() => {
        if (room.phase !== 'PLAYING' || !room.suggestion?.pendingResponderCharId) return;
        const sug = room.suggestion;
        const targets = new Set([sug.suspectCardId, sug.weaponCardId, sug.roomCardId]);
        const matches = (responder.hand || []).filter((c) => targets.has(c.id));
        const isTraitorBot = room.traitorCharIds.includes(responder.charId);

        if (isTraitorBot && !responder.fakeDisproveUsed && Math.random() < 0.35) {
          responder.fakeDisproveUsed = true;
          sug.checkedResponders.push(responder.charId);
          sug.pendingResponderCharId = null;
          this.addLog(
            room,
            'normal',
            `${CHAR_BY_ID[responder.charId].name} lắc đầu, khẳng định không có manh mối liên quan.`
          );
          this.advanceDisproveQueue(room);
          this.emit(room);
          this.scheduleBotIfNeeded(room);
          return;
        }

        if (matches.length > 0) {
          this.recordDisproveReveal(room, responder.charId, matches[0]);
          this.emit(room);
          this.scheduleBotIfNeeded(room);
        } else {
          sug.checkedResponders.push(responder.charId);
          sug.pendingResponderCharId = null;
          this.advanceDisproveQueue(room);
          this.emit(room);
          this.scheduleBotIfNeeded(room);
        }
      }, 850);
      return;
    }

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (!pawn.isBot) return;

    const isTraitor = room.traitorCharIds.includes(activeChar);

    if (room.turnStage === 'MOVE') {
      room.botTimer = setTimeout(() => {
        if (room.phase !== 'PLAYING' || room.turnStage !== 'MOVE') return;
        const valid = getValidMoves(pawn.roomId);
        let chosen = valid[Math.floor(Math.random() * valid.length)];

        if (isTraitor) {
          const risky = valid.find((r) => r === 'hanh_lang' || r === 'phong_404');
          if (risky && Math.random() < 0.65) chosen = risky;
        } else {
          const mem = room.botMemories[activeChar]?.knownCards || new Set<string>();
          const safe = valid.filter((r) => r !== 'phong_404' && r !== 'hanh_lang');
          const unknownSafe = safe.filter((r) => !mem.has(ROOM_BY_ID[r].cardId));
          if (unknownSafe.length > 0) {
            chosen = unknownSafe[Math.floor(Math.random() * unknownSafe.length)];
          } else if (safe.length > 0) {
            chosen = safe[Math.floor(Math.random() * safe.length)];
          }
        }
        this.movePawn(room.roomCode, pawn.ownerId, chosen);
      }, 850);
    } else if (room.turnStage === 'ACTION') {
      room.botTimer = setTimeout(() => {
        if (room.phase !== 'PLAYING' || room.turnStage !== 'ACTION' || !room.solution) return;

        if (isTraitor && pawn.sabotageCooldown === 0 && Math.random() < 0.45) {
          this.traitorSabotage(room.roomCode, pawn.ownerId);
          return;
        }

        const mem = room.botMemories[activeChar]?.knownCards || new Set<string>();
        const unknownSus = room.activeSuspectCards.filter((c) => !mem.has(c.id));
        const unknownWea = WEAPON_CARDS.filter((c) => !mem.has(c.id));
        const unknownRoom = ROOM_CARDS.filter((c) => !mem.has(c.id));

        if (
          !isTraitor &&
          unknownSus.length === 1 &&
          unknownWea.length === 1 &&
          unknownRoom.length === 1
        ) {
          this.makeAccusation(
            room.roomCode,
            pawn.ownerId,
            unknownSus[0].id,
            unknownWea[0].id,
            unknownRoom[0].id
          );
          return;
        }

        if (!isTraitor && !pawn.abilityUsed && room.dread >= 3 && Math.random() < 0.5) {
          this.useAbility(room.roomCode, pawn.ownerId);
          return;
        }

        const susChoice = isTraitor
          ? room.activeSuspectCards.find((c) => c.id !== room.solution!.suspect.id) ||
            room.activeSuspectCards[0]
          : unknownSus[Math.floor(Math.random() * unknownSus.length)] || room.activeSuspectCards[0];
        const weaChoice = isTraitor
          ? WEAPON_CARDS.find((c) => c.id !== room.solution!.weapon.id) || WEAPON_CARDS[0]
          : unknownWea[Math.floor(Math.random() * unknownWea.length)] || WEAPON_CARDS[0];

        this.makeSuggestion(room.roomCode, pawn.ownerId, susChoice.id, weaChoice.id);
      }, 950);
    }
  }

  private validateActiveTurn(
    room: InternalRoom | undefined,
    playerId: string,
    expectedStage: TurnStage
  ): string | null {
    if (!room) return 'Không tìm thấy phòng.';
    if (room.phase !== 'PLAYING') return 'Ván chơi chưa bắt đầu hoặc đã kết thúc.';
    if (room.turnStage !== expectedStage) return 'Hành động không hợp lệ ở giai đoạn này.';
    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar];
    if (!pawn || pawn.ownerId !== playerId) {
      return `Đang là lượt của ${CHAR_BY_ID[activeChar].name} (${pawn?.ownerName || ''}).`;
    }
    return null;
  }

  private getFreeChars(room: InternalRoom): CharacterId[] {
    const taken = new Set<CharacterId>();
    for (const p of room.players) {
      for (const c of p.draftedChars) taken.add(c);
    }
    return CHARACTERS.map((c) => c.id).filter((id) => !taken.has(id));
  }

  private autoFillDrafts(room: InternalRoom) {
    const perPlayer = this.getCharsPerPlayer(room);
    const free = this.getFreeChars(room);
    for (const p of room.players) {
      while (p.draftedChars.length < perPlayer && free.length > 0) {
        p.draftedChars.push(free.shift()!);
      }
    }
  }

  private addLog(room: InternalRoom, tone: LogEntry['tone'], text: string) {
    room.logs.unshift({
      id: uid('log'),
      round: room.round,
      tone,
      text,
      timestamp: Date.now(),
    });
    if (room.logs.length > 80) room.logs.length = 80;
  }

  private emit(room: InternalRoom) {
    room.lastActivityAt = Date.now();
    this.onStateChange(room.roomCode);
  }
}
