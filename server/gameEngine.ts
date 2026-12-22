import crypto from 'crypto';
import {
  type BotSpeed,
  CARD_BY_ID,
  CHARACTERS,
  CHAR_BY_ID,
  type CharacterId,
  type ClueCard,
  type EvidenceArtifact,
  type FloorNumber,
  type GameMode,
  type GameOverInfo,
  type GamePhase,
  ITEM_DEFS,
  type ItemId,
  type ItemInstance,
  type LogEntry,
  type MediumAlert,
  type MeetingChatMessage,
  type MeetingState,
  type MotiveSummary,
  type PawnState,
  type PlayerInfo,
  type PublicRoomState,
  ROOM_BY_ID,
  ROOM_CARDS,
  ROOMS,
  type RoleRevealEntry,
  type RoomClueDiscovery,
  type RoomId,
  SECRET_ROLE_META,
  type SecretMission,
  type SecretRole,
  type SuggestionState,
  type TurnStage,
  type VictimDossier,
  WEAPON_CARDS,
  getApartmentRulesForMaxDread,
  getDreadConfigForCharCount,
  getValidMoves,
} from '../shared/gameData.ts';
import {
  CHARACTER_STORIES,
  generateMurderMotive,
} from '../shared/motives.ts';
import {
  applyRedactionToArtifact,
  buildEliminationArtifact,
  buildInsightArtifacts,
} from '../shared/evidence.ts';

type HiddenRoomEntry = {
  kind: 'ELIMINATION' | 'INSIGHT';
  card?: ClueCard;
  artifact?: EvidenceArtifact;
  redacted?: boolean;
  swappedFromRoomName?: string;
};

interface BotMemory {
  knownCards: Set<string>;
}

interface MissionMeta {
  startRooms: Set<RoomId>;
  visitedRooms: Set<RoomId>;
  visitedFloors: Set<FloorNumber>;
  suggestedRooms: Set<RoomId>;
  metChars: Set<CharacterId>;
  enteredForbidden: boolean;
  usedSabotageCount: number;
  darkSoloTurns: number;
  usedItemOrSkill: boolean;
  sabotagedOrRedacted: boolean;
}

interface InternalRoom {
  roomCode: string;
  hostId: string;
  mode: GameMode;
  targetCharCount: 4 | 5 | 6 | 7 | 8;
  phase: GamePhase;
  players: PlayerInfo[];
  round: number;
  maxRounds: number;
  dread: number;
  maxDread: number;
  lampStabilizedRound: number | null;
  incenseStabilizedRound: number | null;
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
    accomplice?: ClueCard | null;
    weapon: ClueCard;
    room: ClueCard;
  } | null;
  traitorOwnerId: string | null;
  traitorOwnerIds: Set<string>;
  traitorCharIds: CharacterId[];
  secretRoleByPlayer: Record<string, SecretRole>;
  turnedTraitorByPlayer: Record<string, boolean>;
  purifyUsedByPlayer: Record<string, boolean>;
  secretMissionByPlayer: Record<string, SecretMission>;
  missionMetaByPlayer: Record<string, MissionMeta>;
  suggestion: SuggestionState | null;
  meeting: MeetingState | null;
  meetingUsed: boolean;
  meetingTimer: NodeJS.Timeout | null;
  meetingBotTimer: NodeJS.Timeout | null;
  pendingDisproveReveal: {
    toOwnerId: string;
    fromCharId: CharacterId;
    card: ClueCard;
  } | null;
  logs: LogEntry[];
  gameOver: GameOverInfo | null;
  knownByPlayer: Record<string, Set<string>>;
  privateHintsByPlayer: Record<string, { id: string; text: string; cardId?: string }[]>;
  mediumAlertByPlayer: Record<string, MediumAlert>;
  mediumAlertMetaByPlayer: Record<
    string,
    { lastRound: number; lastFloor: FloorNumber; lastCount: number; active: boolean }
  >;
  roomHiddenClues: Partial<Record<RoomId, HiddenRoomEntry[]>>;
  roomItems: Partial<Record<RoomId, ItemId[]>>;
  itemsByPlayer: Record<string, ItemInstance[]>;
  dreadShieldByPlayer: Record<string, number>;
  pendingRoomCluesByPlayer: Record<string, RoomClueDiscovery[]>;
  collectedArtifactsByPlayer: Record<string, EvidenceArtifact[]>;
  botMemories: Partial<Record<CharacterId, BotMemory>>;
  botSpeed: BotSpeed;
  awaitingSoloIntro: boolean;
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
  'Cô Hoa (Bot)',
  'Anh Nam (Bot)',
];

const ALL_ITEM_IDS: ItemId[] = [
  'bua_binh_an',
  'nhang_tram',
  'chuong_dong',
  'nuoc_muoi',
  'den_dau_du_phong',
  'chuoi_hat',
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
          this.clearMeetingTimers(room);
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
      maxRounds: 28,
      dread: 0,
      maxDread: 20,
      lampStabilizedRound: null,
      incenseStabilizedRound: null,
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
      traitorOwnerIds: new Set<string>(),
      traitorCharIds: [],
      secretRoleByPlayer: {},
      turnedTraitorByPlayer: {},
      purifyUsedByPlayer: {},
      secretMissionByPlayer: {},
      missionMetaByPlayer: {},
      suggestion: null,
      meeting: null,
      meetingUsed: false,
      meetingTimer: null,
      meetingBotTimer: null,
      pendingDisproveReveal: null,
      logs: [],
      gameOver: null,
      knownByPlayer: {},
      privateHintsByPlayer: {},
      mediumAlertByPlayer: {},
      mediumAlertMetaByPlayer: {},
      roomHiddenClues: {},
      roomItems: {},
      itemsByPlayer: {},
      dreadShieldByPlayer: {},
      pendingRoomCluesByPlayer: {},
      collectedArtifactsByPlayer: {},
      botMemories: {},
      botSpeed: 'NORMAL',
      awaitingSoloIntro: false,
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
          this.clearMeetingTimers(room);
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
    if (mode !== '4-6P' && room.targetCharCount > 6) {
      room.targetCharCount = 6;
    }
    if (mode !== '4-6P' && room.targetCharCount === 5) {
      room.targetCharCount = 4;
    }
    const modeDreadCfg = getDreadConfigForCharCount(room.targetCharCount);
    room.maxDread = modeDreadCfg.maxDread;
    room.maxRounds = modeDreadCfg.maxRounds;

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

  setCharCount(roomCode: string, playerId: string, count: 4 | 5 | 6 | 7 | 8): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'LOBBY') return 'Không thể đổi số lượng nhân vật lúc này.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới được đổi thiết lập.';

    room.targetCharCount =
      room.mode === '4-6P' ? count : count >= 6 ? 6 : 4;
    const countDreadCfg = getDreadConfigForCharCount(room.targetCharCount);
    room.maxDread = countDreadCfg.maxDread;
    room.maxRounds = countDreadCfg.maxRounds;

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

    const activeSuspectCards: ClueCard[] = turnOrder.map((cid) => {
      const ch = CHAR_BY_ID[cid];
      return {
        id: ch.cardId,
        name: ch.name,
        category: 'SUSPECT' as const,
        detail: `${ch.fullName} · ${ch.roleTitle}`,
      };
    });

    const unselectedChars = CHARACTERS.filter((c) => !draftedSet.has(c.id));
    const victimDef = unselectedChars[Math.floor(Math.random() * unselectedChars.length)];

    const suspectPool = shuffle(activeSuspectCards);
    const weaponPool = shuffle(WEAPON_CARDS);
    const roomPool = shuffle(ROOM_CARDS);

    const hasAccomplice = turnOrder.length >= 6 && suspectPool.length >= 3;
    const accompliceCard = hasAccomplice ? suspectPool[1] : null;

    const solution = {
      suspect: suspectPool[0],
      accomplice: accompliceCard,
      weapon: weaponPool[0],
      room: roomPool[0],
    };

    const culpritDef =
      CHARACTERS.find((c) => c.cardId === solution.suspect.id) || CHAR_BY_ID[turnOrder[0]];

    const sameHousehold = culpritDef.household === victimDef.household;
    const generatedMotive = generateMurderMotive(
      culpritDef.id,
      victimDef.id,
      culpritDef.name,
      victimDef.name,
      solution.weapon.name,
      solution.room.name,
      solution.weapon.id,
      sameHousehold
    );
    if (accompliceCard) {
      generatedMotive.detail += ` Đáng sợ hơn, đây còn là màn bắt tay ngầm với Đồng Phạm ${accompliceCard.name} — kẻ yếu lẫn kẻ ác đều sẵn sàng liên thủ khi bị dồn đến chân tường.`;
    }

    const victimStory = CHARACTER_STORIES[victimDef.id];
    const victimDossier: VictimDossier = {
      charId: victimDef.id,
      name: victimDef.name,
      fullName: victimDef.fullName,
      roleTitle: victimDef.roleTitle,
      apartment: victimDef.apartment,
      household: victimDef.household,
      bio: victimStory.bio,
      clueHint: generatedMotive.clueHint,
      moralLabel: victimStory.moralLabel,
      darkSide: victimStory.darkSide,
      tragicSide: victimStory.tragicSide,
    };

    const remainingDeck = shuffle([
      ...suspectPool.slice(accompliceCard ? 2 : 1),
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
          redactCooldown: 0,
          swapCooldown: 0,
          fakeDisproveUsed: false,
          wardUntilRound: 0,
          handCount: 0,
          hand: [],
        };
      }
    }

    // Reserve ~30% of remaining clue cards across random rooms on all 4 floors
    const hiddenCount = Math.max(
      2,
      Math.min(ROOMS.length, Math.round(remainingDeck.length * 0.3))
    );
    const hiddenCards = remainingDeck.slice(0, hiddenCount);
    const dealCards = remainingDeck.slice(hiddenCount);

    const roomHiddenClues: Partial<Record<RoomId, HiddenRoomEntry[]>> = {};
    const shuffledRoomIds = shuffle(ROOMS.map((r) => r.id));
    hiddenCards.forEach((card, idx) => {
      const targetRoomId = shuffledRoomIds[idx % shuffledRoomIds.length];
      if (!roomHiddenClues[targetRoomId]) roomHiddenClues[targetRoomId] = [];
      roomHiddenClues[targetRoomId]!.push({ kind: 'ELIMINATION', card });
    });

    const insightItems = buildInsightArtifacts(solution, victimDef, generatedMotive.title);
    for (const item of insightItems) {
      if (!roomHiddenClues[item.roomId]) roomHiddenClues[item.roomId] = [];
      roomHiddenClues[item.roomId]!.push({ kind: 'INSIGHT', artifact: item.artifact });
    }

    // Scatter 6 dread-reducing protective items across random rooms on all 4 floors
    const roomItems: Partial<Record<RoomId, ItemId[]>> = {};
    const itemRooms = shuffle(ROOMS.map((r) => r.id)).slice(0, ALL_ITEM_IDS.length);
    shuffle(ALL_ITEM_IDS).forEach((itemId, idx) => {
      const rid = itemRooms[idx];
      if (!roomItems[rid]) roomItems[rid] = [];
      roomItems[rid]!.push(itemId);
    });

    dealCards.forEach((card, idx) => {
      const targetCharId = turnOrder[idx % turnOrder.length];
      pawns[targetCharId]!.hand!.push(card);
    });
    for (const cid of turnOrder) {
      pawns[cid]!.handCount = pawns[cid]!.hand!.length;
    }

    room.knownByPlayer = {};
    room.privateHintsByPlayer = {};
    room.mediumAlertByPlayer = {};
    room.mediumAlertMetaByPlayer = {};
    room.roomHiddenClues = roomHiddenClues;
    room.roomItems = roomItems;
    room.itemsByPlayer = {};
    room.dreadShieldByPlayer = {};
    room.pendingRoomCluesByPlayer = {};
    room.collectedArtifactsByPlayer = {};
    room.botMemories = {};
    room.secretRoleByPlayer = {};
    room.turnedTraitorByPlayer = {};
    room.purifyUsedByPlayer = {};
    room.secretMissionByPlayer = {};
    room.missionMetaByPlayer = {};
    room.traitorOwnerIds = new Set<string>();

    for (const p of room.players) {
      room.knownByPlayer[p.id] = new Set<string>();
      room.privateHintsByPlayer[p.id] = [];
      room.itemsByPlayer[p.id] = [];
      room.dreadShieldByPlayer[p.id] = 0;
      room.pendingRoomCluesByPlayer[p.id] = [];
      room.collectedArtifactsByPlayer[p.id] = [];
      room.secretRoleByPlayer[p.id] = 'CU_DAN';
      room.turnedTraitorByPlayer[p.id] = false;
      room.purifyUsedByPlayer[p.id] = false;
      room.missionMetaByPlayer[p.id] = {
        startRooms: new Set(p.draftedChars.map((cid) => CHAR_BY_ID[cid].startRoom)),
        visitedRooms: new Set(),
        visitedFloors: new Set(p.draftedChars.map((cid) => ROOM_BY_ID[CHAR_BY_ID[cid].startRoom].floor)),
        suggestedRooms: new Set(),
        metChars: new Set(),
        enteredForbidden: false,
        usedSabotageCount: 0,
        darkSoloTurns: 0,
        usedItemOrSkill: false,
        sabotagedOrRedacted: false,
      };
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

    // Assign Werewolf-style Secret Roles!
    let traitorOwnerId: string | null = null;
    let traitorCharIds: CharacterId[] = [];
    let initialTraitorCount = 0;
    if (room.mode !== '2P_COOP') {
      const shuffledPlayers = shuffle(room.players);
      const useDualTraitors = room.mode === '4-6P' && shuffledPlayers.length >= 7;
      const traitorPlayers = useDualTraitors
        ? [shuffledPlayers[0], shuffledPlayers[1]]
        : [shuffledPlayers[0]];
      initialTraitorCount = traitorPlayers.length;

      traitorOwnerId = traitorPlayers[0].id;
      for (const tp of traitorPlayers) {
        room.traitorOwnerIds.add(tp.id);
        room.secretRoleByPlayer[tp.id] = 'VONG_NHAP';
        traitorCharIds.push(...tp.draftedChars);
      }

      if (traitorPlayers.length >= 2) {
        for (const tp of traitorPlayers) {
          const coTraitors = traitorPlayers
            .filter((other) => other.id !== tp.id)
            .map(
              (other) =>
                `${other.name} (${other.draftedChars.map((c) => CHAR_BY_ID[c].name).join(', ')})`
            )
            .join(', ');
          room.privateHintsByPlayer[tp.id].unshift({
            id: uid('hint'),
            text: `ĐỒNG MINH VONG NHẬP: Phe bạn có 2 Vong Nhập ngay từ đầu. Người cùng phe với bạn là ${coTraitors}.`,
          });
        }
      }

      if (room.mode === '4-6P') {
        const playerCount = shuffledPlayers.length;
        // Tier rules:
        // - 4–5 players: ONLY Vong Nhập & Cư Dân
        // - 6–7 players: add Bà Đồng & Yếu Vía (7 players has 2 Vong Nhập)
        // - 8 players: add Thám Tử Pháp Y & Pháp Sư Trừ Tà
        if (playerCount >= 6) {
          const nextIdx = useDualTraitors ? 2 : 1;
          const yeuViaPlayer = shuffledPlayers[nextIdx];
          const baDongPlayer = shuffledPlayers[nextIdx + 1];

          if (yeuViaPlayer) {
            room.secretRoleByPlayer[yeuViaPlayer.id] = 'YEU_VIA';
            room.privateHintsByPlayer[yeuViaPlayer.id].unshift({
              id: uid('hint'),
              text: 'Vai trò bí mật [Yếu Vía]: Tránh ở chung phòng với kẻ bị Vong Nhập nếu không có Chuỗi Hạt Gỗ, nếu không bạn sẽ bị nhập theo!',
            });
          }
          if (baDongPlayer) {
            room.secretRoleByPlayer[baDongPlayer.id] = 'BA_DONG';
            room.privateHintsByPlayer[baDongPlayer.id].unshift({
              id: uid('hint'),
              text: 'Vai trò bí mật [Bà Đồng]: Mỗi khi ở cùng tầng với kẻ bị Vong Nhập, bạn sẽ nhận điềm báo riêng ngay trên bản đồ.',
            });
          }

          if (playerCount >= 8) {
            const detPlayer = shuffledPlayers[nextIdx + 2];
            const exorcistPlayer = shuffledPlayers[nextIdx + 3];
            if (detPlayer) {
              const detId = detPlayer.id;
              room.secretRoleByPlayer[detId] = 'THAM_TU';
              const crimeFloor =
                ROOM_BY_ID[ROOMS.find((r) => r.cardId === solution.room.id)!.id].floor;
              room.privateHintsByPlayer[detId].unshift({
                id: uid('hint'),
                text: `Vai trò bí mật [Thám Tử Pháp Y]: Dấu chân mờ cho thấy khả năng cao hiện trường nằm quanh Tầng ${crimeFloor}.`,
              });
            }
            if (exorcistPlayer) {
              room.secretRoleByPlayer[exorcistPlayer.id] = 'PHAP_SU';
              room.privateHintsByPlayer[exorcistPlayer.id].unshift({
                id: uid('hint'),
                text: 'Vai trò bí mật [Pháp Sư Trừ Tà]: Trong lượt hành động, bạn có thể bấm "Thanh tẩy (-2 Oán)" 1 lần/ván để giảm 2 Oán Khí, xóa mực đen che chữ trên mẫu tin của mình và bật khiên chặn 1 lần tăng Oán Khí!',
              });
            }
          }
        }
      }
    }

    const dreadCfg = getDreadConfigForCharCount(turnOrder.length);
    room.phase = 'PLAYING';
    room.round = 1;
    room.maxRounds = dreadCfg.maxRounds;
    room.dread = 0;
    room.maxDread = dreadCfg.maxDread;
    room.lampStabilizedRound = null;
    room.incenseStabilizedRound = null;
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
    this.clearMeetingTimers(room);
    room.meeting = null;
    room.meetingUsed = false;
    room.pendingDisproveReveal = null;
    room.gameOver = null;
    room.logs = [];

    // Check spawn rooms silently for clues & items
    for (const cid of shuffle(turnOrder)) {
      const pawn = room.pawns[cid];
      if (pawn) {
        this.tryDiscoverRoomClue(room, cid, pawn.roomId, true);
        this.tryPickupRoomItem(room, cid, pawn.roomId);
      }
    }

    this.addLog(
      room,
      'danger',
      `Phát hiện thi thể của ${victimDef.name} (${victimDef.fullName})! Manh mối hiện trường: ${victimDossier.clueHint}`
    );
    this.addLog(
      room,
      'gold',
      `4 tầng (16 phòng) đã mở phong tỏa. Có ${Object.keys(roomItems).length} vật phẩm trấn yểm rải rác giúp giảm Oán Khí (tối đa ${room.maxDread}).`
    );
    if (accompliceCard) {
      this.addLog(
        room,
        'danger',
        'Hồ sơ hiện trường có dấu chân thứ hai: Vụ án lần này có 2 NGHI PHẠM (Hung Thủ + Đồng Phạm)! Khi Kết luận giải oan phải chọn đủ cả 2.'
      );
    }
    if (room.mode === '4-6P') {
      const pCount = room.players.length;
      const rolesSummary =
        pCount >= 8
          ? `${initialTraitorCount} Vong Nhập, Bà Đồng, Yếu Vía, Thám Tử Pháp Y, Pháp Sư Trừ Tà và Cư Dân`
          : pCount >= 6
            ? `${initialTraitorCount} Vong Nhập, Bà Đồng, Yếu Vía và Cư Dân`
            : `${initialTraitorCount} Vong Nhập và Cư Dân`;
      this.addLog(
        room,
        'normal',
        `Các vai trò ẩn đã được chia (${rolesSummary}). Oán Khí tối đa: ${room.maxDread}.`
      );
      this.updateMediumAlerts(room);
    }

    // Assign Secret Missions for EVERY player (civilians reduce dread greatly, traitors gain dread/tactical power)
    for (const p of room.players) {
      const isInitialTraitor = room.traitorOwnerIds.has(p.id);
      const mission = isInitialTraitor
        ? this.pickTraitorMission()
        : this.pickCivilianMission(p.isBot);
      room.secretMissionByPlayer[p.id] = mission;
      room.privateHintsByPlayer[p.id].unshift({
        id: uid('hint'),
        text: `NHIỆM VỤ MẬT [${mission.title}]: ${mission.description} (${mission.rewardLabel}).`,
      });
    }

    this.addLog(
      room,
      'gold',
      'Mỗi cư dân và Vong Nhập đều nhận 1 Nhiệm Vụ Mật riêng — hoàn thành sẽ giảm mạnh (hoặc đẩy cao) Thanh Oán Khí!'
    );

    const humanCount = room.players.filter((p) => !p.isBot).length;
    const hasBots = room.players.some((p) => p.isBot);
    room.awaitingSoloIntro = humanCount === 1 && hasBots;

    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  restartLobby(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room) return 'Không tìm thấy phòng.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới có thể tạo ván mới.';
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    this.clearMeetingTimers(room);

    room.phase = 'LOBBY';
    room.round = 1;
    room.dread = 0;
    room.lampStabilizedRound = null;
    room.incenseStabilizedRound = null;
    room.lockedRoomId = null;
    room.lockedUntilRound = null;
    room.suggestion = null;
    room.meeting = null;
    room.meetingUsed = false;
    room.pendingDisproveReveal = null;
    room.gameOver = null;
    room.solution = null;
    room.victim = null;
    room.motive = null;
    room.activeSuspectCards = [];
    room.traitorOwnerId = null;
    room.traitorOwnerIds = new Set<string>();
    room.traitorCharIds = [];
    room.secretRoleByPlayer = {};
    room.turnedTraitorByPlayer = {};
    room.purifyUsedByPlayer = {};
    room.secretMissionByPlayer = {};
    room.missionMetaByPlayer = {};
    room.mediumAlertByPlayer = {};
    room.mediumAlertMetaByPlayer = {};
    room.logs = [];
    room.pawns = {};
    room.roomHiddenClues = {};
    room.roomItems = {};
    room.itemsByPlayer = {};
    room.dreadShieldByPlayer = {};
    room.pendingRoomCluesByPlayer = {};
    room.collectedArtifactsByPlayer = {};
    room.awaitingSoloIntro = false;
    this.emit(room);
    return null;
  }

  setBotSpeed(roomCode: string, playerId: string, speed: BotSpeed): string | null {
    const room = this.rooms.get(roomCode);
    if (!room) return 'Không tìm thấy phòng.';
    if (room.hostId !== playerId) return 'Chỉ chủ phòng mới chỉnh được tốc độ Bot.';
    if (speed !== 'PAUSED' && speed !== 'NORMAL' && speed !== 'FAST') {
      return 'Tốc độ Bot không hợp lệ.';
    }
    room.botSpeed = speed;
    if (speed !== 'PAUSED') {
      room.awaitingSoloIntro = false;
    }
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  readyToPlay(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING') return null;
    const player = room.players.find((p) => p.id === playerId && !p.isBot);
    if (!player) return null;
    if (room.awaitingSoloIntro) {
      room.awaitingSoloIntro = false;
      this.emit(room);
      this.scheduleBotIfNeeded(room);
    }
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
      `${CHAR_BY_ID[activeChar].name} di chuyển từ ${fromRoom.name} tới ${toRoom.name}${usedShortcut ? ' (lối tắt bí mật)' : ''}.`
    );

    // Discover hidden clue & pickup protective item
    this.tryDiscoverRoomClue(room, activeChar, roomId, false);
    this.tryPickupRoomItem(room, activeChar, roomId);

    // Track Secret Mission progress for movement / forbidden escape / meeting residents
    this.trackMissionOnMove(room, pawn.ownerId, activeChar, roomId);

    // Trigger Werewolf-style secret role checks (Yếu Vía conversion & Bà Đồng sensing)
    this.checkSecretRoleProximity(room, activeChar);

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
    this.trackMissionMeetResidents(room, pawn.ownerId, activeChar, pawn.roomId);
    this.checkSecretRoleProximity(room, activeChar);
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  useItem(roomCode: string, playerId: string, itemUid: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING') return 'Ván chơi chưa bắt đầu hoặc đã kết thúc.';
    const inv = room.itemsByPlayer[playerId] || [];
    const idx = inv.findIndex((i) => i.uid === itemUid);
    if (idx < 0) return 'Không tìm thấy vật phẩm này trong túi.';

    const [item] = inv.splice(idx, 1);
    const def = ITEM_DEFS[item.itemId];
    const player = room.players.find((p) => p.id === playerId);
    const actorName = player?.name || 'Một cư dân';

    if (def.dreadDelta < 0) {
      room.dread = Math.max(0, room.dread + def.dreadDelta);
    }

    if (item.itemId === 'nhang_tram') {
      room.incenseStabilizedRound = room.round + 1;
      room.lampStabilizedRound = Math.max(room.lampStabilizedRound ?? 0, room.round + 1);
    } else if (item.itemId === 'den_dau_du_phong') {
      room.lampStabilizedRound = Math.max(room.lampStabilizedRound ?? 0, room.round + 2);
    } else if (item.itemId === 'chuong_dong') {
      room.dreadShieldByPlayer[playerId] = (room.dreadShieldByPlayer[playerId] || 0) + 1;
    } else if (item.itemId === 'nuoc_muoi') {
      let cleaned = 0;
      for (const art of room.collectedArtifactsByPlayer[playerId] || []) {
        if (art.redacted) {
          art.redacted = false;
          cleaned++;
        }
      }
      for (const pending of room.pendingRoomCluesByPlayer[playerId] || []) {
        if (pending.artifact.redacted) {
          pending.artifact.redacted = false;
        }
      }
      if (cleaned === 0) {
        for (const bucket of Object.values(room.roomHiddenClues)) {
          const hit = bucket?.find((e) => e.redacted);
          if (hit) {
            hit.redacted = false;
            cleaned++;
            break;
          }
        }
      }
      room.privateHintsByPlayer[playerId].unshift({
        id: uid('hint'),
        text: cleaned > 0
          ? `Nước Muối Thanh Tẩy đã rửa sạch mực đen trên ${cleaned} mẫu tang vật!`
          : 'Nước Muối Thanh Tẩy đã làm dịu bớt không khí u ám (-1 Oán Khí).',
      });
    } else if (item.itemId === 'chuoi_hat') {
      for (const cid of room.turnOrder) {
        const p = room.pawns[cid];
        if (p && p.ownerId === playerId) {
          p.wardUntilRound = room.round + 2;
        }
      }
    }

    this.addLog(
      room,
      'teal',
      `${actorName} sử dụng ${def.name} (${def.shortEffect}) — Oán Khí hiện tại: ${room.dread}/${room.maxDread}.`
    );
    this.trackMissionOnItemOrSkill(room, playerId);
    this.emit(room);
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

    this.trackMissionOnSuggestion(room, pawn.ownerId, pawn.roomId);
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
    if (room.meeting) return 'Đang trong cuộc họp khẩn cấp — hãy hoàn tất bỏ phiếu trước.';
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
    if (!room || room.phase !== 'PLAYING' || !room.suggestion || room.meeting) return null;
    if (room.suggestion.askerOwnerId !== playerId) return null;
    if (room.turnStage !== 'DONE') return null;

    room.pendingDisproveReveal = null;
    room.suggestion = null;
    this.finishTurnWithRuleCheck(room);
    return null;
  }

  ackRoomClue(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room) return null;
    const queue = room.pendingRoomCluesByPlayer[playerId];
    if (queue && queue.length > 0) {
      queue.shift();
      this.emit(room);
    }
    return null;
  }

  solveArtifact(
    roomCode: string,
    playerId: string,
    artifactId: string,
    optionId: string
  ): string | null {
    const room = this.rooms.get(roomCode);
    if (!room) return 'Không tìm thấy phòng.';
    const list = room.collectedArtifactsByPlayer[playerId] || [];
    const target = list.find((a) => a.id === artifactId);
    if (!target) return 'Không tìm thấy tang vật này trong hồ sơ của bạn.';
    if (target.solved) return null;

    if (optionId !== target.puzzle.correctOptionId) {
      return target.puzzle.wrongHint;
    }

    target.solved = true;

    const pending = room.pendingRoomCluesByPlayer[playerId] || [];
    for (const p of pending) {
      if (p.artifact.id === artifactId) {
        p.artifact.solved = true;
      }
    }

    if (target.puzzle.revealCardId) {
      if (!room.knownByPlayer[playerId]) room.knownByPlayer[playerId] = new Set();
      room.knownByPlayer[playerId].add(target.puzzle.revealCardId);
    }

    const hints = room.privateHintsByPlayer[playerId] || [];
    hints.unshift({
      id: uid('hint'),
      cardId: target.puzzle.revealCardId,
      text: target.puzzle.rewardNote,
    });
    room.privateHintsByPlayer[playerId] = hints;

    this.trackMissionOnSolveArtifact(room, playerId);
    this.emit(room);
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

    this.trackMissionOnItemOrSkill(room, pawn.ownerId);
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

    pawn.sabotageCooldown = 4;
    this.trackMissionOnTraitorAction(room, pawn.ownerId);
    this.raiseDread(room, 1, 'Một tiếng gõ cửa nặng nề vang lên từ tầng trên không rõ nguồn gốc');
    if ((room.phase as GamePhase) !== 'PLAYING') {
      this.emit(room);
      return null;
    }

    this.finishTurnWithRuleCheck(room);
    return null;
  }

  traitorRedact(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (!room.traitorCharIds.includes(activeChar)) {
      return 'Chỉ Vong Nhập mới có thể che khuất manh mối.';
    }
    if (pawn.redactCooldown > 0) {
      return `Cần chờ thêm ${pawn.redactCooldown} lượt nữa để Che Chữ.`;
    }

    // Prefer redacting an unsolved civilian artifact; otherwise redact a hidden room clue
    let redactedTarget = false;
    for (const p of shuffle(room.players)) {
      if (room.traitorOwnerIds.has(p.id) || room.secretRoleByPlayer[p.id] === 'THAM_TU') continue;
      const art = (room.collectedArtifactsByPlayer[p.id] || []).find(
        (a) => !a.solved && !a.redacted
      );
      if (art) {
        art.redacted = true;
        redactedTarget = true;
        break;
      }
    }

    if (!redactedTarget) {
      const candidates: HiddenRoomEntry[] = [];
      for (const bucket of Object.values(room.roomHiddenClues)) {
        for (const e of bucket || []) {
          if (!e.redacted) candidates.push(e);
        }
      }
      if (candidates.length > 0) {
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        picked.redacted = true;
        redactedTarget = true;
      }
    }

    pawn.redactCooldown = 3;
    this.trackMissionOnTraitorAction(room, pawn.ownerId);
    this.addLog(
      room,
      'danger',
      redactedTarget
        ? 'Mực đen bất ngờ loang ướt trên một mẫu giấy manh mối trong khu tập thể — ai đó vừa cố tình che dấu sự thật!'
        : 'Một vệt mực đen rơi vội xuống bậc cầu thang nhưng chưa kịp xóa mất manh mối nào.'
    );
    this.finishTurnWithRuleCheck(room);
    return null;
  }

  traitorSwapClue(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (!room.traitorCharIds.includes(activeChar)) {
      return 'Chỉ Vong Nhập mới có thể tráo đổi thẻ gợi ý.';
    }
    if (pawn.swapCooldown > 0) {
      return `Cần chờ thêm ${pawn.swapCooldown} lượt nữa để Tráo Gợi Ý.`;
    }

    const occupiedRooms = (Object.keys(room.roomHiddenClues) as RoomId[]).filter(
      (rid) => (room.roomHiddenClues[rid]?.length || 0) > 0
    );

    if (occupiedRooms.length > 0) {
      const fromRoomId = occupiedRooms[Math.floor(Math.random() * occupiedRooms.length)];
      const entry = room.roomHiddenClues[fromRoomId]!.shift()!;
      if (room.roomHiddenClues[fromRoomId]!.length === 0) {
        delete room.roomHiddenClues[fromRoomId];
      }
      const otherRooms = ROOMS.map((r) => r.id).filter((id) => id !== fromRoomId);
      const toRoomId = otherRooms[Math.floor(Math.random() * otherRooms.length)];
      entry.swappedFromRoomName = ROOM_BY_ID[fromRoomId].name;
      if (!room.roomHiddenClues[toRoomId]) room.roomHiddenClues[toRoomId] = [];
      room.roomHiddenClues[toRoomId]!.push(entry);
    }

    pawn.swapCooldown = 3;
    this.trackMissionOnTraitorAction(room, pawn.ownerId);
    this.addLog(
      room,
      'danger',
      'Có tiếng bước chân gấp gáp mang theo tờ giấy lướt qua các tầng — vị trí một manh mối đã bị xáo trộn!'
    );
    this.finishTurnWithRuleCheck(room);
    return null;
  }

  purifyDread(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room) return err;

    if (room.secretRoleByPlayer[playerId] !== 'PHAP_SU') {
      return 'Chỉ Pháp Sư Trừ Tà mới có thể thực hiện nghi thức Thanh Tẩy.';
    }
    if (room.purifyUsedByPlayer[playerId]) {
      return 'Bạn đã sử dụng nghi thức Thanh Tẩy trong ván này rồi.';
    }

    room.purifyUsedByPlayer[playerId] = true;
    room.dread = Math.max(0, room.dread - 2);
    room.dreadShieldByPlayer[playerId] = (room.dreadShieldByPlayer[playerId] || 0) + 1;

    let clearedInk = 0;
    for (const art of room.collectedArtifactsByPlayer[playerId] || []) {
      if (art.redacted) {
        art.redacted = false;
        art.redactedNote = undefined;
        clearedInk++;
      }
    }
    for (const disc of room.pendingRoomCluesByPlayer[playerId] || []) {
      if (disc.artifact.redacted) {
        disc.artifact.redacted = false;
        disc.artifact.redactedNote = undefined;
        clearedInk++;
      }
    }

    const activeChar = room.turnOrder[room.currentTurnIdx];
    this.addLog(
      room,
      'teal',
      `PHÁP SƯ THANH TẨY: ${CHAR_BY_ID[activeChar].name} làm nghi thức trừ tà! Oán Khí giảm còn ${room.dread}/${room.maxDread}, bật 1 khiên chặn Oán Khí${clearedInk > 0 ? ` và xóa mực che trên ${clearedInk} mẫu tin` : ''}.`
    );
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  makeAccusation(
    roomCode: string,
    playerId: string,
    suspectCardId: string,
    weaponCardId: string,
    roomCardId: string,
    accompliceCardId?: string
  ): string | null {
    const room = this.rooms.get(roomCode);
    const err = this.validateActiveTurn(room, playerId, 'ACTION');
    if (err || !room || !room.solution || !room.victim || !room.motive) return err;

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (room.traitorCharIds.includes(activeChar) || room.traitorOwnerIds.has(playerId)) {
      return 'Phe Vong Nhập không có quyền Kết luận giải oan.';
    }
    const suspect = room.activeSuspectCards.find((c) => c.id === suspectCardId);
    const weapon = CARD_BY_ID[weaponCardId];
    const rCard = CARD_BY_ID[roomCardId];
    if (!suspect || !weapon || !rCard) return 'Hồ sơ kết luận chưa đầy đủ.';

    const solAccomplice = room.solution.accomplice || null;
    let accomplice: ClueCard | null = null;
    if (solAccomplice) {
      if (!accompliceCardId) return 'Vụ án có Đồng Phạm — hãy chọn đủ 2 nghi phạm.';
      accomplice = room.activeSuspectCards.find((c) => c.id === accompliceCardId) || null;
      if (!accomplice || accomplice.id === suspect.id) {
        return 'Hung thủ và Đồng Phạm phải là 2 cư dân khác nhau.';
      }
    }

    const suspectsMatch = solAccomplice
      ? Boolean(
          accomplice &&
            ((suspect.id === room.solution.suspect.id && accomplice.id === solAccomplice.id) ||
              (suspect.id === solAccomplice.id && accomplice.id === room.solution.suspect.id))
        )
      : suspect.id === room.solution.suspect.id;

    const isCorrect =
      suspectsMatch &&
      weapon.id === room.solution.weapon.id &&
      rCard.id === room.solution.room.id;

    const accusedGuess = accomplice
      ? { suspect, accomplice, weapon, room: rCard }
      : { suspect, weapon, room: rCard };

    if (isCorrect) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: 'CIVILIANS',
        reason: `${CHAR_BY_ID[activeChar].name} (${pawn.ownerName}) đã đọc đúng toàn bộ Hồ Sơ Oan Khuất. Sự thật được phơi bày!`,
        accuserName: `${CHAR_BY_ID[activeChar].name} (${pawn.ownerName})`,
        accusedGuess,
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
        roleReveals: this.buildRoleReveals(room),
      };
      this.addLog(room, 'teal', `KẾT LUẬN CHÍNH XÁC! ${room.gameOver.reason}`);
      this.emit(room);
      return null;
    }

    pawn.eliminated = true;
    const suspectLabel = accomplice ? `${suspect.name} & ${accomplice.name}` : suspect.name;
    this.addLog(
      room,
      'danger',
      `${CHAR_BY_ID[activeChar].name} kết luận SAI (${suspectLabel} · ${weapon.name} · ${rCard.name}) và bị oan hồn nuốt chửng!`
    );
    this.raiseDread(room, 2, 'Lời buộc tội sai làm oán khí bùng phát dữ dội');

    if ((room.phase as GamePhase) !== 'PLAYING') {
      this.emit(room);
      return null;
    }

    const aliveCivilians = room.turnOrder.filter(
      (cid) => !room.pawns[cid]!.eliminated && !room.traitorCharIds.includes(cid)
    );
    const hasHumans = room.players.some((p) => !p.isBot);
    const aliveHumans = room.turnOrder.filter(
      (cid) => !room.pawns[cid]!.eliminated && !room.pawns[cid]!.isBot
    );

    // Crucial fix: NEVER let a solo player watch bots loop 60 rounds after their own pawn is eliminated!
    if (aliveCivilians.length === 0 || (hasHumans && aliveHumans.length === 0)) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: room.mode === '2P_COOP' ? 'DREAD' : 'TRAITOR',
        reason:
          aliveCivilians.length === 0
            ? 'Toàn bộ Cư Dân đều đã bị loại khỏi cuộc điều tra.'
            : 'Nhân vật của bạn đã bị loại do kết luận sai — vụ án khép lại trong bóng tối.',
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
        roleReveals: this.buildRoleReveals(room),
      };
      this.emit(room);
      return null;
    }

    this.advanceToNextTurn(room);
    this.emit(room);
    this.scheduleBotIfNeeded(room);
    return null;
  }

  callMeeting(roomCode: string, playerId: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING') return 'Ván chơi chưa bắt đầu hoặc đã kết thúc.';
    if (room.mode === '2P_COOP') return 'Chế độ Hợp Tác không có họp bỏ phiếu loại người.';
    if (room.meeting) return 'Cuộc họp khẩn cấp đang diễn ra rồi.';
    if (room.meetingUsed) return 'Phe Cư Dân đã sử dụng hết quyền họp khẩn cấp trong ván này.';
    if (room.traitorOwnerIds.has(playerId)) {
      return 'Chỉ Cư Dân mới có thể triệu tập cuộc họp khẩn cấp.';
    }

    const myLivingChars = room.turnOrder.filter(
      (cid) => room.pawns[cid]?.ownerId === playerId && !room.pawns[cid]!.eliminated
    );
    if (myLivingChars.length === 0) {
      return 'Chỉ cư dân còn sống mới có thể bấm triệu tập họp.';
    }

    const caller = room.players.find((p) => p.id === playerId);
    const callerName = caller?.name || 'Một cư dân';
    const callerCharName = myLivingChars.map((cid) => CHAR_BY_ID[cid].name).join(', ');

    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    this.clearMeetingTimers(room);

    const now = Date.now();
    const durationMs = 3 * 60 * 1000;
    room.meeting = {
      id: uid('meet'),
      callerPlayerId: playerId,
      callerName,
      callerCharName,
      startedAt: now,
      endsAt: now + durationMs,
      chatMessages: [],
      votes: {},
      votedPlayerIds: [],
    };

    this.addLog(
      room,
      'gold',
      `HỌP KHẨN CẤP: ${callerCharName} (${callerName}) đã bấm chuông triệu tập cả khu tập thể! Mọi người có 3 phút chat thảo luận và thống nhất bỏ phiếu loại 1 người.`
    );

    room.meetingTimer = setTimeout(() => {
      this.resolveMeeting(room.roomCode);
    }, durationMs);

    room.meetingBotTimer = setTimeout(() => {
      this.castBotMeetingVotes(room.roomCode);
    }, 2500);

    this.emit(room);
    return null;
  }

  sendMeetingChat(roomCode: string, playerId: string, text: string): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || !room.meeting) {
      return 'Hiện không có cuộc họp nào đang diễn ra.';
    }
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return 'Không tìm thấy người chơi.';

    const clean = (text || '').trim().slice(0, 240);
    if (!clean) return 'Vui lòng nhập nội dung tin nhắn.';

    const charNames = player.draftedChars
      .map((cid) => CHAR_BY_ID[cid]?.name)
      .filter(Boolean)
      .join(', ');

    const msg: MeetingChatMessage = {
      id: uid('chat'),
      senderPlayerId: playerId,
      senderName: player.name,
      senderCharName: charNames || player.name,
      text: clean,
      timestamp: Date.now(),
    };
    room.meeting.chatMessages.push(msg);
    if (room.meeting.chatMessages.length > 120) {
      room.meeting.chatMessages.shift();
    }
    this.emit(room);
    return null;
  }

  castMeetingVote(
    roomCode: string,
    playerId: string,
    targetCharId: CharacterId | 'SKIP'
  ): string | null {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || !room.meeting) {
      return 'Hiện không có cuộc họp nào đang diễn ra.';
    }
    const myLivingChars = room.turnOrder.filter(
      (cid) => room.pawns[cid]?.ownerId === playerId && !room.pawns[cid]!.eliminated
    );
    if (myLivingChars.length === 0) {
      return 'Chỉ cư dân còn sống mới có quyền bỏ phiếu.';
    }
    if (room.meeting.votedPlayerIds.includes(playerId)) {
      return 'Bạn đã chốt phiếu trong cuộc họp này rồi.';
    }
    if (targetCharId !== 'SKIP') {
      const targetPawn = room.pawns[targetCharId];
      if (!targetPawn || targetPawn.eliminated) {
        return 'Không thể bỏ phiếu cho nhân vật đã bị loại.';
      }
    }

    room.meeting.votedPlayerIds.push(playerId);
    for (const cid of myLivingChars) {
      room.meeting.votes[cid] = targetCharId;
    }

    if (this.haveAllLivingCharsVoted(room)) {
      this.resolveMeeting(room.roomCode);
    } else {
      this.emit(room);
    }
    return null;
  }

  private clearMeetingTimers(room: InternalRoom) {
    if (room.meetingTimer) {
      clearTimeout(room.meetingTimer);
      room.meetingTimer = null;
    }
    if (room.meetingBotTimer) {
      clearTimeout(room.meetingBotTimer);
      room.meetingBotTimer = null;
    }
  }

  private haveAllLivingCharsVoted(room: InternalRoom): boolean {
    if (!room.meeting) return false;
    return room.turnOrder.every((cid) => {
      const pawn = room.pawns[cid];
      if (!pawn || pawn.eliminated) return true;
      return Boolean(room.meeting!.votes[cid]);
    });
  }

  private castBotMeetingVotes(roomCode: string) {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || !room.meeting) return;
    room.meetingBotTimer = null;

    const livingChars = room.turnOrder.filter((cid) => !room.pawns[cid]?.eliminated);
    for (const p of room.players) {
      if (!p.isBot || room.meeting.votedPlayerIds.includes(p.id)) continue;
      const myLivingChars = livingChars.filter((cid) => room.pawns[cid]?.ownerId === p.id);
      if (myLivingChars.length === 0) continue;

      const botIsTraitor = room.traitorOwnerIds.has(p.id);
      let choice: CharacterId | 'SKIP' = 'SKIP';
      if (botIsTraitor) {
        const civTargets = livingChars.filter((cid) => !room.traitorCharIds.includes(cid));
        if (civTargets.length > 0 && Math.random() < 0.85) {
          choice = civTargets[Math.floor(Math.random() * civTargets.length)];
        }
      } else {
        const candidates = livingChars.filter((cid) => !myLivingChars.includes(cid));
        if (candidates.length > 0 && Math.random() < 0.78) {
          choice = candidates[Math.floor(Math.random() * candidates.length)];
        }
      }

      room.meeting.votedPlayerIds.push(p.id);
      for (const cid of myLivingChars) {
        room.meeting.votes[cid] = choice;
      }
    }

    if (this.haveAllLivingCharsVoted(room)) {
      this.resolveMeeting(room.roomCode);
    } else {
      this.emit(room);
    }
  }

  private resolveMeeting(roomCode: string) {
    const room = this.rooms.get(roomCode);
    if (!room || !room.meeting) return;
    this.clearMeetingTimers(room);

    const meeting = room.meeting;
    room.meeting = null;
    room.meetingUsed = true;

    if (room.phase !== 'PLAYING' || !room.solution || !room.victim || !room.motive) {
      this.emit(room);
      return;
    }

    let skipCount = 0;
    const tally = new Map<CharacterId, number>();
    for (const voteVal of Object.values(meeting.votes)) {
      if (!voteVal) continue;
      if (voteVal === 'SKIP') {
        skipCount += 1;
      } else {
        tally.set(voteVal, (tally.get(voteVal) || 0) + 1);
      }
    }

    let topVotes = 0;
    let topChars: CharacterId[] = [];
    for (const [cid, count] of tally.entries()) {
      if (count > topVotes) {
        topVotes = count;
        topChars = [cid];
      } else if (count === topVotes) {
        topChars.push(cid);
      }
    }

    if (topChars.length === 1 && topVotes > 0 && topVotes > skipCount) {
      const outChar = topChars[0];
      const outPawn = room.pawns[outChar];
      if (outPawn && !outPawn.eliminated) {
        outPawn.eliminated = true;
        this.addLog(
          room,
          'gold',
          `KẾT QUẢ BỎ PHIẾU: ${CHAR_BY_ID[outChar].name} (${outPawn.ownerName}) đã bị thống nhất loại khỏi cuộc điều tra (${topVotes} phiếu). Hồ sơ giữ kín — không công bố người này thuộc phe nào.`
        );
        this.updateMediumAlerts(room);

        const aliveCivilians = room.turnOrder.filter(
          (cid) => !room.pawns[cid]!.eliminated && !room.traitorCharIds.includes(cid)
        );
        const hasHumans = room.players.some((p) => !p.isBot);
        const aliveHumans = room.turnOrder.filter(
          (cid) => !room.pawns[cid]!.eliminated && !room.pawns[cid]!.isBot
        );

        if (aliveCivilians.length === 0 || (hasHumans && aliveHumans.length === 0)) {
          room.phase = 'GAME_OVER';
          const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
          room.gameOver = {
            winner: 'TRAITOR',
            reason:
              aliveCivilians.length === 0
                ? 'Toàn bộ Cư Dân đều đã bị loại khỏi cuộc điều tra.'
                : 'Nhân vật của bạn đã bị bỏ phiếu loại khỏi cuộc điều tra — vụ án khép lại trong bóng tối.',
            solution: room.solution,
            victim: room.victim,
            motive: room.motive,
            traitorOwnerId: room.traitorOwnerId,
            traitorOwnerName: traitorPlayer?.name || null,
            traitorCharIds: room.traitorCharIds,
            roleReveals: this.buildRoleReveals(room),
          };
          this.emit(room);
          return;
        }

        if (room.turnOrder[room.currentTurnIdx] === outChar) {
          room.suggestion = null;
          room.pendingDisproveReveal = null;
          this.advanceToNextTurn(room);
        } else if (
          room.turnStage === 'DISPROVE' &&
          room.suggestion?.pendingResponderCharId === outChar
        ) {
          room.suggestion.checkedResponders.push(outChar);
          room.suggestion.pendingResponderCharId = null;
          this.advanceDisproveQueue(room);
        }
      }
    } else {
      this.addLog(
        room,
        'normal',
        'KẾT QUẢ HỌP KHẨN CẤP: Không thống nhất được người bị loại (hòa phiếu hoặc đa số bỏ qua) — không ai bị đưa ra ngoài.'
      );
    }

    this.emit(room);
    this.scheduleBotIfNeeded(room);
  }

  getSanitizedState(roomCode: string, viewerPlayerId: string): PublicRoomState | null {
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const viewerIsTraitor = room.traitorOwnerIds.has(viewerPlayerId) && room.phase !== 'LOBBY';
    const viewerSecretRole: SecretRole = room.secretRoleByPlayer[viewerPlayerId] || 'CU_DAN';
    const viewerTurnedTraitor = Boolean(room.turnedTraitorByPlayer[viewerPlayerId]);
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

    const activeRules = getApartmentRulesForMaxDread(room.maxDread).filter(
      (r) => room.dread >= r.minDread
    );

    const roleLabel =
      room.phase === 'LOBBY'
        ? 'Chờ chia vai'
        : viewerTurnedTraitor
          ? 'Yếu Vía → ĐÃ BỊ VONG NHẬP'
          : SECRET_ROLE_META[viewerSecretRole].label;

    const viewerReveal =
      room.pendingDisproveReveal && room.pendingDisproveReveal.toOwnerId === viewerPlayerId
        ? {
            fromCharId: room.pendingDisproveReveal.fromCharId,
            card: room.pendingDisproveReveal.card,
          }
        : null;

    const rawArtifacts = room.collectedArtifactsByPlayer[viewerPlayerId] || [];
    const viewerArtifacts = rawArtifacts.map((art) =>
      viewerIsTraitor || viewerSecretRole === 'THAM_TU'
        ? art
        : applyRedactionToArtifact(art)
    );
    const rawDiscovery = (room.pendingRoomCluesByPlayer[viewerPlayerId] || [])[0] || null;
    const viewerRoomDiscovery = rawDiscovery
      ? {
          id: rawDiscovery.id,
          artifact:
            viewerIsTraitor || viewerSecretRole === 'THAM_TU'
              ? rawDiscovery.artifact
              : applyRedactionToArtifact(rawDiscovery.artifact),
        }
      : null;

    const redactedActiveCount = viewerArtifacts.filter((a) => a.redacted).length;

    return {
      roomCode: room.roomCode,
      hostId: room.hostId,
      mode: room.mode,
      targetCharCount: room.targetCharCount,
      phase: room.phase,
      players: room.players.map((p) => ({ ...p, draftedChars: [...p.draftedChars] })),
      round: room.round,
      maxRounds: room.maxRounds,
      dread: room.dread,
      maxDread: room.maxDread,
      lampStabilizedRound: room.lampStabilizedRound,
      incenseStabilizedRound: room.incenseStabilizedRound,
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
      meeting: room.meeting
        ? {
            ...room.meeting,
            chatMessages: [...room.meeting.chatMessages],
            votes: { ...room.meeting.votes },
            votedPlayerIds: [...room.meeting.votedPlayerIds],
          }
        : null,
      meetingUsed: room.meetingUsed,
      logs: room.logs.slice(0, 60),
      gameOver: room.gameOver,
      viewerPlayerId,
      viewerIsTraitor,
      viewerSecretRole,
      viewerTurnedTraitor,
      viewerRoleLabel: roleLabel,
      viewerTraitorSolution: viewerIsTraitor ? room.solution : null,
      viewerTraitorMotive: viewerIsTraitor ? room.motive : null,
      viewerPrivateHints: room.privateHintsByPlayer[viewerPlayerId] || [],
      viewerKnownCardIds: Array.from(room.knownByPlayer[viewerPlayerId] || []),
      viewerRevealedDisprove: viewerReveal,
      viewerRoomDiscovery,
      viewerArtifacts,
      viewerItems: room.itemsByPlayer[viewerPlayerId] || [],
      roomItemGlints: (Object.keys(room.roomItems) as RoomId[]).filter(
        (rid) => (room.roomItems[rid]?.length || 0) > 0
      ),
      dreadShieldActive: (room.dreadShieldByPlayer[viewerPlayerId] || 0) > 0,
      redactedActiveCount,
      traitorCount: room.traitorOwnerIds.size,
      hasAccomplice: Boolean(room.solution?.accomplice),
      viewerTraitorAllies: viewerIsTraitor
        ? room.players
            .filter((p) => room.traitorOwnerIds.has(p.id))
            .map((p) => ({
              playerId: p.id,
              playerName: p.name,
              charNames: p.draftedChars.map((cid) => CHAR_BY_ID[cid]?.name || cid).join(', '),
              status: room.turnedTraitorByPlayer[p.id] ? 'YEU_VIA_TURNED' : 'VONG_NHAP',
            }))
        : [],
      viewerMediumAlert:
        viewerSecretRole === 'BA_DONG' && room.phase === 'PLAYING'
          ? room.mediumAlertByPlayer[viewerPlayerId] || null
          : null,
      viewerPurifyUsed: Boolean(room.purifyUsedByPlayer[viewerPlayerId]),
      viewerSecretMission: room.secretMissionByPlayer[viewerPlayerId] || null,
      botSpeed: room.botSpeed,
      awaitingSoloIntro: room.awaitingSoloIntro,
    };
  }

  private getMaxPlayers(room: InternalRoom): number {
    return room.mode === '4-6P' ? room.targetCharCount : 2;
  }

  private getCharsPerPlayer(room: InternalRoom): number {
    if (room.mode === '4-6P') return 1;
    return room.targetCharCount >= 6 ? 3 : 2;
  }

  private buildRoleReveals(room: InternalRoom): RoleRevealEntry[] {
    return room.players.map((p) => ({
      playerId: p.id,
      playerName: p.name,
      role: room.secretRoleByPlayer[p.id] || 'CU_DAN',
      turnedTraitor: Boolean(room.turnedTraitorByPlayer[p.id]),
      charIds: [...p.draftedChars],
    }));
  }

  private checkSecretRoleProximity(room: InternalRoom, movedChar: CharacterId) {
    if (room.mode !== '4-6P') return;
    const movedPawn = room.pawns[movedChar];
    if (!movedPawn) return;
    const movedFloor = ROOM_BY_ID[movedPawn.roomId].floor;

    // 1. Check Yếu Vía conversion if sharing a room with any Vong Nhập character!
    for (const cid of room.turnOrder) {
      const p = room.pawns[cid];
      if (!p || p.eliminated) continue;
      const role = room.secretRoleByPlayer[p.ownerId];
      if (role !== 'YEU_VIA' || room.turnedTraitorByPlayer[p.ownerId]) continue;
      if (p.wardUntilRound >= room.round) continue;

      const traitorInSameRoom = room.traitorCharIds.some((tid) => {
        const tp = room.pawns[tid];
        return tp && !tp.eliminated && tp.roomId === p.roomId;
      });
      if (traitorInSameRoom) {
        const existingTraitors = Array.from(room.traitorOwnerIds);
        room.turnedTraitorByPlayer[p.ownerId] = true;
        room.traitorOwnerIds.add(p.ownerId);
        if (!room.traitorCharIds.includes(cid)) {
          room.traitorCharIds.push(cid);
        }

        const existingNames = existingTraitors
          .map((tid) => {
            const tp = room.players.find((pl) => pl.id === tid);
            if (!tp) return null;
            const cNames = tp.draftedChars.map((c) => CHAR_BY_ID[c].name).join(', ');
            return `${tp.name} (${cNames})`;
          })
          .filter(Boolean)
          .join(', ');

        room.privateHintsByPlayer[p.ownerId].unshift({
          id: uid('hint'),
          text: `CẢNH BÁO TÂM LINH: Bạn (Yếu Vía) vừa đứng chung phòng với Vong Nhập và đã BỊ NHẬP THEO! Từ giờ bạn thuộc phe Vong Nhập${existingNames ? ` cùng với: ${existingNames}` : ''} và đã biết toàn bộ sự thật.`,
        });

        const curMission = room.secretMissionByPlayer[p.ownerId];
        if (!curMission || (curMission.faction === 'CIVILIANS' && !curMission.completed)) {
          const tMission = this.pickTraitorMission();
          room.secretMissionByPlayer[p.ownerId] = tMission;
          room.privateHintsByPlayer[p.ownerId].unshift({
            id: uid('hint'),
            text: `NHIỆM VỤ MẬT MỚI [${tMission.title}]: ${tMission.description} (${tMission.rewardLabel}).`,
          });
        }

        for (const tid of existingTraitors) {
          if (!room.privateHintsByPlayer[tid]) room.privateHintsByPlayer[tid] = [];
          room.privateHintsByPlayer[tid].unshift({
            id: uid('hint'),
            text: `ĐỒNG MINH MỚI (Vòng ${room.round}): ${p.ownerName} (${CHAR_BY_ID[cid].name}) — vai Yếu Vía — vừa đứng chung phòng với phe bạn và đã BỊ VONG NHẬP THEO!`,
          });
        }

        this.addLog(
          room,
          'danger',
          'Không khí trong khu tập thể bỗng lạnh buốt — dường như có một cư dân vừa đánh mất chính mình...'
        );
      }
    }

    // 2. Check ALL living Bà Đồng pawns whenever ANYONE moves (or a Yếu Vía just turned)!
    this.updateMediumAlerts(room);
  }

  private updateMediumAlerts(room: InternalRoom) {
    if (room.mode !== '4-6P') return;

    for (const cid of room.turnOrder) {
      const mp = room.pawns[cid];
      if (!mp || mp.eliminated) continue;
      if (room.secretRoleByPlayer[mp.ownerId] !== 'BA_DONG') continue;

      const myFloor = ROOM_BY_ID[mp.roomId].floor;
      const traitorsOnFloor = room.traitorCharIds.filter((tid) => {
        const tp = room.pawns[tid];
        return tp && !tp.eliminated && ROOM_BY_ID[tp.roomId].floor === myFloor;
      });
      const count = traitorsOnFloor.length;
      const prevMeta = room.mediumAlertMetaByPlayer[mp.ownerId];
      const prevAlert = room.mediumAlertByPlayer[mp.ownerId];

      if (count > 0) {
        const isFreshOmen =
          !prevMeta ||
          !prevMeta.active ||
          prevMeta.lastFloor !== myFloor ||
          prevMeta.lastCount !== count ||
          prevMeta.lastRound !== room.round;

        const text =
          count >= 2
            ? `ĐIỀM BÁO DỮ DỘI (Tầng ${myFloor}): Hơi lạnh đặc quánh quanh bạn — có tới ${count} kẻ phe Vong Nhập đang hiện diện cùng tầng này!`
            : `ĐIỀM BÁO BÀ ĐỒNG (Tầng ${myFloor}): Hương lạnh thoang thoảng ngay trên tầng này — chắc chắn có kẻ bị Vong Nhập đang ở cùng tầng với bạn!`;

        const pulseId = isFreshOmen ? uid('omen') : prevAlert?.pulseId || uid('omen');
        room.mediumAlertByPlayer[mp.ownerId] = {
          active: true,
          floor: myFloor,
          countOnFloor: count,
          pulseId,
          text,
        };
        room.mediumAlertMetaByPlayer[mp.ownerId] = {
          lastRound: room.round,
          lastFloor: myFloor,
          lastCount: count,
          active: true,
        };

        if (isFreshOmen) {
          if (!room.privateHintsByPlayer[mp.ownerId]) room.privateHintsByPlayer[mp.ownerId] = [];
          room.privateHintsByPlayer[mp.ownerId].unshift({
            id: uid('hint'),
            text: `Vòng ${room.round} · ${text}`,
          });
        }
      } else {
        room.mediumAlertByPlayer[mp.ownerId] = {
          active: false,
          floor: myFloor,
          countOnFloor: 0,
          pulseId: null,
          text: `Tầng ${myFloor} hiện yên ắng — chưa cảm ứng thấy Vong Nhập nào ở tầng này.`,
        };
        room.mediumAlertMetaByPlayer[mp.ownerId] = {
          lastRound: room.round,
          lastFloor: myFloor,
          lastCount: 0,
          active: false,
        };
      }
    }
  }

  private advanceDisproveQueue(room: InternalRoom) {
    const sug = room.suggestion;
    if (!sug) return;
    const targets = new Set([sug.suspectCardId, sug.weaponCardId, sug.roomCardId]);

    for (const responderChar of sug.responderOrder) {
      if (sug.checkedResponders.includes(responderChar)) continue;
      const responderPawn = room.pawns[responderChar];
      if (!responderPawn || responderPawn.eliminated) {
        sug.checkedResponders.push(responderChar);
        continue;
      }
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
  }

  private finishTurnWithRuleCheck(room: InternalRoom) {
    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    const isLocked =
      room.lockedRoomId === pawn.roomId && (room.lockedUntilRound ?? 0) >= room.round;
    const isIncenseSafe =
      room.incenseStabilizedRound !== null && room.incenseStabilizedRound >= room.round;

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
        !isIncenseSafe &&
        (room.lampStabilizedRound === null || room.lampStabilizedRound < room.round)
      ) {
        this.raiseDread(
          room,
          1,
          `Phạm quy Hành Lang Tối: ${CHAR_BY_ID[activeChar].name} nán lại dưới đèn hỏng`
        );
      }

      const dreadCfg = getDreadConfigForCharCount(room.turnOrder.length);
      if (
        (room.phase as GamePhase) === 'PLAYING' &&
        room.dread >= dreadCfg.altarThreshold &&
        pawn.roomId === 'phong_tho' &&
        !isIncenseSafe
      ) {
        const othersHere = room.turnOrder.some(
          (cid) =>
            cid !== activeChar && !room.pawns[cid]!.eliminated && room.pawns[cid]!.roomId === 'phong_tho'
        );
        if (!othersHere) {
          this.raiseDread(
            room,
            1,
            `Kiêng kỵ Phòng Thờ: ${CHAR_BY_ID[activeChar].name} đứng lẻ giữa bàn thờ`
          );
        }
      }

      if (
        (room.phase as GamePhase) === 'PLAYING' &&
        room.dread >= dreadCfg.lingerThreshold &&
        pawn.turnsInSameRoom >= 1
      ) {
        this.raiseDread(
          room,
          1,
          `Phạm quy nấn ná: ${CHAR_BY_ID[activeChar].name} không chịu rời phòng cũ`
        );
      }
    }

    if (pawn.sabotageCooldown > 0) pawn.sabotageCooldown -= 1;
    if (pawn.redactCooldown > 0) pawn.redactCooldown -= 1;
    if (pawn.swapCooldown > 0) pawn.swapCooldown -= 1;

    if ((room.phase as GamePhase) === 'PLAYING' && room.traitorCharIds.includes(activeChar)) {
      if (pawn.roomId === 'phong_404' || pawn.roomId === 'hanh_lang' || pawn.roomId === 'phong_tho') {
        const alone = !room.turnOrder.some(
          (cid) =>
            cid !== activeChar && !room.pawns[cid]!.eliminated && room.pawns[cid]!.roomId === pawn.roomId
        );
        if (alone) this.trackMissionOnTraitorDarkSolo(room, pawn.ownerId);
      }
    }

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
        if (room.incenseStabilizedRound !== null && room.round > room.incenseStabilizedRound) {
          room.incenseStabilizedRound = null;
        }
        room.hauntedRoomId = ROOMS[(room.round - 1) % ROOMS.length].id;

        // Attic awakens at dreadCfg.atticThreshold: +1 dread at the end of each round!
        const dreadCfg = getDreadConfigForCharCount(room.turnOrder.length);
        if (room.dread >= dreadCfg.atticThreshold && room.phase === 'PLAYING') {
          this.raiseDread(room, 1, 'Cảnh báo Đỏ: Tầng Áp Mái thức tỉnh sau hồi chuông đêm');
          if ((room.phase as GamePhase) !== 'PLAYING') return;
        }

        // Round cap prevents matches from ever stalling to 60 rounds
        if (room.round > room.maxRounds && room.solution && room.victim && room.motive) {
          room.phase = 'GAME_OVER';
          const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
          room.gameOver = {
            winner: room.mode === '2P_COOP' ? 'DREAD' : 'TRAITOR',
            reason: `Đã qua ${room.maxRounds} vòng mà chưa tìm ra chân tướng. Tiếng chuông rạng sáng vang lên, oan khuất chìm mãi dưới khu B3.`,
            solution: room.solution,
            victim: room.victim,
            motive: room.motive,
            traitorOwnerId: room.traitorOwnerId,
            traitorOwnerName: traitorPlayer?.name || null,
            traitorCharIds: room.traitorCharIds,
            roleReveals: this.buildRoleReveals(room),
          };
          return;
        }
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
    if (room.phase !== 'PLAYING') return;
    // Check if any civilian holds an active Chuông Đồng Nhỏ shield!
    const shieldHolder = Object.entries(room.dreadShieldByPlayer).find(([, count]) => count > 0);
    if (shieldHolder && amount === 1) {
      const [holderId] = shieldHolder;
      room.dreadShieldByPlayer[holderId] -= 1;
      const holderName = room.players.find((p) => p.id === holderId)?.name || 'Một cư dân';
      this.addLog(
        room,
        'teal',
        `Chuông Đồng Nhỏ của ${holderName} ngân vang, chặn đứng lần tăng Oán Khí (${reason})!`
      );
      return;
    }

    room.dread = Math.min(room.maxDread, room.dread + amount);
    this.addLog(room, 'danger', `${reason} (+${amount} Oán Khí · ${room.dread}/${room.maxDread}).`);

    const dreadCfg = getDreadConfigForCharCount(room.turnOrder.length);
    if (room.dread === dreadCfg.lingerThreshold) {
      this.addLog(
        room,
        'danger',
        `CẢNH BÁO: Oán Khí chạm mốc ${dreadCfg.lingerThreshold}! Quy tắc "Không nấn ná phòng cũ" chính thức có hiệu lực.`
      );
    } else if (room.dread === dreadCfg.atticThreshold) {
      this.addLog(
        room,
        'danger',
        `CẢNH BÁO ĐỎ: Oán Khí chạm mốc ${dreadCfg.atticThreshold}! Tầng Áp Mái thức tỉnh — mỗi cuối vòng tự tăng +1 Oán Khí.`
      );
    }

    if (room.dread >= room.maxDread && room.solution && room.victim && room.motive) {
      room.phase = 'GAME_OVER';
      const traitorPlayer = room.players.find((p) => p.id === room.traitorOwnerId);
      room.gameOver = {
        winner: room.mode === '2P_COOP' ? 'DREAD' : 'TRAITOR',
        reason:
          room.mode === '2P_COOP'
            ? `Thanh Oán Khí chạm ngưỡng ${room.maxDread}. Cánh cửa sắt khu tập thể đóng sầm mãi mãi.`
            : `Thanh Oán Khí chạm ngưỡng ${room.maxDread}! Phe Vong Nhập đã thành công nhấn chìm khu tập thể.`,
        solution: room.solution,
        victim: room.victim,
        motive: room.motive,
        traitorOwnerId: room.traitorOwnerId,
        traitorOwnerName: traitorPlayer?.name || null,
        traitorCharIds: room.traitorCharIds,
        roleReveals: this.buildRoleReveals(room),
      };
    }
  }

  private scheduleBotIfNeeded(room: InternalRoom) {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    if (room.phase !== 'PLAYING' || room.meeting) return;
    if (room.botSpeed === 'PAUSED' || room.awaitingSoloIntro) return;

    const fastDelay = room.botSpeed === 'FAST' ? 240 : 950;
    const actionDelay = room.botSpeed === 'FAST' ? 280 : 1150;

    if (room.turnStage === 'DISPROVE' && room.suggestion?.pendingResponderCharId) {
      const responder = room.pawns[room.suggestion.pendingResponderCharId]!;
      if (!responder.isBot) return;

      room.botTimer = setTimeout(() => {
        if (
          room.phase !== 'PLAYING' ||
          room.botSpeed === 'PAUSED' ||
          room.awaitingSoloIntro ||
          !room.suggestion?.pendingResponderCharId
        ) {
          return;
        }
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
      }, fastDelay);
      return;
    }

    if (room.turnStage === 'DONE') {
      const askerChar = room.suggestion?.askerCharId || room.turnOrder[room.currentTurnIdx];
      const askerPawn = room.pawns[askerChar];
      if (!askerPawn || !askerPawn.isBot) return;

      room.botTimer = setTimeout(() => {
        if (
          room.phase !== 'PLAYING' ||
          room.botSpeed === 'PAUSED' ||
          room.awaitingSoloIntro ||
          room.turnStage !== 'DONE'
        ) {
          return;
        }
        room.suggestion = null;
        this.finishTurnWithRuleCheck(room);
      }, actionDelay);
      return;
    }

    const activeChar = room.turnOrder[room.currentTurnIdx];
    const pawn = room.pawns[activeChar]!;
    if (!pawn.isBot) return;

    const isTraitor = room.traitorCharIds.includes(activeChar);

    if (room.turnStage === 'MOVE') {
      room.botTimer = setTimeout(() => {
        if (
          room.phase !== 'PLAYING' ||
          room.botSpeed === 'PAUSED' ||
          room.awaitingSoloIntro ||
          room.turnStage !== 'MOVE'
        ) {
          return;
        }
        const valid = getValidMoves(pawn.roomId);
        let chosen = valid[Math.floor(Math.random() * valid.length)];

        if (isTraitor) {
          const risky = valid.find(
            (r) => r === 'hanh_lang' || r === 'phong_404' || r === 'phong_tho'
          );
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
      }, fastDelay);
    } else if (room.turnStage === 'ACTION') {
      room.botTimer = setTimeout(() => {
        if (
          room.phase !== 'PLAYING' ||
          room.botSpeed === 'PAUSED' ||
          room.awaitingSoloIntro ||
          room.turnStage !== 'ACTION' ||
          !room.solution
        ) {
          return;
        }

        // Bot uses a dread-reducing item or PHAP_SU purification when Dread climbs!
        if (
          !isTraitor &&
          room.secretRoleByPlayer[pawn.ownerId] === 'PHAP_SU' &&
          !room.purifyUsedByPlayer[pawn.ownerId] &&
          room.dread >= 6
        ) {
          this.purifyDread(room.roomCode, pawn.ownerId);
        }
        if (!isTraitor && room.dread >= 5 && (room.itemsByPlayer[pawn.ownerId]?.length || 0) > 0) {
          this.useItem(room.roomCode, pawn.ownerId, room.itemsByPlayer[pawn.ownerId][0].uid);
        }

        if (isTraitor) {
          const roll = Math.random();
          if (pawn.redactCooldown === 0 && roll < 0.3) {
            this.traitorRedact(room.roomCode, pawn.ownerId);
            return;
          }
          if (pawn.swapCooldown === 0 && roll < 0.52) {
            this.traitorSwapClue(room.roomCode, pawn.ownerId);
            return;
          }
          if (pawn.sabotageCooldown === 0 && roll < 0.72) {
            this.traitorSabotage(room.roomCode, pawn.ownerId);
            return;
          }
        }

        const mem = room.botMemories[activeChar]?.knownCards || new Set<string>();
        const unknownSus = room.activeSuspectCards.filter((c) => !mem.has(c.id));
        const unknownWea = WEAPON_CARDS.filter((c) => !mem.has(c.id));
        const unknownRoom = ROOM_CARDS.filter((c) => !mem.has(c.id));

        const neededSus = room.solution.accomplice ? 2 : 1;
        if (
          !isTraitor &&
          unknownSus.length === neededSus &&
          unknownWea.length === 1 &&
          unknownRoom.length === 1
        ) {
          this.makeAccusation(
            room.roomCode,
            pawn.ownerId,
            unknownSus[0].id,
            unknownWea[0].id,
            unknownRoom[0].id,
            room.solution.accomplice ? unknownSus[1]?.id : undefined
          );
          return;
        }

        if (!isTraitor && !pawn.abilityUsed && room.dread >= 6 && Math.random() < 0.5) {
          this.useAbility(room.roomCode, pawn.ownerId);
          return;
        }

        const susChoice = isTraitor
          ? room.activeSuspectCards.find(
              (c) =>
                c.id !== room.solution!.suspect.id &&
                c.id !== room.solution!.accomplice?.id
            ) || room.activeSuspectCards[0]
          : unknownSus[Math.floor(Math.random() * unknownSus.length)] || room.activeSuspectCards[0];
        const weaChoice = isTraitor
          ? WEAPON_CARDS.find((c) => c.id !== room.solution!.weapon.id) || WEAPON_CARDS[0]
          : unknownWea[Math.floor(Math.random() * unknownWea.length)] || WEAPON_CARDS[0];

        this.makeSuggestion(room.roomCode, pawn.ownerId, susChoice.id, weaChoice.id);
      }, actionDelay);
    }
  }

  private tryPickupRoomItem(room: InternalRoom, charId: CharacterId, roomId: RoomId) {
    const bucket = room.roomItems[roomId];
    if (!bucket || bucket.length === 0) return;
    const pawn = room.pawns[charId];
    if (!pawn) return;

    const itemId = bucket.shift()!;
    if (bucket.length === 0) delete room.roomItems[roomId];

    const def = ITEM_DEFS[itemId];
    const instance: ItemInstance = {
      uid: uid('item'),
      itemId,
      name: def.name,
      shortEffect: def.shortEffect,
      foundRoomName: ROOM_BY_ID[roomId].name,
    };

    if (!room.itemsByPlayer[pawn.ownerId]) room.itemsByPlayer[pawn.ownerId] = [];
    room.itemsByPlayer[pawn.ownerId].push(instance);

    if (!pawn.isBot) {
      room.privateHintsByPlayer[pawn.ownerId].unshift({
        id: uid('hint'),
        text: `Nhặt được vật phẩm tại ${ROOM_BY_ID[roomId].name}: ${def.name} (${def.shortEffect}). Mở túi vật phẩm để sử dụng!`,
      });
    }
  }

  private tryDiscoverRoomClue(
    room: InternalRoom,
    charId: CharacterId,
    roomId: RoomId,
    isSpawn: boolean
  ) {
    const bucket = room.roomHiddenClues[roomId];
    if (!bucket || bucket.length === 0) return;

    const pawn = room.pawns[charId];
    if (!pawn) return;

    const entry = bucket.shift()!;
    if (bucket.length === 0) {
      delete room.roomHiddenClues[roomId];
    }

    if (pawn.isBot) {
      if (entry.kind === 'ELIMINATION' && entry.card && room.botMemories[charId]) {
        room.botMemories[charId]!.knownCards.add(entry.card.id);
      }
      return;
    }

    const roomDef = ROOM_BY_ID[roomId];
    const victimDef = room.victim ? CHAR_BY_ID[room.victim.charId] : CHAR_BY_ID.bao_ve;

    const artifact: EvidenceArtifact =
      entry.kind === 'ELIMINATION' && entry.card
        ? {
            ...buildEliminationArtifact(
              entry.card,
              roomDef,
              victimDef,
              room.activeSuspectCards,
              isSpawn
            ),
            redacted: Boolean(entry.redacted),
            swappedFromRoomName: entry.swappedFromRoomName,
          }
        : {
            ...entry.artifact!,
            isSpawn,
            roomId,
            roomName: roomDef.name,
            solved: false,
            redacted: Boolean(entry.redacted),
            swappedFromRoomName: entry.swappedFromRoomName,
          };

    if (!room.collectedArtifactsByPlayer[pawn.ownerId]) {
      room.collectedArtifactsByPlayer[pawn.ownerId] = [];
    }
    room.collectedArtifactsByPlayer[pawn.ownerId].unshift(artifact);

    if (!room.pendingRoomCluesByPlayer[pawn.ownerId]) {
      room.pendingRoomCluesByPlayer[pawn.ownerId] = [];
    }
    room.pendingRoomCluesByPlayer[pawn.ownerId].push({
      id: uid('clue'),
      artifact,
    });
  }

  private validateActiveTurn(
    room: InternalRoom | undefined,
    playerId: string,
    expectedStage: TurnStage
  ): string | null {
    if (!room) return 'Không tìm thấy phòng.';
    if (room.phase !== 'PLAYING') return 'Ván chơi chưa bắt đầu hoặc đã kết thúc.';
    if (room.meeting) return 'Đang trong cuộc họp khẩn cấp — hãy hoàn tất bỏ phiếu trước.';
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

  private pickCivilianMission(isBot: boolean): SecretMission {
    const pool: SecretMission[] = [
      {
        id: uid('mis'),
        code: 'CIV_VISIT_ROOMS',
        faction: 'CIVILIANS',
        title: 'Tuần tra 3 căn phòng',
        description: 'Bước chân vào 3 phòng khác nhau (ngoài phòng xuất phát) để rà soát toàn khu.',
        rewardLabel: '-3 Oán Khí & +1 khiên Chuông Đồng',
        progress: 0,
        target: 3,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'CIV_FORBIDDEN_ESCAPE',
        faction: 'CIVILIANS',
        title: 'Lọt vào & thoát khỏi khu cấm',
        description: 'Đặt chân vào Phòng 404 hoặc Phòng Thờ Tập Thể rồi rời đi an toàn sang phòng khác.',
        rewardLabel: '-4 Oán Khí',
        progress: 0,
        target: 2,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'CIV_USE_ITEM_OR_SKILL',
        faction: 'CIVILIANS',
        title: 'Nghi thức trấn an',
        description: 'Dùng 1 vật phẩm trấn yểm hoặc kỹ năng riêng khi Oán Khí từ 2 trở lên.',
        rewardLabel: '-3 Oán Khí',
        progress: 0,
        target: 1,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'CIV_SUGGEST_TWICE',
        faction: 'CIVILIANS',
        title: 'Chất vấn hai hiện trường',
        description: 'Lập giả thuyết đối chất tại 2 căn phòng khác nhau.',
        rewardLabel: '-3 Oán Khí',
        progress: 0,
        target: 2,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'CIV_MEET_RESIDENTS',
        faction: 'CIVILIANS',
        title: 'Đối chứng tận mặt',
        description: 'Đứng chung phòng với ít nhất 2 cư dân khác (cộng dồn qua các lượt).',
        rewardLabel: '-3 Oán Khí & tẩy mực che',
        progress: 0,
        target: 2,
        completed: false,
      },
    ];
    if (!isBot) {
      pool.push({
        id: uid('mis'),
        code: 'CIV_SOLVE_ARTIFACTS',
        faction: 'CIVILIANS',
        title: 'Giải mã 2 tang vật',
        description: 'Rút đúng manh mối từ 2 mẩu báo, lá thư, sổ nợ hoặc biên bản nhặt được.',
        rewardLabel: '-4 Oán Khí & xóa mực che',
        progress: 0,
        target: 2,
        completed: false,
      });
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private pickTraitorMission(): SecretMission {
    const pool: SecretMission[] = [
      {
        id: uid('mis'),
        code: 'TR_HAUNT_FLOORS',
        faction: 'TRAITOR',
        title: 'Gieo bóng qua 3 tầng',
        description: 'Đi qua 3 tầng khác nhau rồi thực hiện ít nhất 1 lần Gieo Oán / Che Chữ / Tráo Gợi Ý.',
        rewardLabel: '+2 Oán Khí & hồi chiêu Che/Tráo',
        progress: 0,
        target: 3,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'TR_SUGGEST_LIES',
        faction: 'TRAITOR',
        title: 'Tung hỏa mù hai nơi',
        description: 'Lập giả thuyết đánh lạc hướng tại 2 căn phòng khác nhau.',
        rewardLabel: '+2 Oán Khí & che mực thêm 1 manh mối',
        progress: 0,
        target: 2,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'TR_SABOTAGE_TRIO',
        faction: 'TRAITOR',
        title: 'Phá hoại liên hoàn',
        description: 'Dùng các mưu phá hoại (Gieo Oán / Che Chữ / Tráo Gợi Ý) tổng cộng 3 lần.',
        rewardLabel: '+3 Oán Khí',
        progress: 0,
        target: 3,
        completed: false,
      },
      {
        id: uid('mis'),
        code: 'TR_ISOLATE_DARK',
        faction: 'TRAITOR',
        title: 'Gọi hồn trong bóng tối',
        description: 'Kết thúc lượt đứng một mình ở Phòng 404, Hành Lang Tối hoặc Phòng Thờ 2 lần.',
        rewardLabel: '+2 Oán Khí & tắt đèn hành lang',
        progress: 0,
        target: 2,
        completed: false,
      },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private completeSecretMission(room: InternalRoom, playerId: string) {
    const mission = room.secretMissionByPlayer[playerId];
    if (!mission || mission.completed) return;
    mission.completed = true;
    mission.progress = mission.target;

    if (!room.privateHintsByPlayer[playerId]) room.privateHintsByPlayer[playerId] = [];

    if (mission.faction === 'CIVILIANS') {
      const dreadDrop = mission.code === 'CIV_FORBIDDEN_ESCAPE' || mission.code === 'CIV_SOLVE_ARTIFACTS' ? 4 : 3;
      room.dread = Math.max(0, room.dread - dreadDrop);
      if (mission.code === 'CIV_VISIT_ROOMS') {
        room.dreadShieldByPlayer[playerId] = (room.dreadShieldByPlayer[playerId] || 0) + 1;
      }
      if (mission.code === 'CIV_SOLVE_ARTIFACTS' || mission.code === 'CIV_MEET_RESIDENTS') {
        for (const art of room.collectedArtifactsByPlayer[playerId] || []) {
          if (art.redacted) {
            art.redacted = false;
            art.redactedNote = undefined;
          }
        }
      }
      room.privateHintsByPlayer[playerId].unshift({
        id: uid('hint'),
        text: `HOÀN THÀNH NHIỆM VỤ MẬT [${mission.title}]! Đã kích hoạt: ${mission.rewardLabel} (Oán Khí còn ${room.dread}/${room.maxDread}).`,
      });
      this.addLog(
        room,
        'teal',
        `Một cư dân vừa hoàn tất Nhiệm Vụ Mật trấn an — Thanh Oán Khí giảm mạnh (-${dreadDrop}, còn ${room.dread}/${room.maxDread})!`
      );
    } else {
      const dreadGain = mission.code === 'TR_SABOTAGE_TRIO' ? 3 : 2;
      if (mission.code === 'TR_HAUNT_FLOORS') {
        for (const cid of room.turnOrder) {
          const p = room.pawns[cid];
          if (p && p.ownerId === playerId) {
            p.redactCooldown = 0;
            p.swapCooldown = 0;
          }
        }
      } else if (mission.code === 'TR_SUGGEST_LIES') {
        for (const bucket of Object.values(room.roomHiddenClues)) {
          const hit = bucket?.find((e) => !e.redacted);
          if (hit) {
            hit.redacted = true;
            break;
          }
        }
      } else if (mission.code === 'TR_ISOLATE_DARK') {
        room.lampStabilizedRound = null;
        room.incenseStabilizedRound = null;
      }
      room.privateHintsByPlayer[playerId].unshift({
        id: uid('hint'),
        text: `HOÀN THÀNH NHIỆM VỤ MẬT [${mission.title}]! Đã kích hoạt: ${mission.rewardLabel}.`,
      });
      this.raiseDread(
        room,
        dreadGain,
        'Một nghi thức ngầm trong khu B3 vừa hoàn tất'
      );
    }
  }

  private trackMissionMeetResidents(
    room: InternalRoom,
    playerId: string,
    activeChar: CharacterId,
    roomId: RoomId
  ) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed) return;

    if (mission.code === 'CIV_MEET_RESIDENTS') {
      for (const cid of room.turnOrder) {
        if (cid === activeChar) continue;
        const other = room.pawns[cid];
        if (other && !other.eliminated && other.ownerId !== playerId && other.roomId === roomId) {
          meta.metChars.add(cid);
        }
      }
      mission.progress = Math.min(mission.target, meta.metChars.size);
      if (mission.progress >= mission.target) {
        this.completeSecretMission(room, playerId);
      }
    }
  }

  private trackMissionOnMove(
    room: InternalRoom,
    playerId: string,
    activeChar: CharacterId,
    roomId: RoomId
  ) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed) return;

    if (!meta.startRooms.has(roomId)) {
      meta.visitedRooms.add(roomId);
    }
    meta.visitedFloors.add(ROOM_BY_ID[roomId].floor);

    if (mission.code === 'CIV_VISIT_ROOMS') {
      mission.progress = Math.min(mission.target, meta.visitedRooms.size);
      if (mission.progress >= mission.target) {
        this.completeSecretMission(room, playerId);
      }
    } else if (mission.code === 'CIV_FORBIDDEN_ESCAPE') {
      const isForbidden = roomId === 'phong_404' || roomId === 'phong_tho';
      if (isForbidden && !meta.enteredForbidden) {
        meta.enteredForbidden = true;
        mission.progress = 1;
      } else if (!isForbidden && meta.enteredForbidden) {
        mission.progress = 2;
        this.completeSecretMission(room, playerId);
      }
    } else if (mission.code === 'TR_HAUNT_FLOORS') {
      const floors = Math.min(3, meta.visitedFloors.size);
      mission.progress = meta.sabotagedOrRedacted ? floors : Math.min(2, floors);
      if (floors >= 3 && meta.sabotagedOrRedacted) {
        this.completeSecretMission(room, playerId);
      }
    }

    this.trackMissionMeetResidents(room, playerId, activeChar, roomId);
  }

  private trackMissionOnSuggestion(room: InternalRoom, playerId: string, roomId: RoomId) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed) return;

    if (mission.code === 'CIV_SUGGEST_TWICE' || mission.code === 'TR_SUGGEST_LIES') {
      meta.suggestedRooms.add(roomId);
      mission.progress = Math.min(mission.target, meta.suggestedRooms.size);
      if (mission.progress >= mission.target) {
        this.completeSecretMission(room, playerId);
      }
    }
  }

  private trackMissionOnSolveArtifact(room: InternalRoom, playerId: string) {
    const mission = room.secretMissionByPlayer[playerId];
    if (!mission || mission.completed || mission.code !== 'CIV_SOLVE_ARTIFACTS') return;
    mission.progress = Math.min(mission.target, mission.progress + 1);
    if (mission.progress >= mission.target) {
      this.completeSecretMission(room, playerId);
    }
  }

  private trackMissionOnItemOrSkill(room: InternalRoom, playerId: string) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed || mission.code !== 'CIV_USE_ITEM_OR_SKILL') return;
    if (room.dread >= 2) {
      meta.usedItemOrSkill = true;
      mission.progress = 1;
      this.completeSecretMission(room, playerId);
    }
  }

  private trackMissionOnTraitorAction(room: InternalRoom, playerId: string) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed) return;
    meta.usedSabotageCount += 1;
    meta.sabotagedOrRedacted = true;

    if (mission.code === 'TR_SABOTAGE_TRIO') {
      mission.progress = Math.min(mission.target, meta.usedSabotageCount);
      if (mission.progress >= mission.target) {
        this.completeSecretMission(room, playerId);
      }
    } else if (mission.code === 'TR_HAUNT_FLOORS') {
      const floors = Math.min(3, meta.visitedFloors.size);
      mission.progress = floors;
      if (floors >= 3) {
        this.completeSecretMission(room, playerId);
      }
    }
  }

  private trackMissionOnTraitorDarkSolo(room: InternalRoom, playerId: string) {
    const meta = room.missionMetaByPlayer[playerId];
    const mission = room.secretMissionByPlayer[playerId];
    if (!meta || !mission || mission.completed || mission.code !== 'TR_ISOLATE_DARK') return;
    meta.darkSoloTurns += 1;
    mission.progress = Math.min(mission.target, meta.darkSoloTurns);
    if (mission.progress >= mission.target) {
      this.completeSecretMission(room, playerId);
    }
  }

  private emit(room: InternalRoom) {
    room.lastActivityAt = Date.now();
    this.onStateChange(room.roomCode);
  }
}
