export type GameMode = '4-6P' | '2P_TRAITOR' | '2P_COOP';

export type GamePhase = 'LOBBY' | 'PLAYING' | 'GAME_OVER';

export type TurnStage = 'MOVE' | 'ACTION' | 'DISPROVE' | 'DONE';

export type BotSpeed = 'PAUSED' | 'NORMAL' | 'FAST';

export type CardCategory = 'SUSPECT' | 'WEAPON' | 'ROOM';

export type FloorNumber = 1 | 2 | 3 | 4;

export type SecretRole =
  | 'CU_DAN'
  | 'VONG_NHAP'
  | 'YEU_VIA'
  | 'BA_DONG'
  | 'THAM_TU'
  | 'PHAP_SU';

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
  | 'tho_may'
  | 'thay_cung'
  | 'ke_toan'
  | 'tho_ong_nuoc'
  | 'ca_si';

export type AbilityKind = 'LOCK' | 'FIX_LAMP' | 'PEEK' | 'INSPECT_ROOM';

export type RoomId =
  | 'sanh_bao_ve'
  | 'tiem_tap_hoa'
  | 'kho_cu'
  | 'cau_thang_1'
  | 'can_ho_201'
  | 'can_ho_202'
  | 'phong_kham'
  | 'cau_thang_2'
  | 'phong_404'
  | 'xuong_ve'
  | 'hanh_lang'
  | 'san_thuong'
  | 'gac_mai'
  | 'be_nuoc'
  | 'phong_tho'
  | 'ban_cong_sau';

export type ItemId =
  | 'bua_binh_an'
  | 'nhang_tram'
  | 'chuong_dong'
  | 'nuoc_muoi'
  | 'den_dau_du_phong'
  | 'chuoi_hat';

export interface ItemDef {
  id: ItemId;
  name: string;
  shortEffect: string;
  desc: string;
  dreadDelta: number;
  iconKey: 'talisman' | 'incense' | 'bell' | 'salt' | 'lamp' | 'beads';
}

export interface ItemInstance {
  uid: string;
  itemId: ItemId;
  name: string;
  shortEffect: string;
  foundRoomName: string;
}

export const ITEM_DEFS: Record<ItemId, ItemDef> = {
  bua_binh_an: {
    id: 'bua_binh_an',
    name: 'Bùa Bình An',
    shortEffect: '-2 Oán Khí',
    desc: 'Lá bùa giấy vàng còn thơm mùi mực chu sa. Dùng để giảm ngay 2 điểm Oán Khí.',
    dreadDelta: -2,
    iconKey: 'talisman',
  },
  nhang_tram: {
    id: 'nhang_tram',
    name: 'Nhang Trầm',
    shortEffect: '-1 Oán Khí & dịu phòng cấm',
    desc: 'Giảm 1 Oán Khí và tạm xoa dịu Hành Lang Tối cùng Phòng Thờ trong 1 vòng.',
    dreadDelta: -1,
    iconKey: 'incense',
  },
  chuong_dong: {
    id: 'chuong_dong',
    name: 'Chuông Đồng Nhỏ',
    shortEffect: 'Chặn +Oán Khí kế tiếp',
    desc: 'Giữ tiếng chuông vang thanh — chặn đứng hoàn toàn 1 lần tăng Oán Khí sắp xảy ra.',
    dreadDelta: 0,
    iconKey: 'bell',
  },
  nuoc_muoi: {
    id: 'nuoc_muoi',
    name: 'Nước Muối Thanh Tẩy',
    shortEffect: 'Tẩy mực che & -1 Oán Khí',
    desc: 'Giảm 1 Oán Khí và tẩy sạch vết mực đen che khuất trên các mẫu tin bị Vong Nhập phá hoại.',
    dreadDelta: -1,
    iconKey: 'salt',
  },
  den_dau_du_phong: {
    id: 'den_dau_du_phong',
    name: 'Đèn Dầu Dự Phòng',
    shortEffect: 'Thắp sáng 2 vòng & -1 Oán Khí',
    desc: 'Thắp sáng Hành Lang Tối suốt 2 vòng liên tiếp và giảm 1 điểm Oán Khí.',
    dreadDelta: -1,
    iconKey: 'lamp',
  },
  chuoi_hat: {
    id: 'chuoi_hat',
    name: 'Chuỗi Hạt Gỗ',
    shortEffect: '-2 Oán Khí & hộ thân 2 vòng',
    desc: 'Giảm 2 Oán Khí và giúp người mang miễn bị Vong Nhập lây nhiễm (Yếu Vía) trong 2 vòng.',
    dreadDelta: -2,
    iconKey: 'beads',
  },
};

export const SECRET_ROLE_META: Record<
  SecretRole,
  { label: string; faction: 'CIVILIANS' | 'TRAITOR'; short: string; desc: string }
> = {
  CU_DAN: {
    label: 'Cư Dân (Điều Tra Viên)',
    faction: 'CIVILIANS',
    short: 'Tìm đúng hung thủ, hung khí, hiện trường',
    desc: 'Phối hợp lần manh mối cả 4 tầng, giải đố tang vật và vạch trần sự thật trước khi Oán Khí chạm ngưỡng tối đa.',
  },
  VONG_NHAP: {
    label: 'Vong Nhập (Kẻ Phá Hoại)',
    faction: 'TRAITOR',
    short: 'Biết đáp án · Gieo Oán · Che chữ · Tráo gợi ý',
    desc: 'Biết rõ hung thủ, hung khí, động cơ và hiện trường. Dùng Gieo Oán, Che Chữ Mẫu Tin và Tráo Thẻ Gợi Ý để đánh lạc hướng cả khu.',
  },
  YEU_VIA: {
    label: 'Yếu Vía (Dễ Bị Lây)',
    faction: 'CIVILIANS',
    short: 'Chung phòng với Vong Nhập sẽ hóa đồng minh',
    desc: 'Bắt đầu ở phe Cư Dân. Nếu dừng lại cùng phòng với Vong Nhập khi chưa có Chuỗi Hạt Gỗ hộ thân, bạn sẽ bị nhập theo và chuyển sang phe Vong Nhập!',
  },
  BA_DONG: {
    label: 'Bà Đồng (Cảm Ứng)',
    faction: 'CIVILIANS',
    short: 'Cùng tầng với Vong Nhập nhận điềm báo',
    desc: 'Mỗi khi ở cùng tầng với người đang bị Vong Nhập, bạn sẽ nhận điềm báo riêng ngay trên bản đồ và trong sổ tay.',
  },
  THAM_TU: {
    label: 'Thám Tử Pháp Y',
    faction: 'CIVILIANS',
    short: 'Bắt đầu với manh mối tầng & soi mực che',
    desc: 'Giữ lợi thế điều tra ngay đầu ván (manh mối tầng hiện trường) và tự động đọc xuyên qua vết mực Vong Nhập che trên tang vật.',
  },
  PHAP_SU: {
    label: 'Pháp Sư Trừ Tà (Thanh Tẩy)',
    faction: 'CIVILIANS',
    short: '1 lần/ván: -2 Oán Khí, xóa mực che & bật khiên',
    desc: 'Vai trò đặc biệt của ván 8 người. Trong lượt của mình, có thể niệm Thanh Tẩy 1 lần để giảm 2 Oán Khí, tẩy sạch vết mực đen trên mẫu tin của bản thân và tạo khiên chặn 1 lần tăng Oán Khí kế tiếp.',
  },
};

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
  apartment: string;
  household: string;
  relationSummary: string;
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
  floor: FloorNumber;
  floorLabel: string;
  residentsNote?: string;
  hazard: string;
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
  redactCooldown: number;
  swapCooldown: number;
  fakeDisproveUsed: boolean;
  wardUntilRound: number;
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
  accomplice?: ClueCard | null;
  weapon: ClueCard;
  room: ClueCard;
}

export interface VictimDossier {
  charId: CharacterId;
  name: string;
  fullName: string;
  roleTitle: string;
  apartment: string;
  household: string;
  bio: string;
  clueHint: string;
  moralLabel?: string;
  darkSide?: string;
  tragicSide?: string;
}

export interface SecretMission {
  id: string;
  code:
    | 'CIV_VISIT_ROOMS'
    | 'CIV_SOLVE_ARTIFACTS'
    | 'CIV_USE_ITEM_OR_SKILL'
    | 'CIV_FORBIDDEN_ESCAPE'
    | 'CIV_SUGGEST_TWICE'
    | 'CIV_MEET_RESIDENTS'
    | 'TR_HAUNT_FLOORS'
    | 'TR_SUGGEST_LIES'
    | 'TR_SABOTAGE_TRIO'
    | 'TR_ISOLATE_DARK';
  faction: 'CIVILIANS' | 'TRAITOR';
  title: string;
  description: string;
  rewardLabel: string;
  progress: number;
  target: number;
  completed: boolean;
}

export interface MotiveSummary {
  title: string;
  detail: string;
}

export type EvidenceFormat =
  | 'NEWSPAPER'
  | 'LEDGER'
  | 'LETTER'
  | 'MEDICAL'
  | 'POLICE_NOTE'
  | 'RECEIPT';

export interface EvidencePuzzleOption {
  id: string;
  label: string;
}

export interface EvidencePuzzle {
  question: string;
  options: EvidencePuzzleOption[];
  correctOptionId: string;
  wrongHint: string;
  rewardNote: string;
  revealCardId?: string;
}

export interface EvidenceArtifact {
  id: string;
  roomId: RoomId;
  roomName: string;
  isSpawn: boolean;
  kind: 'ELIMINATION' | 'INSIGHT';
  format: EvidenceFormat;
  masthead: string;
  dateStamp: string;
  stampText: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  marginNote?: string;
  signature?: string;
  puzzle: EvidencePuzzle;
  solved: boolean;
  redacted?: boolean;
  redactedNote?: string;
  blurredClue?: string;
  blurredSubtitle?: string;
  swappedFromRoomName?: string;
}

export interface RoomClueDiscovery {
  id: string;
  artifact: EvidenceArtifact;
}

export interface RoleRevealEntry {
  playerId: string;
  playerName: string;
  role: SecretRole;
  turnedTraitor: boolean;
  charIds: CharacterId[];
}

export interface MediumAlert {
  active: boolean;
  floor: FloorNumber;
  countOnFloor: number;
  pulseId: string | null;
  text: string;
}

export interface MeetingChatMessage {
  id: string;
  senderPlayerId: string;
  senderName: string;
  senderCharName: string;
  text: string;
  timestamp: number;
}

export interface MeetingState {
  id: string;
  callerPlayerId: string;
  callerName: string;
  callerCharName: string;
  startedAt: number;
  endsAt: number;
  chatMessages: MeetingChatMessage[];
  votes: Partial<Record<CharacterId, CharacterId | 'SKIP'>>;
  votedPlayerIds: string[];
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
  roleReveals: RoleRevealEntry[];
}

export interface PublicRoomState {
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
  hauntedRoomId: RoomId;
  turnOrder: CharacterId[];
  activeSuspectCards: ClueCard[];
  victim: VictimDossier | null;
  currentTurnIdx: number;
  turnStage: TurnStage;
  pawns: Partial<Record<CharacterId, PawnState>>;
  activeRules: ActiveRule[];
  suggestion: SuggestionState | null;
  meeting: MeetingState | null;
  meetingUsed: boolean;
  logs: LogEntry[];
  gameOver: GameOverInfo | null;
  viewerPlayerId: string;
  viewerIsTraitor: boolean;
  viewerSecretRole: SecretRole;
  viewerTurnedTraitor: boolean;
  viewerRoleLabel: string;
  viewerTraitorSolution: RevealedSecret | null;
  viewerTraitorMotive: MotiveSummary | null;
  viewerPrivateHints: { id: string; text: string; cardId?: string }[];
  viewerKnownCardIds: string[];
  viewerRevealedDisprove: {
    fromCharId: CharacterId;
    card: ClueCard;
  } | null;
  viewerRoomDiscovery: RoomClueDiscovery | null;
  viewerArtifacts: EvidenceArtifact[];
  viewerItems: ItemInstance[];
  roomItemGlints: RoomId[];
  dreadShieldActive: boolean;
  redactedActiveCount: number;
  traitorCount: number;
  hasAccomplice: boolean;
  viewerTraitorAllies: {
    playerId: string;
    playerName: string;
    charNames: string;
    status: 'VONG_NHAP' | 'YEU_VIA_TURNED';
  }[];
  viewerMediumAlert: MediumAlert | null;
  viewerPurifyUsed: boolean;
  viewerSecretMission: SecretMission | null;
  botSpeed: BotSpeed;
  awaitingSoloIntro: boolean;
}

export const FLOOR_META: Record<FloorNumber, { label: string; subtitle: string; mapUrl: string }> = {
  1: {
    label: 'Tầng 1 · Trệt',
    subtitle: 'Sảnh Bảo Vệ · Quầy Tạp Hóa · Nhà Kho Hầm · Cầu Thang T1',
    mapUrl: '/src/assets/images/battlemap_tang_1_1797865943294.jpg',
  },
  2: {
    label: 'Tầng 2 · Dân Cư',
    subtitle: 'Căn 201 · Căn 202 · Phòng Y Tế Cũ · Cầu Thang T2',
    mapUrl: '/src/assets/images/battlemap_tang_2_1797865941454.jpg',
  },
  3: {
    label: 'Tầng 3 · Khu Cấm',
    subtitle: 'Phòng 404 · Xưởng Vẽ 302 · Hành Lang Tối · Sân Thượng',
    mapUrl: '/src/assets/images/battlemap_tang_3_1797865945546.jpg',
  },
  4: {
    label: 'Tầng 4 · Áp Mái',
    subtitle: 'Gác Mái Cổ · Buồng Bể Nước · Phòng Thờ · Ban Công Sau',
    mapUrl: '/src/assets/images/battlemap_tang_4_1797872742067.jpg',
  },
};

export const CHARACTERS: CharacterDef[] = [
  // Gia đình Căn 201
  {
    id: 'bao_ve',
    cardId: 'sus_bao_ve',
    name: 'Bác Bảo Vệ',
    fullName: 'Nguyễn Văn Hùng',
    roleTitle: 'Người gác cổng',
    apartment: 'Căn 201 · Tầng 2',
    household: 'Gia đình 201',
    relationSummary: 'Chồng Cô Oanh (Thợ May) · từng làm ăn với Ông Bảy',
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
    id: 'tho_may',
    cardId: 'sus_tho_may',
    name: 'Thợ May Tầng 2',
    fullName: 'Cô Oanh',
    roleTitle: 'Chủ tiệm may nhỏ',
    apartment: 'Căn 201 · Tầng 2',
    household: 'Gia đình 201',
    relationSummary: 'Vợ Bác Bảo Vệ · mâu thuẫn tiền bạc với Bà Tư Hoa',
    initials: 'TM',
    color: '#7d4a5c',
    portraitUrl: '/src/assets/images/char_tho_may_1797867372860.jpg',
    portraitPos: '46% 22%',
    startRoom: 'can_ho_201',
    abilityKind: 'LOCK',
    abilityName: 'Chặn Cửa',
    abilityShort: 'Đóng kín phòng hiện tại 1 vòng',
    abilityDesc: 'Chốt cửa phòng hiện tại trong 1 vòng để tránh phạm quy Oán Khí.',
  },

  // Gia đình Căn 202
  {
    id: 'co_giao',
    cardId: 'sus_co_giao',
    name: 'Cô Giáo Cũ',
    fullName: 'Cô Hạnh',
    roleTitle: 'Giáo viên tiểu học',
    apartment: 'Căn 202 · Tầng 2',
    household: 'Gia đình 202',
    relationSummary: 'Vợ cũ Chú Sáu · chị họ Chị Vy (Nhà Báo) · hận Ông Bảy',
    initials: 'CG',
    color: '#6e7c58',
    portraitUrl: '/src/assets/images/char_co_giao_1797864556214.jpg',
    startRoom: 'can_ho_202',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Đối Chiếu',
    abilityShort: 'Kiểm tra dấu vết phòng hiện tại',
    abilityDesc: 'Đối chiếu nhật ký để biết phòng hiện tại có phải Hiện Trường vụ án không.',
  },
  {
    id: 'chu_sau',
    cardId: 'sus_chu_sau',
    name: 'Người Giao Thư',
    fullName: 'Chú Sáu Tín',
    roleTitle: 'Bưu tá khu B3',
    apartment: 'Căn 202 · Tầng 2',
    household: 'Gia đình 202',
    relationSummary: 'Chồng cũ Cô Hạnh · nợ nần & từng giữ thư mật của cả khu',
    initials: 'GT',
    color: '#7a6345',
    portraitUrl: '/src/assets/images/char_chu_sau_1797864558849.jpg',
    startRoom: 'can_ho_202',
    abilityKind: 'PEEK',
    abilityName: 'Lục Thư Tín',
    abilityShort: 'Xem lén 1 manh mối của người khác',
    abilityDesc: 'Soi ngẫu nhiên 1 lá bài chưa từng lộ từ tay một cư dân khác.',
  },

  // Nhóm Phòng Y Tế Cũ
  {
    id: 'bac_si',
    cardId: 'sus_bac_si',
    name: 'Bác Sĩ Về Hưu',
    fullName: 'Bác sĩ Tùng',
    roleTitle: 'Cựu trưởng khoa',
    apartment: 'Phòng Y Tế · Tầng 2',
    household: 'Nhà Y Tế',
    relationSummary: 'Cậu ruột & thầy của Sinh Viên Y · giữ bệnh án cả khu B3',
    initials: 'BS',
    color: '#4f6870',
    portraitUrl: '/src/assets/images/char_bac_si_1797867369773.jpg',
    portraitPos: '50% 24%',
    startRoom: 'phong_kham',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Pháp Y',
    abilityShort: 'Xác minh phòng hiện tại',
    abilityDesc: 'Khám kỹ hiện trường để biết phòng hiện tại có phải nơi gây án hay không.',
  },
  {
    id: 'sinh_vien_y',
    cardId: 'sus_sinh_vien_y',
    name: 'Sinh Viên Y',
    fullName: 'Lê Thu Trang',
    roleTitle: 'Thực tập sinh',
    apartment: 'Phòng Y Tế · Tầng 2',
    household: 'Nhà Y Tế',
    relationSummary: 'Cháu gái Bác sĩ Tùng · trực ca đêm phòng thuốc',
    initials: 'SV',
    color: '#4e8a6b',
    portraitUrl: '/src/assets/images/char_sinh_vien_y_1797862994125.jpg',
    startRoom: 'phong_kham',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Khám Nghiệm',
    abilityShort: 'Soi phòng hiện tại có phải hiện trường',
    abilityDesc: 'Kiểm chứng bí mật xem phòng bạn đang đứng có phải Hiện Trường vụ án hay không.',
  },

  // Nhóm Tầng Trệt (Quầy Hàng & Chủ Nhà)
  {
    id: 'tap_hoa',
    cardId: 'sus_tap_hoa',
    name: 'Cô Bán Tạp Hóa',
    fullName: 'Bà Tư Hoa',
    roleTitle: 'Chủ quầy tạp hóa',
    apartment: 'Quầy P.102 · Tầng 1',
    household: 'Nhà Tạp Hóa',
    relationSummary: 'Em họ Ông Bảy Đạt · giữ sổ nợ của gia đình 201 & 202',
    initials: 'TH',
    color: '#9e4c3f',
    portraitUrl: '/src/assets/images/char_co_ban_tap_hoa_1797862994639.jpg',
    startRoom: 'tiem_tap_hoa',
    abilityKind: 'PEEK',
    abilityName: 'Nghe Lén',
    abilityShort: 'Soi ngẫu nhiên 1 lá của người khác',
    abilityDesc: 'Lén xem 1 lá bài bất kỳ chưa từng lộ từ tay một cư dân khác.',
  },
  {
    id: 'ong_bay',
    cardId: 'sus_ong_bay',
    name: 'Chủ Nhà Cũ',
    fullName: 'Ông Bảy Đạt',
    roleTitle: 'Cựu chủ hộ P.404',
    apartment: 'Căn 404 cũ · Tầng 3',
    household: 'Nhà Tạp Hóa',
    relationSummary: 'Anh họ Bà Tư Hoa · tranh chấp sổ đỏ căn 404 với Cô Hạnh',
    initials: 'CN',
    color: '#6b6049',
    portraitUrl: '/src/assets/images/char_ong_bay_1797864556631.jpg',
    startRoom: 'kho_cu',
    abilityKind: 'LOCK',
    abilityName: 'Chìa Phụ',
    abilityShort: 'Khóa kín phòng hiện tại 1 vòng',
    abilityDesc: 'Dùng chìa khóa phụ niêm phong phòng hiện tại, ngăn quy tắc tăng Oán Khí ở đó.',
  },

  // Mẹ con Tầng Mái
  {
    id: 'ba_dong',
    cardId: 'sus_ba_dong',
    name: 'Bà Xem Bói',
    fullName: 'Bà Thanh',
    roleTitle: 'Thầy bói sân thượng',
    apartment: 'Góc Mái · Tầng 3',
    household: 'Mẹ con Tầng 3',
    relationSummary: 'Mẹ ruột Kỹ Sư Trẻ (Khoa) · hay giữ nhang miếu sân thượng',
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
    id: 'ky_su',
    cardId: 'sus_ky_su',
    name: 'Kỹ Sư Trẻ',
    fullName: 'Trần Minh Khoa',
    roleTitle: 'Thợ điện tầng 3',
    apartment: 'Hành Lang T3 · Tầng 3',
    household: 'Mẹ con Tầng 3',
    relationSummary: 'Con trai Bà Thanh · bạn đại học của Họa Sĩ Khải',
    initials: 'KS',
    color: '#3f7c8a',
    portraitUrl: '/src/assets/images/char_ky_su_tre_1797862992724.jpg',
    startRoom: 'hanh_lang',
    abilityKind: 'FIX_LAMP',
    abilityName: 'Sửa Đèn',
    abilityShort: 'Giảm 1 Oán Khí & thắp sáng hành lang',
    abilityDesc: 'Khắc phục đèn huỳnh quang 1 vòng, miễn phạt Hành Lang Tối và giảm ngay 1 Oán Khí.',
  },

  // Xưởng Vẽ & Trọ 302
  {
    id: 'hoa_si',
    cardId: 'sus_hoa_si',
    name: 'Họa Sĩ Lầu 4',
    fullName: 'Anh Khải',
    roleTitle: 'Họa sĩ sơn dầu',
    apartment: 'Xưởng 302 · Tầng 3',
    household: 'Trọ 302',
    relationSummary: 'Bạn thân Kỹ Sư Khoa · thuê chung vách với Chị Vy (Nhà Báo)',
    initials: 'HS',
    color: '#4c5f78',
    portraitUrl: '/src/assets/images/char_hoa_si_1797864558583.jpg',
    startRoom: 'xuong_ve',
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
    apartment: 'Trọ 302 · Tầng 3',
    household: 'Trọ 302',
    relationSummary: 'Em họ Cô Hạnh (Căn 202) · điều tra vụ cháy cũ khu B3',
    initials: 'NB',
    color: '#8c4b32',
    portraitUrl: '/src/assets/images/char_nha_bao_1797864558833.jpg',
    startRoom: 'xuong_ve',
    abilityKind: 'PEEK',
    abilityName: 'Phỏng Vấn',
    abilityShort: 'Khai thác 1 lá chưa lộ của người khác',
    abilityDesc: 'Khai thác thông tin để xem bí mật 1 lá bài từ tay một cư dân khác.',
  },

  // Nhà Tầng 4 (Phòng Thờ & Gác Mái)
  {
    id: 'thay_cung',
    cardId: 'sus_thay_cung',
    name: 'Thầy Cúng Già',
    fullName: 'Ông Mười Lành',
    roleTitle: 'Người trông Phòng Thờ',
    apartment: 'Gác Mái · Tầng 4',
    household: 'Nhà Tầng 4',
    relationSummary: 'Bác ruột Cô Lan Anh (Kế Toán) · giữ chìa Phòng Thờ Tập Thể',
    initials: 'TC',
    color: '#6e4933',
    portraitUrl: '/src/assets/images/char_thay_cung_1797872741823.jpg',
    portraitPos: '50% 25%',
    startRoom: 'phong_tho',
    abilityKind: 'FIX_LAMP',
    abilityName: 'Khai Hương',
    abilityShort: 'Giảm 1 Oán Khí & dịu phòng cấm',
    abilityDesc: 'Đốt trầm khấn giải oan, giảm ngay 1 Oán Khí và tạm dịu Hành Lang Tối cùng Phòng Thờ.',
  },
  {
    id: 'ke_toan',
    cardId: 'sus_ke_toan',
    name: 'Kế Toán Cũ',
    fullName: 'Cô Lan Anh',
    roleTitle: 'Thủ quỹ chung cư',
    apartment: 'Gác Mái · Tầng 4',
    household: 'Nhà Tầng 4',
    relationSummary: 'Cháu gái Ông Mười · giữ sổ quỹ bảo trì tháp nước B3',
    initials: 'KT',
    color: '#5c556e',
    portraitUrl: '/src/assets/images/char_ke_toan_1797872741664.jpg',
    portraitPos: '50% 24%',
    startRoom: 'gac_mai',
    abilityKind: 'PEEK',
    abilityName: 'Soát Sổ',
    abilityShort: 'Tra ra 1 lá bài chưa lộ của người khác',
    abilityDesc: 'Đối chiếu khoản chi đêm xảy ra án để soi 1 lá manh mối từ tay cư dân khác.',
  },

  // Nhà Tháp Nước (Bảo Trì & Ban Công)
  {
    id: 'tho_ong_nuoc',
    cardId: 'sus_tho_ong_nuoc',
    name: 'Thợ Ống Nước',
    fullName: 'Chú Tư Bình',
    roleTitle: 'Thợ sửa bể nước',
    apartment: 'Buồng Bể Nước · Tầng 4',
    household: 'Nhà Tháp Nước',
    relationSummary: 'Chồng cũ Chị Nguyệt · nắm hết đường ống nối giữa các tầng',
    initials: 'ON',
    color: '#3f5b63',
    portraitUrl: '/src/assets/images/char_tho_ong_nuoc_1797872743648.jpg',
    portraitPos: '50% 22%',
    startRoom: 'be_nuoc',
    abilityKind: 'LOCK',
    abilityName: 'Khóa Van',
    abilityShort: 'Chốt kín phòng hiện tại 1 vòng',
    abilityDesc: 'Khóa chặt chốt cửa phòng hiện tại trong 1 vòng để vô hiệu hóa phạt Oán Khí.',
  },
  {
    id: 'ca_si',
    cardId: 'sus_ca_si',
    name: 'Ca Sĩ Phòng Trà',
    fullName: 'Chị Nguyệt',
    roleTitle: 'Khách thuê áp mái',
    apartment: 'Ban Công Sau · Tầng 4',
    household: 'Nhà Tháp Nước',
    relationSummary: 'Vợ cũ Chú Tư Bình · thường về muộn ngang Ban Công Sau',
    initials: 'CS',
    color: '#7a3e54',
    portraitUrl: '/src/assets/images/char_ca_si_1797872742602.jpg',
    portraitPos: '50% 22%',
    startRoom: 'ban_cong_sau',
    abilityKind: 'INSPECT_ROOM',
    abilityName: 'Lắng Nghe',
    abilityShort: 'Xác minh phòng hiện tại có dấu án',
    abilityDesc: 'Nhận ra tiếng vọng bất thường để kiểm tra phòng hiện tại có phải Hiện Trường không.',
  },
];

export const CHAR_BY_ID: Record<CharacterId, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
) as Record<CharacterId, CharacterDef>;

export const SUSPECT_CARDS: ClueCard[] = CHARACTERS.map((ch) => ({
  id: ch.cardId,
  name: ch.name,
  category: 'SUSPECT' as const,
  detail: `${ch.fullName} · ${ch.apartment}`,
}));

export const WEAPON_CARDS: ClueCard[] = [
  { id: 'wea_bep_dau', name: 'Bếp Dầu Cũ', category: 'WEAPON', detail: 'Vành sắt sẫm màu, có vệt ám khói cũ' },
  { id: 'wea_day_cap', name: 'Dây Cáp Điện', category: 'WEAPON', detail: 'Cuộn dây đồng sờn vỏ lấy ở hộp kỹ thuật' },
  { id: 'wea_bua_dinh', name: 'Búa Đinh Gỉ', category: 'WEAPON', detail: 'Cán gỗ nhám, đầu sắt nặng bám bụi' },
  { id: 'wea_thuoc_chuot', name: 'Lọ Thuốc Chuột', category: 'WEAPON', detail: 'Chai thủy tinh sẫm mất nhãn giấy' },
  { id: 'wea_ong_nuoc', name: 'Ống Nước Sắt', category: 'WEAPON', detail: 'Đoạn ống kẽm nặng gần hai cân' },
  { id: 'wea_guong_vo', name: 'Mảnh Gương Vỡ', category: 'WEAPON', detail: 'Cạnh vát mảnh nhặt sau tủ hành lang' },
  { id: 'wea_keo_may', name: 'Kéo Cắt Vải Lớn', category: 'WEAPON', detail: 'Cặp lưỡi thép cũ trên bàn máy khâu' },
  { id: 'wea_dao_mo', name: 'Dao Mổ Gỉ Cũ', category: 'WEAPON', detail: 'Cán kim loại mảnh lấy từ ngăn khóa kín' },
  { id: 'wea_day_xich', name: 'Dây Xích Cổng Sắt', category: 'WEAPON', detail: 'Đoạn xích dự phòng treo ở sảnh dưới' },
  { id: 'wea_chao_gang', name: 'Chảo Gang Đen', category: 'WEAPON', detail: 'Vật nặng đáy phẳng phủ lớp muội cũ' },
  { id: 'wea_binh_xang', name: 'Chai Dầu Hỏa Đầy', category: 'WEAPON', detail: 'Nút vải ẩm tối màu, cất dưới gầm kệ' },
  { id: 'wea_luoi_cua', name: 'Lưỡi Cưa Sắt', category: 'WEAPON', detail: 'Thanh thép răng nhỏ trong hòm đồ nghề' },
  { id: 'wea_co_le', name: 'Cờ Lê Thép Nặng', category: 'WEAPON', detail: 'Dụng cụ vặn ống nặng tay dính vệt dầu' },
  { id: 'wea_tram_huong', name: 'Lư Hương Đồng Nặng', category: 'WEAPON', detail: 'Đỉnh đồng đúc dày mang từ góc bàn thờ' },
  { id: 'wea_thuoc_ngu', name: 'Lọ Thuốc Ngủ Cũ', category: 'WEAPON', detail: 'Ống thuốc viên trắng cạn mất một nửa' },
  { id: 'wea_dao_thai', name: 'Dao Bếp Mòn Mép', category: 'WEAPON', detail: 'Lưỡi mỏng cầm vừa tay đặt cạnh chạn gỗ' },
  { id: 'wea_day_gai', name: 'Dây Thừng Gai Đen', category: 'WEAPON', detail: 'Cuộn dây phơi thô ráp trên tầng thượng' },
  { id: 'wea_ban_ui', name: 'Bàn Ủi Gang Nóng', category: 'WEAPON', detail: 'Đế gang đặc nặng còn lưu vệt xém vải' },
];

export const ROOMS: RoomDef[] = [
  // TẦNG 1 — TRỆT & HẦM
  {
    id: 'sanh_bao_ve',
    cardId: 'room_sanh',
    name: 'Sảnh Bảo Vệ',
    code: 'P.101',
    floor: 1,
    floorLabel: 'Tầng 1',
    residentsNote: 'Trực đêm: Bác Bảo Vệ',
    hazard: 'Cổng chính khóa xích sắt. Không có ai ra vào được.',
    adjacent: ['tiem_tap_hoa', 'kho_cu', 'cau_thang_1'],
  },
  {
    id: 'tiem_tap_hoa',
    cardId: 'room_tap_hoa',
    name: 'Quầy Tạp Hóa',
    code: 'P.102',
    floor: 1,
    floorLabel: 'Tầng 1',
    residentsNote: 'Chủ quầy: Bà Tư Hoa',
    hazard: 'Nơi cất sổ nợ của cả khu tập thể B3.',
    adjacent: ['sanh_bao_ve', 'cau_thang_1'],
  },
  {
    id: 'kho_cu',
    cardId: 'room_kho_cu',
    name: 'Nhà Kho Hầm',
    code: 'HẦM-01',
    floor: 1,
    floorLabel: 'Tầng 1 (Hầm)',
    residentsNote: 'Chứa đồ cũ & ống kỹ thuật',
    hazard: 'Có ống kỹ thuật thông thẳng lên Phòng 404 (Tầng 3).',
    adjacent: ['sanh_bao_ve', 'cau_thang_1'],
    shortcut: 'phong_404',
  },
  {
    id: 'cau_thang_1',
    cardId: 'room_cau_thang_1',
    name: 'Cầu Thang T1',
    code: 'CT-1',
    floor: 1,
    floorLabel: 'Tầng 1',
    residentsNote: 'Lối lên Tầng 2',
    hazard: 'Cầu thang đá nối Tầng 1 lên thẳng Khu Dân Cư Tầng 2.',
    adjacent: ['sanh_bao_ve', 'tiem_tap_hoa', 'kho_cu', 'cau_thang_2'],
  },

  // TẦNG 2 — KHU DÂN CƯ
  {
    id: 'can_ho_201',
    cardId: 'room_201',
    name: 'Căn Hộ 201',
    code: 'P.201',
    floor: 2,
    floorLabel: 'Tầng 2',
    residentsNote: 'Gia đình 201: Bác Bảo Vệ & Cô Oanh',
    hazard: 'Phòng ngủ & bàn máy khâu gia đình 201.',
    adjacent: ['can_ho_202', 'phong_kham', 'cau_thang_2'],
  },
  {
    id: 'can_ho_202',
    cardId: 'room_202',
    name: 'Căn Hộ 202',
    code: 'P.202',
    floor: 2,
    floorLabel: 'Tầng 2',
    residentsNote: 'Gia đình 202: Cô Hạnh & Chú Sáu',
    hazard: 'Căn hộ giáo viên & kệ nhật ký cũ.',
    adjacent: ['can_ho_201', 'phong_kham', 'cau_thang_2'],
  },
  {
    id: 'phong_kham',
    cardId: 'room_y_te',
    name: 'Phòng Y Tế Cũ',
    code: 'P.203',
    floor: 2,
    floorLabel: 'Tầng 2',
    residentsNote: 'Nhà Y Tế: Bác sĩ Tùng & Sinh Viên Y',
    hazard: 'Tủ thuốc khóa kín & hồ sơ bệnh án cũ.',
    adjacent: ['can_ho_201', 'can_ho_202', 'cau_thang_2'],
  },
  {
    id: 'cau_thang_2',
    cardId: 'room_cau_thang_2',
    name: 'Cầu Thang T2',
    code: 'CT-2',
    floor: 2,
    floorLabel: 'Tầng 2',
    residentsNote: 'Trục nối Tầng 1 ↔ Tầng 3',
    hazard: 'Chiếu nghỉ tối nối xuống Tầng 1 và lên Tầng 3.',
    adjacent: ['can_ho_201', 'can_ho_202', 'phong_kham', 'cau_thang_1', 'hanh_lang'],
  },

  // TẦNG 3 — KHU CẤM
  {
    id: 'phong_404',
    cardId: 'room_404',
    name: 'Phòng 404',
    code: 'P.404',
    floor: 3,
    floorLabel: 'Tầng 3',
    residentsNote: 'Căn hộ cũ Ông Bảy (đã niêm phong)',
    hazard: 'Ở một mình khi hết lượt: +1 Oán Khí. Ống kỹ thuật xuống Kho Hầm.',
    adjacent: ['xuong_ve', 'hanh_lang'],
    shortcut: 'kho_cu',
  },
  {
    id: 'xuong_ve',
    cardId: 'room_302',
    name: 'Xưởng Vẽ 302',
    code: 'P.302',
    floor: 3,
    floorLabel: 'Tầng 3',
    residentsNote: 'Trọ 302: Họa Sĩ Khải & Nhà Báo Vy · nối ↑ Gác Mái',
    hazard: 'Có thang gỗ hẹp dẫn lên Gác Mái Cổ (Tầng 4).',
    adjacent: ['phong_404', 'san_thuong', 'hanh_lang'],
    shortcut: 'gac_mai',
  },
  {
    id: 'hanh_lang',
    cardId: 'room_hanh_lang',
    name: 'Hành Lang Tối',
    code: 'HL-T3',
    floor: 3,
    floorLabel: 'Tầng 3',
    residentsNote: 'Kỹ Sư Khoa phụ trách tủ điện · nối ↓ Tầng 2',
    hazard: 'Đèn hỏng: hết lượt ở đây +1 Oán Khí nếu chưa Sửa Đèn.',
    adjacent: ['phong_404', 'xuong_ve', 'san_thuong', 'cau_thang_2'],
  },
  {
    id: 'san_thuong',
    cardId: 'room_san_thuong',
    name: 'Sân Thượng & Miếu',
    code: 'MÁI',
    floor: 3,
    floorLabel: 'Tầng 3',
    residentsNote: 'Chỗ Bà Thanh · nối ↑ Tầng 4',
    hazard: 'Cầu thang sắt dẫn lên Ban Công Phía Sau (Tầng 4).',
    adjacent: ['xuong_ve', 'hanh_lang', 'ban_cong_sau'],
  },

  // TẦNG 4 — ÁP MÁI & THÁP NƯỚC
  {
    id: 'gac_mai',
    cardId: 'room_gac_mai',
    name: 'Gác Mái Cổ',
    code: 'AM-01',
    floor: 4,
    floorLabel: 'Tầng 4',
    residentsNote: 'Chỗ Cô Lan Anh (Kế Toán) · nối ↓ Xưởng 302',
    hazard: 'Nhiều rương cũ bụi dày. Có thang gỗ xuống thẳng Xưởng Vẽ 302.',
    adjacent: ['be_nuoc', 'phong_tho'],
    shortcut: 'xuong_ve',
  },
  {
    id: 'be_nuoc',
    cardId: 'room_be_nuoc',
    name: 'Buồng Bể Nước',
    code: 'TN-02',
    floor: 4,
    floorLabel: 'Tầng 4',
    residentsNote: 'Chỗ Chú Tư Bình (Thợ Ống Nước)',
    hazard: 'Nền xi măng ẩm ướt, ống thép chằng chịt nối xuống cả tòa nhà.',
    adjacent: ['gac_mai', 'ban_cong_sau'],
  },
  {
    id: 'phong_tho',
    cardId: 'room_phong_tho',
    name: 'Phòng Thờ Tập Thể',
    code: 'PT-03',
    floor: 4,
    floorLabel: 'Tầng 4',
    residentsNote: 'Trông coi: Ông Mười Lành',
    hazard: 'Từ Oán Khí 4: ở lại một mình khi hết lượt tăng +1 Oán Khí.',
    adjacent: ['gac_mai', 'ban_cong_sau'],
  },
  {
    id: 'ban_cong_sau',
    cardId: 'room_ban_cong_sau',
    name: 'Ban Công Phía Sau',
    code: 'BC-04',
    floor: 4,
    floorLabel: 'Tầng 4',
    residentsNote: 'Chỗ Chị Nguyệt · nối ↓ Sân Thượng',
    hazard: 'Lối gió lộng nối cầu thang sắt xuống Sân Thượng (Tầng 3).',
    adjacent: ['be_nuoc', 'phong_tho', 'san_thuong'],
  },
];

export const ROOM_CARDS: ClueCard[] = ROOMS.map((r) => ({
  id: r.cardId,
  name: r.name,
  category: 'ROOM' as const,
  detail: `${r.floorLabel} · ${r.code}`,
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

export function getDreadConfigForCharCount(count: number): {
  maxDread: number;
  maxRounds: number;
  altarThreshold: number;
  lingerThreshold: number;
  atticThreshold: number;
} {
  if (count >= 8) {
    return {
      maxDread: 28,
      maxRounds: 36,
      altarThreshold: 6,
      lingerThreshold: 12,
      atticThreshold: 20,
    };
  }
  if (count >= 6) {
    return {
      maxDread: 24,
      maxRounds: 32,
      altarThreshold: 5,
      lingerThreshold: 10,
      atticThreshold: 17,
    };
  }
  return {
    maxDread: 20,
    maxRounds: 28,
    altarThreshold: 4,
    lingerThreshold: 8,
    atticThreshold: 14,
  };
}

export function getApartmentRulesForMaxDread(maxDread: number): ActiveRule[] {
  const cfg = getDreadConfigForCharCount(maxDread >= 28 ? 8 : maxDread >= 24 ? 6 : 4);
  return [
    {
      id: 'rule_404_alone',
      title: 'Không ở một mình trong Phòng 404 (Tầng 3)',
      description: 'Kết thúc lượt khi đứng lẻ tại Phòng 404 làm tăng +1 Oán Khí.',
      minDread: 0,
    },
    {
      id: 'rule_dark_hall',
      title: 'Giới nghiêm Hành Lang Tối (Tầng 3)',
      description: 'Đứng tại Hành Lang Tối khi đèn chưa sửa làm tăng +1 Oán Khí.',
      minDread: 0,
    },
    {
      id: 'rule_altar_alone',
      title: 'Kiêng kỵ Phòng Thờ Tập Thể (Tầng 4)',
      description: `Từ Oán Khí ${cfg.altarThreshold}, đứng lẻ tại Phòng Thờ khi hết lượt làm tăng +1 Oán Khí.`,
      minDread: cfg.altarThreshold,
    },
    {
      id: 'rule_linger',
      title: 'Không nấn ná phòng cũ',
      description: `Từ Oán Khí ${cfg.lingerThreshold} trở lên, đứng cùng một phòng 2 lượt liên tiếp tăng +1 Oán Khí.`,
      minDread: cfg.lingerThreshold,
    },
    {
      id: 'rule_attic_awake',
      title: 'Áp Mái thức tỉnh (Cảnh báo Đỏ)',
      description: `Từ Oán Khí ${cfg.atticThreshold} trở lên, mỗi cuối vòng tự động cộng +1 Oán Khí.`,
      minDread: cfg.atticThreshold,
    },
  ];
}

export const APARTMENT_RULES: ActiveRule[] = getApartmentRulesForMaxDread(20);

export const MODE_DESCRIPTIONS: Record<
  GameMode,
  { label: string; desc: string; minPlayers: number; maxPlayers: number }
> = {
  '4-6P': {
    label: '4–8 Người (Vai trò ẩn · Ma Sói)',
    desc: 'Oán Khí và vai trò mở rộng theo quy mô: 4–5 người (20 Oán · chỉ Vong Nhập & Cư Dân); 6–7 người (24 Oán · thêm Bà Đồng, Yếu Vía & Đồng Phạm; 7 người có 2 Vong Nhập); 8 người (28 Oán · thêm Thám Tử Pháp Y & Pháp Sư Trừ Tà).',
    minPlayers: 4,
    maxPlayers: 8,
  },
  '2P_TRAITOR': {
    label: '2 Người Đối Kháng (2–3 NV/Người · 1 Vong Nhập)',
    desc: 'Mỗi người điều khiển 2 hoặc 3 nhân vật (4 NV: 20 Oán · 6 NV: 24 Oán + Đồng Phạm). Một người bí mật là Vong Nhập nắm rõ đáp án và có quyền Che Chữ / Tráo Gợi Ý.',
    minPlayers: 2,
    maxPlayers: 2,
  },
  '2P_COOP': {
    label: '2 Người Hợp Tác (2–3 NV/Người · Sinh Tồn)',
    desc: 'Không có kẻ phản bội. Hai người phối hợp rà soát đủ 4 tầng (16 phòng) và nhặt vật phẩm trấn yểm trước khi Oán Khí chạm ngưỡng (20 với 4 NV, 24 với 6 NV).',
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
  | { type: 'set_char_count'; count: 4 | 5 | 6 | 7 | 8 }
  | { type: 'add_bots' }
  | { type: 'remove_bots' }
  | { type: 'draft_char'; charId: CharacterId }
  | { type: 'start_game' }
  | { type: 'move_pawn'; roomId: RoomId }
  | { type: 'stay_put' }
  | { type: 'make_suggestion'; suspectCardId: string; weaponCardId: string }
  | { type: 'respond_disprove'; cardId: string | null; fakeNoCard?: boolean }
  | { type: 'ack_disprove' }
  | { type: 'ack_room_clue' }
  | { type: 'solve_artifact'; artifactId: string; optionId: string }
  | { type: 'use_ability' }
  | { type: 'use_item'; itemUid: string }
  | { type: 'purify_dread' }
  | { type: 'traitor_sabotage' }
  | { type: 'traitor_redact' }
  | { type: 'traitor_swap_clue' }
  | {
      type: 'make_accusation';
      suspectCardId: string;
      accompliceCardId?: string;
      weaponCardId: string;
      roomCardId: string;
    }
  | { type: 'restart_lobby' }
  | { type: 'leave_room' }
  | { type: 'set_bot_speed'; speed: BotSpeed }
  | { type: 'ready_to_play' }
  | { type: 'call_meeting' }
  | { type: 'send_meeting_chat'; text: string }
  | { type: 'cast_meeting_vote'; targetCharId: CharacterId | 'SKIP' }
  | { type: 'ping' };

export type ServerMessage =
  | { type: 'state'; state: PublicRoomState }
  | { type: 'error'; message: string }
  | { type: 'kicked'; message: string }
  | { type: 'pong' };
