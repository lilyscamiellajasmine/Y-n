export type GameMode = '4-6P' | '2P_TRAITOR' | '2P_COOP';

export type GamePhase = 'LOBBY' | 'PLAYING' | 'GAME_OVER';

export type TurnStage = 'MOVE' | 'ACTION' | 'DISPROVE' | 'DONE';

export type CardCategory = 'SUSPECT' | 'WEAPON' | 'ROOM';

export type CharacterId =
  | 'bao_ve'
  | 'tap_hoa'
  | 'ky_su'
  | 'sinh_vien_y'
  | 'ong_bay'
  | 'chu_sau'
  | 'co_giao'
  | 'ba_dong'
  | 'hoa_si'
  | 'nha_bao'
  | 'bac_si'
  | 'tho_may';

export type AbilityKind = 'LOCK' | 'FIX_LAMP' | 'PEEK' | 'INSPECT_ROOM';

export type RoomId =
  | 'phong_404'
  | 'hanh_lang'
  | 'cau_thang'
  | 'kho_cu'
  | 'san_thuong'
  | 'sanh_bao_ve';

export interface ClueCard {
  id: string;
  name: string;
  category: CardCategory;
  detail: string;
}

export interface CharacterDef {
  id: CharacterId;
  cardId: string;
  name: string;
  fullName: string;
  roleTitle: string;
  initials: string;
  color: string;
  portraitUrl?: string;
  portraitPos?: string;
  startRoom: RoomId;
  abilityKind: AbilityKind;
  abilityName: string;
  abilityShort: string;
  abilityDesc: string;
}

export interface RoomDef {
  id: RoomId;
  cardId: string;
  name: string;
  code: string;
  floorLabel: string;
  hazard: string;
  gridCol: 0 | 1 | 2;
  gridRow: 0 | 1;
  adjacent: RoomId[];
  shortcut?: RoomId;
}

export interface ActiveRule {
  id: string;
  title: string;
  description: string;
  minDread: number;
}

export interface PlayerInfo {
  id: string;
  name: string;
  isHost: boolean;
  isBot: boolean;
  connected: boolean;
  draftedChars: CharacterId[];
}

export interface PawnState {
  charId: CharacterId;
  ownerId: string;
  ownerName: string;
  isBot: boolean;
  roomId: RoomId;
  prevRoomId: RoomId | null;
  turnsInSameRoom: number;
  eliminated: boolean;
  abilityUsed: boolean;
  sabotageCooldown: number;
  fakeDisproveUsed: boolean;
  handCount: number;
  hand?: ClueCard[];
}

export interface SuggestionState {
  askerCharId: CharacterId;
  askerOwnerId: string;
  suspectCardId: string;
  weaponCardId: string;
  roomCardId: string;
  pendingResponderCharId: CharacterId | null;
  responderOrder: CharacterId[];
  checkedResponders: CharacterId[];
  matchingCardIdsForMe?: string[];
  disprovedByCharId: CharacterId | null;
  revealedCard?: ClueCard | null;
  nobodyDisproved: boolean;
}

export interface LogEntry {
  id: string;
  round: number;
  tone: 'normal' | 'danger' | 'teal' | 'gold';
  text: string;
  timestamp: number;
}

export interface RevealedSecret {
  suspect: ClueCard;
  weapon: ClueCard;
  room: ClueCard;
}

export interface VictimDossier {
  charId: CharacterId;
  name: string;
  fullName: string;
  roleTitle: string;
  bio: string;
  clueHint: string;
}

export interface MotiveSummary {
  title: string;
  detail: string;
}

export interface GameOverInfo {
  winner: 'CIVILIANS' | 'TRAITOR' | 'DREAD';
  reason: string;
  accuserName?: string;
  accusedGuess?: RevealedSecret;
  solution: RevealedSecret;
  victim: VictimDossier;
  motive: MotiveSummary;
  traitorOwnerId: string | null;
  traitorOwnerName: string | null;
  traitorCharIds: CharacterId[];
}

export interface PublicRoomState {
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
  hauntedRoomId: RoomId;
  turnOrder: CharacterId[];
  activeSuspectCards: ClueCard[];
  victim: VictimDossier | null;
  currentTurnIdx: number;
  turnStage: TurnStage;
  pawns: Partial<Record<CharacterId, PawnState>>;
  activeRules: ActiveRule[];
  suggestion: SuggestionState | null;
  logs: LogEntry[];
  gameOver: GameOverInfo | null;
  viewerPlayerId: string;
  viewerIsTraitor: boolean;
  viewerRoleLabel: string;
  viewerTraitorSolution: RevealedSecret | null;
  viewerTraitorMotive: MotiveSummary | null;
  viewerPrivateHints: { id: string; text: string; cardId?: string }[];
  viewerKnownCardIds: string[];
  viewerRevealedDisprove: {
    fromCharId: CharacterId;
    card: ClueCard;
  } | null;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'bao_ve',
    cardId: 'sus_bao_ve',
    name: 'Bác Bảo Vệ',
    fullName: 'Nguyễn Văn Hùng',
    roleTitle: 'Người gác cổng',
    initials: 'BV',
    color: '#9e8238',
    portraitUrl: '/src/assets/images/char_bac_bao_ve_1797862992506.jpg',
    startRoom: 'sanh_bao_ve',
    abilityKind: 'LOCK',
    abilityName: 'Khóa Chốt',
    abilityShort: 'Niêm phong 1 phòng vòng này',
    abilityDesc: 'Khóa chốt phòng hiện tại trong 1 vòng để vô hiệu hóa quy tắc tăng Oán Khí tại đó.',
  },
  {
    id: 'tap_hoa',
    cardId: 'sus_tap_hoa',
    name: 'Cô Bán Tạp Hóa',
    fullName: 'Bà Tư Hoa',
    roleTitle: 'Tai mắt khu phố',
    initials: 'TH',
    color: '#9e4c3f',
    portraitUrl: '/src/assets/images/char_co_ban_tap_hoa_1797862994639.jpg',
    startRoom: 'kho_cu',
    abilityKind: 'PEEK',
    abilityName: 'Nghe Lén',
    abilityShort: 'Soi ngẫu nhiên 1 lá của người khác',
    abilityDesc: 'Lén xem 1 lá bài bất kỳ chưa từng lộ từ tay một cư dân khác.',
  },
  {
    id: 'ky_su',
    cardId: 'sus_ky_su',
    name: 'Kỹ Sư Trẻ',
    fullName: 'Trần Minh Khoa',
    roleTitle: 'Thợ điện tầng 4',
    initials: 'KS',
    color: '#3f7c8a',
    portraitUrl: '/src/assets/images/char_ky_su_tre_1797862992724.jpg',
    startRoom: 'hanh_lang',
    abilityKind: 'FIX_LAMP',
    abilityName: 'Sửa Đèn',
    abilityShort: 'Giảm 1 Oán Khí & thắp sáng hành lang',
    abilityDesc: 'Khắc phục đèn huỳnh quang 1 vòng, miễn phạt Hành Lang Tối và giảm ngay 1 Oán Khí.',
  },
  {
    id: 'sinh_vien_y',
    cardId: 'sus_sinh_vien_y',
    name: 'Sinh Viên Y',
    fullName: 'Lê Thu Trang',
    roleTitle: 'Thực tập sinh',
    initials: 'SV',
    color: '#4e8a6b',
    portraitUrl: '/src/assets/images/char_sinh_vien_y_1797862994125.jpg',
    startRoom: 'san_thuong',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Khám Nghiệm',
    abilityShort: 'Soi phòng hiện tại có phải hiện trường',
    abilityDesc: 'Kiểm chứng bí mật xem phòng bạn đang đứng có phải Hiện Trường vụ án hay không.',
  },
  {
    id: 'ong_bay',
    cardId: 'sus_ong_bay',
    name: 'Chủ Nhà Cũ',
    fullName: 'Ông Bảy Đạt',
    roleTitle: 'Cựu chủ hộ 404',
    initials: 'CN',
    color: '#6b6049',
    portraitUrl: '/src/assets/images/char_ong_bay_1797864556631.jpg',
    startRoom: 'phong_404',
    abilityKind: 'LOCK',
    abilityName: 'Chìa Phụ',
    abilityShort: 'Khóa kín phòng hiện tại 1 vòng',
    abilityDesc: 'Dùng chìa khóa phụ niêm phong phòng hiện tại, ngăn quy tắc tăng Oán Khí ở đó.',
  },
  {
    id: 'chu_sau',
    cardId: 'sus_chu_sau',
    name: 'Người Giao Thư',
    fullName: 'Chú Sáu Tín',
    roleTitle: 'Bưu tá khu B3',
    initials: 'GT',
    color: '#7a6345',
    portraitUrl: '/src/assets/images/char_chu_sau_1797864558849.jpg',
    startRoom: 'cau_thang',
    abilityKind: 'PEEK',
    abilityName: 'Lục Thư Tín',
    abilityShort: 'Xem lén 1 manh mối của người khác',
    abilityDesc: 'Soi ngẫu nhiên 1 lá bài chưa từng lộ từ tay một cư dân khác.',
  },
  {
    id: 'co_giao',
    cardId: 'sus_co_giao',
    name: 'Cô Giáo Cũ',
    fullName: 'Cô Hạnh',
    roleTitle: 'Giáo viên tiểu học',
    initials: 'CG',
    color: '#6e7c58',
    portraitUrl: '/src/assets/images/char_co_giao_1797864556214.jpg',
    startRoom: 'san_thuong',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Đối Chiếu',
    abilityShort: 'Kiểm tra dấu vết phòng hiện tại',
    abilityDesc: 'Đối chiếu nhật ký để biết phòng hiện tại có phải Hiện Trường vụ án không.',
  },
  {
    id: 'ba_dong',
    cardId: 'sus_ba_dong',
    name: 'Bà Xem Bói',
    fullName: 'Bà Thanh',
    roleTitle: 'Thầy bói tầng mái',
    initials: 'XB',
    color: '#6b4766',
    portraitUrl: '/src/assets/images/char_ba_dong_1797864558617.jpg',
    portraitPos: '50% 18%',
    startRoom: 'san_thuong',
    abilityKind: 'FIX_LAMP',
    abilityName: 'Trấn An',
    abilityShort: 'Giảm 1 Oán Khí & dịu hành lang',
    abilityDesc: 'Thắp nhang trấn an khu tập thể, giảm 1 Oán Khí và xoa dịu Hành Lang Tối 1 vòng.',
  },
  {
    id: 'hoa_si',
    cardId: 'sus_hoa_si',
    name: 'Họa Sĩ Lầu 4',
    fullName: 'Anh Khải',
    roleTitle: 'Họa sĩ sơn dầu',
    initials: 'HS',
    color: '#4c5f78',
    portraitUrl: '/src/assets/images/char_hoa_si_1797864558583.jpg',
    startRoom: 'phong_404',
    abilityKind: 'FIX_LAMP',
    abilityName: 'Đèn Dầu',
    abilityShort: 'Thắp sáng tạm & giảm 1 Oán Khí',
    abilityDesc: 'Mang đèn dầu ra soi hành lang 1 vòng và giảm ngay 1 điểm Oán Khí.',
  },
  {
    id: 'nha_bao',
    cardId: 'sus_nha_bao',
    name: 'Nhà Báo Trẻ',
    fullName: 'Chị Vy',
    roleTitle: 'Phóng viên điều tra',
    initials: 'NB',
    color: '#8c4b32',
    portraitUrl: '/src/assets/images/char_nha_bao_1797864558833.jpg',
    startRoom: 'cau_thang',
    abilityKind: 'PEEK',
    abilityName: 'Phỏng Vấn',
    abilityShort: 'Khai thác 1 lá chưa lộ của người khác',
    abilityDesc: 'Khai thác thông tin để xem bí mật 1 lá bài từ tay một cư dân khác.',
  },
  {
    id: 'bac_si',
    cardId: 'sus_bac_si',
    name: 'Bác Sĩ Về Hưu',
    fullName: 'Bác sĩ Tùng',
    roleTitle: 'Cựu trưởng khoa',
    initials: 'BS',
    color: '#4f6870',
    startRoom: 'kho_cu',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Pháp Y',
    abilityShort: 'Xác minh phòng hiện tại',
    abilityDesc: 'Khám kỹ hiện trường để biết phòng hiện tại có phải nơi gây án hay không.',
  },
  {
    id: 'tho_may',
    cardId: 'sus_tho_may',
    name: 'Thợ May Tầng 2',
    fullName: 'Cô Oanh',
    roleTitle: 'Chủ tiệm may nhỏ',
    initials: 'TM',
    color: '#7d4a5c',
    startRoom: 'sanh_bao_ve',
    abilityKind: 'LOCK',
    abilityName: 'Chặn Cửa',
    abilityShort: 'Đóng kín phòng hiện tại 1 vòng',
    abilityDesc: 'Chốt cửa phòng hiện tại trong 1 vòng để tránh phạm quy Oán Khí.',
  },
];

export const CHAR_BY_ID: Record<CharacterId, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
) as Record<CharacterId, CharacterDef>;

export const SUSPECT_CARDS: ClueCard[] = CHARACTERS.map((ch) => ({
  id: ch.cardId,
  name: ch.name,
  category: 'SUSPECT' as const,
  detail: `${ch.fullName} · ${ch.roleTitle}`,
}));

export const WEAPON_CARDS: ClueCard[] = [
  { id: 'wea_bep_dau', name: 'Bếp Dầu Cũ', category: 'WEAPON', detail: 'Vết cháy sém quanh vành sắt' },
  { id: 'wea_day_cap', name: 'Dây Cáp Điện', category: 'WEAPON', detail: 'Đoạn dây đồng bị tuốt vỏ thô' },
  { id: 'wea_bua_dinh', name: 'Búa Đinh Gỉ', category: 'WEAPON', detail: 'Cán gỗ thấm vết sơn đỏ' },
  { id: 'wea_thuoc_chuot', name: 'Lọ Thuốc Chuột', category: 'WEAPON', detail: 'Mùi hăng nhẹ, mất nắp cao su' },
  { id: 'wea_ong_nuoc', name: 'Ống Nước Sắt', category: 'WEAPON', detail: 'Đoạn ống kẽm nặng gần hai cân' },
  { id: 'wea_guong_vo', name: 'Mảnh Gương Vỡ', category: 'WEAPON', detail: 'Cắt ra từ tủ phấn hành lang' },
];

export const ROOMS: RoomDef[] = [
  {
    id: 'phong_404',
    cardId: 'room_404',
    name: 'Phòng 404',
    code: 'P.404',
    floorLabel: 'Tầng 4',
    hazard: 'Ở lại một mình khi hết lượt: +1 Oán Khí.',
    gridCol: 0,
    gridRow: 0,
    adjacent: ['hanh_lang', 'kho_cu'],
    shortcut: 'sanh_bao_ve',
  },
  {
    id: 'hanh_lang',
    cardId: 'room_hanh_lang',
    name: 'Hành Lang Tối',
    code: 'HL-T4',
    floorLabel: 'Tầng 4',
    hazard: 'Đèn hỏng: hết lượt ở đây +1 Oán Khí nếu chưa Sửa Đèn.',
    gridCol: 1,
    gridRow: 0,
    adjacent: ['phong_404', 'cau_thang', 'san_thuong'],
  },
  {
    id: 'cau_thang',
    cardId: 'room_cau_thang',
    name: 'Cầu Thang Bộ',
    code: 'CT-BỘ',
    floorLabel: 'Giữa tầng',
    hazard: 'Lối lên xuống chính giữa các tầng.',
    gridCol: 2,
    gridRow: 0,
    adjacent: ['hanh_lang', 'sanh_bao_ve'],
  },
  {
    id: 'kho_cu',
    cardId: 'room_kho_cu',
    name: 'Nhà Kho Cũ',
    code: 'KHO-H',
    floorLabel: 'Tầng hầm',
    hazard: 'Nơi cất đồ cũ, thông thẳng lên Phòng 404.',
    gridCol: 0,
    gridRow: 1,
    adjacent: ['phong_404', 'san_thuong'],
  },
  {
    id: 'san_thuong',
    cardId: 'room_san_thuong',
    name: 'Sân Thượng',
    code: 'S.THG',
    floorLabel: 'Tầng mái',
    hazard: 'Gió lùa từ bể nước cũ, thông ra 3 hướng.',
    gridCol: 1,
    gridRow: 1,
    adjacent: ['hanh_lang', 'kho_cu', 'sanh_bao_ve'],
  },
  {
    id: 'sanh_bao_ve',
    cardId: 'room_sanh',
    name: 'Sảnh Bảo Vệ',
    code: 'S.T1',
    floorLabel: 'Tầng 1',
    hazard: 'Cổng chính khóa xích, có ống kỹ thuật nối Phòng 404.',
    gridCol: 2,
    gridRow: 1,
    adjacent: ['cau_thang', 'san_thuong'],
    shortcut: 'phong_404',
  },
];

export const ROOM_CARDS: ClueCard[] = ROOMS.map((r) => ({
  id: r.cardId,
  name: r.name,
  category: 'ROOM' as const,
  detail: `${r.floorLabel} · Khu tập thể B3`,
}));

export const ALL_CLUE_CARDS: ClueCard[] = [
  ...SUSPECT_CARDS,
  ...WEAPON_CARDS,
  ...ROOM_CARDS,
];

export const CARD_BY_ID: Record<string, ClueCard> = Object.fromEntries(
  ALL_CLUE_CARDS.map((c) => [c.id, c])
);

export const ROOM_BY_ID: Record<RoomId, RoomDef> = Object.fromEntries(
  ROOMS.map((r) => [r.id, r])
) as Record<RoomId, RoomDef>;

export const APARTMENT_RULES: ActiveRule[] = [
  {
    id: 'rule_404_alone',
    title: 'Không ở một mình trong Phòng 404',
    description: 'Kết thúc lượt khi đứng lẻ tại Phòng 404 làm tăng +1 Oán Khí.',
    minDread: 0,
  },
  {
    id: 'rule_dark_hall',
    title: 'Giới nghiêm Hành Lang Tối',
    description: 'Đứng tại Hành Lang Tối khi đèn chưa sửa làm tăng +1 Oán Khí.',
    minDread: 0,
  },
  {
    id: 'rule_linger',
    title: 'Không nấn ná phòng cũ',
    description: 'Từ Oán Khí 5 trở lên, đứng cùng một phòng 2 lượt liên tiếp tăng +1 Oán Khí.',
    minDread: 5,
  },
];

export const MODE_DESCRIPTIONS: Record<
  GameMode,
  { label: string; desc: string; minPlayers: number; maxPlayers: number }
> = {
  '4-6P': {
    label: '4–6 Người (1 NV/Người · 1 Vong Nhập)',
    desc: 'Chọn từ 4 đến 6 cư dân từ danh sách 12 người. 1 nhân vật không được chọn sẽ ngẫu nhiên trở thành Nạn Nhân; hung thủ là 1 trong các nhân vật đang chơi với động cơ gắn trực tiếp tới nạn nhân.',
    minPlayers: 4,
    maxPlayers: 6,
  },
  '2P_TRAITOR': {
    label: '2 Người Đối Kháng (2–3 NV/Người · 1 Vong Nhập)',
    desc: 'Mỗi người điều khiển 2 hoặc 3 nhân vật (tổng 4 hoặc 6 nhân vật). Một người bí mật nắm vai Vong Nhập và biết trước hung thủ, động cơ, hung khí, hiện trường.',
    minPlayers: 2,
    maxPlayers: 2,
  },
  '2P_COOP': {
    label: '2 Người Hợp Tác (2–3 NV/Người · Sinh Tồn)',
    desc: 'Không có kẻ phản bội. Hai người phối hợp điều khiển 4 hoặc 6 nhân vật để tìm ra hung thủ thật sự và động cơ vụ án trước khi Oán Khí chạm 10.',
    minPlayers: 2,
    maxPlayers: 2,
  },
};

export function getValidMoves(roomId: RoomId): RoomId[] {
  const room = ROOM_BY_ID[roomId];
  const moves = [...room.adjacent];
  if (room.shortcut && !moves.includes(room.shortcut)) {
    moves.push(room.shortcut);
  }
  return moves;
}

export type ClientMessage =
  | { type: 'create_room'; playerName: string }
  | { type: 'join_room'; roomCode: string; playerName: string; playerId?: string }
  | { type: 'set_mode'; mode: GameMode }
  | { type: 'set_char_count'; count: 4 | 5 | 6 }
  | { type: 'add_bots' }
  | { type: 'remove_bots' }
  | { type: 'draft_char'; charId: CharacterId }
  | { type: 'start_game' }
  | { type: 'move_pawn'; roomId: RoomId }
  | { type: 'stay_put' }
  | { type: 'make_suggestion'; suspectCardId: string; weaponCardId: string }
  | { type: 'respond_disprove'; cardId: string | null; fakeNoCard?: boolean }
  | { type: 'ack_disprove' }
  | { type: 'use_ability' }
  | { type: 'traitor_sabotage' }
  | { type: 'make_accusation'; suspectCardId: string; weaponCardId: string; roomCardId: string }
  | { type: 'restart_lobby' }
  | { type: 'leave_room' }
  | { type: 'ping' };

export type ServerMessage =
  | { type: 'state'; state: PublicRoomState }
  | { type: 'error'; message: string }
  | { type: 'kicked'; message: string }
  | { type: 'pong' };
