import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  FastForward,
  Footprints,
  GitFork,
  Lightbulb,
  Lock,
  Maximize2,
  Megaphone,
  Minimize2,
  Pause,
  Play,
  Search,
  ShieldAlert,
  Shuffle,
  Skull,
  Sparkles,
  Stamp,
} from 'lucide-react';
import {
  BotSpeed,
  CHAR_BY_ID,
  CharacterId,
  FLOOR_META,
  FloorNumber,
  PublicRoomState,
  ROOM_BY_ID,
  ROOMS,
  RoomId,
  getValidMoves,
} from '../../shared/gameData';
import { CharacterAvatar } from './CharacterAvatar';

interface ApartmentBoardProps {
  roomState: PublicRoomState;
  expanded: boolean;
  onToggleExpand: () => void;
  onMove: (roomId: RoomId) => void;
  onStayPut: () => void;
  onOpenSuggestion: () => void;
  onOpenAccusation: () => void;
  onUseAbility: () => void;
  onPurify: () => void;
  onSabotage: () => void;
  onRedactClue: () => void;
  onSwapClue: () => void;
  onCallMeeting: () => void;
  onSetBotSpeed: (speed: BotSpeed) => void;
}

interface RoomOverlayBox {
  left: string;
  top: string;
  width: string;
  height: string;
}

// Precisely aligned clickable zones matching each painted room inside the 3 battlemaps (16:9)
const ROOM_ZONES: Record<RoomId, RoomOverlayBox> = {
  // Tầng 1 — battlemap_tang_1
  sanh_bao_ve: { left: '6%', top: '5.5%', width: '43.5%', height: '40.5%' },
  tiem_tap_hoa: { left: '50.5%', top: '5.5%', width: '43.5%', height: '40.5%' },
  kho_cu: { left: '6%', top: '47.5%', width: '43.5%', height: '45%' },
  cau_thang_1: { left: '50.5%', top: '47.5%', width: '43.5%', height: '45%' },

  // Tầng 2 — battlemap_tang_2 (leaves central hallway visually clear!)
  can_ho_201: { left: '1.8%', top: '3%', width: '35%', height: '44%' },
  can_ho_202: { left: '63.2%', top: '3%', width: '35%', height: '44%' },
  phong_kham: { left: '1.8%', top: '49.5%', width: '35%', height: '46.5%' },
  cau_thang_2: { left: '63.2%', top: '49.5%', width: '35%', height: '46.5%' },

  // Tầng 3 — battlemap_tang_3
  phong_404: { left: '7.5%', top: '8.5%', width: '39.5%', height: '40%' },
  xuong_ve: { left: '48%', top: '8.5%', width: '30.5%', height: '39.5%' },
  hanh_lang: { left: '4.5%', top: '50%', width: '44%', height: '40.5%' },
  san_thuong: { left: '49.5%', top: '49%', width: '45.5%', height: '41.5%' },

  // Tầng 4 — battlemap_tang_4 (Áp Mái & Tháp Nước)
  gac_mai: { left: '1.6%', top: '3.2%', width: '47.5%', height: '44.5%' },
  be_nuoc: { left: '50.8%', top: '3.2%', width: '47.5%', height: '44.5%' },
  phong_tho: { left: '1.6%', top: '52%', width: '47.5%', height: '45%' },
  ban_cong_sau: { left: '50.8%', top: '52%', width: '47.5%', height: '45%' },
};

const FLOORS: FloorNumber[] = [1, 2, 3, 4];

export const ApartmentBoard: React.FC<ApartmentBoardProps> = ({
  roomState,
  expanded,
  onToggleExpand,
  onMove,
  onStayPut,
  onOpenSuggestion,
  onOpenAccusation,
  onUseAbility,
  onPurify,
  onSabotage,
  onRedactClue,
  onSwapClue,
  onCallMeeting,
  onSetBotSpeed,
}) => {
  const activeCharId = roomState.turnOrder[roomState.currentTurnIdx];
  const activePawn = activeCharId ? roomState.pawns[activeCharId] : null;
  const activeCharDef = activeCharId ? CHAR_BY_ID[activeCharId] : null;
  const activeFloor: FloorNumber = activePawn ? ROOM_BY_ID[activePawn.roomId].floor : 1;

  const [viewFloor, setViewFloor] = useState<FloorNumber>(activeFloor);
  const [hoveredRoom, setHoveredRoom] = useState<RoomId | null>(null);
  const [failedFloors, setFailedFloors] = useState<Partial<Record<FloorNumber, boolean>>>({});

  const isMyTurn = Boolean(activePawn && activePawn.ownerId === roomState.viewerPlayerId);
  const hasBots = roomState.players.some((p) => p.isBot);
  const isHost = roomState.hostId === roomState.viewerPlayerId;

  // Only auto-switch to the active pawn's floor when it becomes the viewer's own turn
  // so bot moves never yank the player off the floor they are inspecting
  useEffect(() => {
    if (isMyTurn) {
      setViewFloor(activeFloor);
    }
  }, [activeCharId, activeFloor, isMyTurn]);
  const validMoves =
    isMyTurn && roomState.turnStage === 'MOVE' && activePawn
      ? getValidMoves(activePawn.roomId)
      : [];

  const isLampOn =
    roomState.lampStabilizedRound !== null && roomState.lampStabilizedRound >= roomState.round;
  const isActiveCharTraitor =
    activeCharId &&
    roomState.viewerIsTraitor &&
    roomState.pawns[activeCharId]?.ownerId === roomState.viewerPlayerId;
  const viewerHasLivingPawn = roomState.turnOrder.some(
    (cid) =>
      roomState.pawns[cid]?.ownerId === roomState.viewerPlayerId &&
      !roomState.pawns[cid]!.eliminated
  );
  const canCallMeeting =
    roomState.phase === 'PLAYING' &&
    roomState.mode !== '2P_COOP' &&
    !roomState.viewerIsTraitor &&
    !roomState.meeting &&
    !roomState.meetingUsed &&
    viewerHasLivingPawn;

  const pawnsByRoom = ROOMS.reduce(
    (acc, r) => {
      acc[r.id] = [];
      return acc;
    },
    {} as Record<RoomId, CharacterId[]>
  );
  for (const cid of roomState.turnOrder) {
    const p = roomState.pawns[cid];
    if (p) pawnsByRoom[p.roomId].push(cid);
  }

  // Cross-floor moves available right now (stairwells + technical pipe!)
  const crossFloorMoves = validMoves.filter(
    (rid) => activePawn && ROOM_BY_ID[rid].floor !== ROOM_BY_ID[activePawn.roomId].floor
  );

  const roomsOnFloor = ROOMS.filter((r) => r.floor === viewFloor);
  const floorInfo = FLOOR_META[viewFloor];
  const previewRoomId = hoveredRoom || activePawn?.roomId || roomsOnFloor[0].id;
  const previewRoom = ROOM_BY_ID[previewRoomId];

  return (
    <div className="flex flex-col gap-3">
      {/* Main Top-Down Painted Battlemap Frame */}
      <div className="rounded-md border-2 border-[#4d4330] bg-[#14130f] p-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.8)] sm:p-3">
        {/* Floor Selector Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#3a3326] pb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {FLOORS.map((fl) => {
              const isCurrentView = viewFloor === fl;
              const pawnCount = roomState.turnOrder.filter(
                (cid) => roomState.pawns[cid] && ROOM_BY_ID[roomState.pawns[cid]!.roomId].floor === fl
              ).length;
              const hasMoveHere = validMoves.some((rid) => ROOM_BY_ID[rid].floor === fl);
              const isActiveTurnFloor = fl === activeFloor;

              return (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setViewFloor(fl)}
                  className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-mono-dossier text-xs font-semibold transition-all whitespace-nowrap ${
                    isCurrentView
                      ? 'border-[#d4be59] bg-[#5c4f22] text-[#fffbe8]'
                      : hasMoveHere
                        ? 'border-[#68c2b2] bg-[#163d36] text-[#d6fff7] hover:bg-[#1f544a]'
                        : 'border-[#4a4231] bg-[#1e1b14] text-[#bdb49d] hover:border-[#8c7d56]'
                  }`}
                >
                  <span>{FLOOR_META[fl].label}</span>
                  <span className="opacity-75">· {pawnCount} NV</span>
                  {isActiveTurnFloor && !isCurrentView && (
                    <span className="text-[#f0d86e]">●</span>
                  )}
                  {hasMoveHere && !isCurrentView && (
                    <span className="text-[#72e0cc]">→</span>
                  )}
                  {roomState.viewerMediumAlert?.active && roomState.viewerMediumAlert.floor === fl && (
                    <span
                      className="text-[#d49cff]"
                      title="Linh giác Bà Đồng cảm ứng có Vong Nhập ở tầng này!"
                    >
                      ✦
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isHost && hasBots && (
              <div
                className="inline-flex items-center overflow-hidden rounded border border-[#544a36] bg-[#1b1812] font-mono-dossier text-[11px]"
                title="Điều khiển nhịp đi của Bot AI"
              >
                <span className="border-r border-[#3a3326] px-2 py-1 text-[#a89f85]">Bot:</span>
                <button
                  type="button"
                  onClick={() => onSetBotSpeed('PAUSED')}
                  className={`inline-flex items-center gap-1 px-2 py-1 transition-colors ${
                    roomState.botSpeed === 'PAUSED'
                      ? 'bg-[#6e2424] font-bold text-[#ffdede]'
                      : 'text-[#bdb49d] hover:bg-[#2a251c]'
                  }`}
                >
                  <Pause className="h-3 w-3" />
                  Dừng
                </button>
                <button
                  type="button"
                  onClick={() => onSetBotSpeed('NORMAL')}
                  className={`inline-flex items-center gap-1 border-l border-[#3a3326] px-2 py-1 transition-colors ${
                    roomState.botSpeed === 'NORMAL'
                      ? 'bg-[#25594f] font-bold text-[#d8fff7]'
                      : 'text-[#bdb49d] hover:bg-[#2a251c]'
                  }`}
                >
                  <Play className="h-3 w-3" />
                  Vừa
                </button>
                <button
                  type="button"
                  onClick={() => onSetBotSpeed('FAST')}
                  className={`inline-flex items-center gap-1 border-l border-[#3a3326] px-2 py-1 transition-colors ${
                    roomState.botSpeed === 'FAST'
                      ? 'bg-[#5c4f22] font-bold text-[#fffbe8]'
                      : 'text-[#bdb49d] hover:bg-[#2a251c]'
                  }`}
                >
                  <FastForward className="h-3 w-3" />
                  Nhanh
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1.5 rounded border border-[#544a36] bg-[#221f18] px-2.5 py-1.5 font-mono-dossier text-[11px] font-semibold text-[#dfd5b9] hover:border-[#c8b653] whitespace-nowrap"
            >
              {expanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Thu gọn
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Phóng to
                </>
              )}
            </button>
          </div>
        </div>

        {/* Victim Dossier Strip */}
        {roomState.victim && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#782c2c] bg-[#261212] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#d9534f] shadow-md grayscale sm:h-14 sm:w-14">
                <CharacterAvatar
                  character={CHAR_BY_ID[roomState.victim.charId]}
                  className="h-full w-full"
                />
              </div>
              <div>
                <span className="font-mono-dossier text-[10px] font-bold text-[#ff9999]">
                  NẠN NHÂN:
                </span>{' '}
                <strong className="font-serif-dossier text-sm text-[#ffe3e3] sm:text-base">
                  {roomState.victim.name} ({roomState.victim.fullName})
                </strong>
                <div className="text-[11px] text-[#d9b8b8]">
                  {roomState.victim.household} ({roomState.victim.apartment})
                  {roomState.victim.moralLabel ? ` · ${roomState.victim.moralLabel}` : ''}
                </div>
              </div>
            </div>
            <div className="max-w-xl font-serif-dossier text-xs italic leading-relaxed text-[#f2cfcf] sm:text-[13px]">
              Manh mối: “{roomState.victim.clueHint}”
            </div>
          </div>
        )}

        {/* Bà Đồng Live Spiritual Omen Sensor */}
        {roomState.phase === 'PLAYING' &&
          roomState.viewerSecretRole === 'BA_DONG' &&
          roomState.viewerMediumAlert && (
            <div
              role="status"
              className={`mb-2.5 flex items-center gap-2.5 rounded border px-3.5 py-2 text-xs ${
                roomState.viewerMediumAlert.active
                  ? 'animate-pulse border-[#c07cff] bg-[#2b1338] text-[#f4e3ff] shadow-[0_0_20px_rgba(192,124,255,0.28)]'
                  : 'border-[#4d4261] bg-[#191521] text-[#b9add0]'
              }`}
            >
              <Eye
                className={`h-4 w-4 shrink-0 ${
                  roomState.viewerMediumAlert.active ? 'text-[#e0b8ff]' : 'text-[#8e7ea8]'
                }`}
              />
              <span className="font-mono-dossier leading-snug">
                {roomState.viewerMediumAlert.active ? (
                  <strong className="text-[#f2dbff]">
                    {roomState.viewerMediumAlert.text}
                  </strong>
                ) : (
                  <>Linh giác Bà Đồng: {roomState.viewerMediumAlert.text}</>
                )}
              </span>
            </div>
          )}

        {/* Quick Cross-Floor Move Bar (shown when player can climb stairs or use the pipe!) */}
        {isMyTurn && roomState.turnStage === 'MOVE' && crossFloorMoves.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded border border-[#4a8579] bg-[#132925] px-3 py-2">
            <span className="font-mono-dossier text-[11px] font-bold text-[#9cf0df]">
              Lối đi sang tầng khác từ phòng hiện tại:
            </span>
            {crossFloorMoves.map((targetId) => {
              const target = ROOM_BY_ID[targetId];
              const isPipe = activePawn && ROOM_BY_ID[activePawn.roomId].shortcut === targetId;
              const goingUp = activePawn && target.floor > ROOM_BY_ID[activePawn.roomId].floor;

              return (
                <button
                  key={targetId}
                  type="button"
                  onClick={() => onMove(targetId)}
                  className="inline-flex items-center gap-1.5 rounded border border-[#72d6c4] bg-[#1c5247] px-3 py-1.5 font-mono-dossier text-xs font-bold text-[#e6fffb] transition-colors hover:bg-[#256b5d] whitespace-nowrap"
                >
                  {isPipe ? (
                    <GitFork className="h-3.5 w-3.5" />
                  ) : goingUp ? (
                    <ArrowUp className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5" />
                  )}
                  {isPipe ? `Ống kỹ thuật → ${target.name} (T${target.floor})` : `${target.name} (T${target.floor})`}
                </button>
              );
            })}
          </div>
        )}

        {/* ================= PAINTED TOP-DOWN BATTLEMAP ================= */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded border border-[#524936] bg-[#0e0d0a] shadow-inner">
          {!failedFloors[viewFloor] ? (
            <img
              src={floorInfo.mapUrl}
              alt={floorInfo.label}
              referrerPolicy="no-referrer"
              onError={() => setFailedFloors((prev) => ({ ...prev, [viewFloor]: true }))}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1c1a14] font-mono-dossier text-sm text-[#a59d84]">
              {floorInfo.label}
            </div>
          )}

          {/* Subtle vignette for tabletop atmosphere */}
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_55px_rgba(0,0,0,0.62)]" />

          {/* Floor Label Tag top-left */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 rounded border border-[#c8b653]/60 bg-black/75 px-2.5 py-1 font-mono-dossier text-[10px] font-bold text-[#edd97a] shadow-lg">
            {floorInfo.label}
          </div>

          {/* Interactive Room Zones directly over the painted rooms */}
          {roomsOnFloor.map((room) => {
            const box = ROOM_ZONES[room.id];
            const pawnsHere = pawnsByRoom[room.id];
            const isValidMove = validMoves.includes(room.id);
            const hasActivePawn = Boolean(activePawn && activePawn.roomId === room.id);
            const isLocked = roomState.lockedRoomId === room.id;
            const isDarkHall = room.id === 'hanh_lang' && !isLampOn;
            const isShortcutHere = Boolean(room.shortcut);

            const content = (
              <>
                {/* Repaired Lamp golden ambient wash on Hanh Lang */}
                {room.id === 'hanh_lang' && isLampOn && (
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(245,228,125,0.28),transparent_65%)]" />
                )}

                {/* Locked Room subtle iron tint */}
                {isLocked && (
                  <div
                    className="pointer-events-none absolute inset-0 border-2 border-[#68c2b2]/80"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, rgba(94,163,150,0.16) 0px, rgba(94,163,150,0.16) 2px, transparent 2px, transparent 22px)',
                    }}
                  />
                )}

                {/* Top corner status badges */}
                <div className="relative z-10 flex items-start justify-end gap-1 p-1.5 sm:p-2">
                  {isValidMove && (
                    <span className="rounded border border-[#8cf0df] bg-[#14473e]/95 px-2 py-0.5 font-mono-dossier text-[10px] font-bold text-[#e8fffb] shadow-lg">
                      Di chuyển tới
                    </span>
                  )}
                  {isLocked && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#6cc4b4] bg-black/85 px-1.5 py-0.5 font-mono-dossier text-[10px] font-bold text-[#9cf0df]">
                      <Lock className="h-3 w-3" />
                      Khóa chốt
                    </span>
                  )}
                  {room.id === 'hanh_lang' && (
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono-dossier text-[10px] font-bold ${
                        isLampOn
                          ? 'border-[#c8b653] bg-black/85 text-[#f2e28d]'
                          : 'border-[#d94343] bg-[#301010]/95 text-[#ffb3b3]'
                      }`}
                    >
                      {isLampOn ? <Lightbulb className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                      {isLampOn ? 'Đèn sáng' : 'Đèn hỏng'}
                    </span>
                  )}
                  {isShortcutHere && !isValidMove && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#5ea396]/70 bg-black/75 px-1.5 py-0.5 font-mono-dossier text-[9px] font-semibold text-[#91dfd0]">
                      <GitFork className="h-2.5 w-2.5" />
                      Lối tắt
                    </span>
                  )}
                  {roomState.roomItemGlints.includes(room.id) && (
                    <span
                      title="Có vật phẩm trấn yểm chưa ai nhặt trong phòng này"
                      className="inline-flex items-center gap-1 rounded border border-[#e0c755] bg-[#362c11]/90 px-1.5 py-0.5 font-mono-dossier text-[9px] font-bold text-[#ffebb0]"
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      Vật phẩm
                    </span>
                  )}
                </div>

                {/* MIDDLE: Large Brass-rimmed circular portrait pawns standing on the painted floor */}
                <div className="relative z-10 flex flex-1 flex-wrap items-center justify-center gap-2 px-2 sm:gap-2.5">
                  {pawnsHere.map((cid) => {
                    const ch = CHAR_BY_ID[cid];
                    const p = roomState.pawns[cid]!;
                    const isTurnNow = cid === activeCharId;

                    return (
                      <div
                        key={cid}
                        title={`${ch.name} (${p.ownerName}) · ${ch.apartment}`}
                        className={`flex flex-col items-center transition-transform duration-150 ${
                          isTurnNow ? 'scale-105' : ''
                        } ${p.eliminated ? 'opacity-45 grayscale' : ''}`}
                      >
                        <div
                          className={`relative h-12 w-12 overflow-hidden rounded-full border-[2.5px] shadow-[0_8px_18px_rgba(0,0,0,0.95)] sm:h-14 sm:w-14 lg:h-16 lg:w-16 xl:h-[76px] xl:w-[76px] ${
                            isTurnNow
                              ? 'border-[#f7e279] ring-4 ring-[#c8b653]/85'
                              : 'border-[#f2ebd4]'
                          }`}
                          style={{ backgroundColor: ch.color }}
                        >
                          <CharacterAvatar character={ch} className="h-full w-full" />
                        </div>
                        <span
                          className={`mt-1 max-w-[104px] truncate rounded px-2 py-[2px] font-mono-dossier text-[10px] font-bold shadow sm:text-[11px] ${
                            p.eliminated ? 'line-through' : ''
                          }`}
                          style={{
                            backgroundColor: isTurnNow ? '#d1b53f' : 'rgba(18,16,12,0.92)',
                            color: isTurnNow ? '#14130f' : '#f5eed6',
                            border: `1.5px solid ${ch.color}`,
                          }}
                        >
                          {ch.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* BOTTOM: Compact Dark Scrim Plaque with Room Name & Code */}
                <div className="relative z-10 m-1.5 flex items-baseline justify-between gap-2 rounded bg-black/78 px-2 py-1 backdrop-blur-[1px] sm:m-2">
                  <span className="truncate font-serif-dossier text-xs font-bold text-[#f2e2ac] sm:text-sm xl:text-base">
                    {room.name}
                  </span>
                  <span className="shrink-0 font-mono-dossier text-[9px] text-[#b5ac94] sm:text-[10px]">
                    {room.code}
                  </span>
                </div>
              </>
            );

            const zoneStyle: React.CSSProperties = {
              left: box.left,
              top: box.top,
              width: box.width,
              height: box.height,
            };

            if (isValidMove) {
              return (
                <button
                  key={room.id}
                  type="button"
                  style={zoneStyle}
                  onMouseEnter={() => setHoveredRoom(room.id)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  onClick={() => onMove(room.id)}
                  className="absolute z-10 flex flex-col justify-between overflow-hidden rounded border-2 border-[#72e0cc] bg-[#14594d]/25 text-left transition-colors duration-150 hover:border-[#b5fff1] hover:bg-[#197061]/35 focus-visible:ring-2 focus-visible:ring-[#c8b653]"
                >
                  {content}
                </button>
              );
            }

            return (
              <div
                key={room.id}
                style={zoneStyle}
                onMouseEnter={() => setHoveredRoom(room.id)}
                onMouseLeave={() => setHoveredRoom(null)}
                className={`absolute z-10 flex flex-col justify-between overflow-hidden rounded transition-colors ${
                  hasActivePawn
                    ? 'border-2 border-[#e0c755] shadow-[inset_0_0_24px_rgba(200,182,83,0.3)]'
                    : isDarkHall
                      ? 'border border-[#b53333]/55 hover:border-[#d9534f]/80'
                      : 'border border-transparent hover:border-[#c8b653]/55'
                }`}
              >
                {content}
              </div>
            );
          })}
        </div>

        {/* Bottom Room Details & Residents Info Strip */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded border border-[#3d3629] bg-[#1a1813] px-3.5 py-2 text-xs">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="font-serif-dossier text-sm text-[#e0ce76]">
                {previewRoom.name}
              </strong>
              <span className="font-mono-dossier text-[10px] text-[#a59d84]">
                {previewRoom.code} · {previewRoom.floorLabel}
              </span>
              {previewRoom.residentsNote && (
                <span className="font-mono-dossier text-[10px] text-[#8ad1c3]">
                  · {previewRoom.residentsNote}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#c7beaa]">{previewRoom.hazard}</p>
          </div>
          <div className="font-mono-dossier text-[10px] text-[#a59d84]">
            Rê chuột lên phòng để xem chủ hộ & quy tắc
          </div>
        </div>
      </div>

      {/* Grounded Action Toolbar */}
      <div className="concrete-surface flex flex-wrap items-center justify-between gap-3 rounded-md px-4 py-3.5">
        <div className="min-w-0">
          {roomState.phase === 'GAME_OVER' ? (
            <span className="font-mono-dossier text-xs text-[#c8b653]">
              Ván chơi đã kết thúc — Xem biên bản tổng kết
            </span>
          ) : roomState.turnStage === 'DISPROVE' && roomState.suggestion ? (
            <span className="font-mono-dossier text-xs text-[#e8d98b]">
              Đang chờ{' '}
              {roomState.suggestion.pendingResponderCharId
                ? CHAR_BY_ID[roomState.suggestion.pendingResponderCharId].name
                : 'phản hồi'}{' '}
              bác bỏ giả thuyết của {CHAR_BY_ID[roomState.suggestion.askerCharId].name}...
            </span>
          ) : isMyTurn && activeCharDef ? (
            <span className="font-mono-dossier text-xs text-[#e8e0c9]">
              Lượt của <strong className="text-[#c8b653]">{activeCharDef.name}</strong>
              <span aria-hidden="true"> · </span>
              {roomState.turnStage === 'MOVE'
                ? 'Chọn phòng sáng viền xanh (hoặc nút lên/xuống tầng) để di chuyển'
                : 'Chọn hành động suy luận tại phòng hiện tại'}
            </span>
          ) : activeCharDef ? (
            <span className="font-mono-dossier text-xs text-[#b5ac94]">
              Đang chờ lượt của {activeCharDef.name} ({activePawn?.ownerName})...
            </span>
          ) : null}
        </div>

        {roomState.phase === 'PLAYING' && isMyTurn && activePawn && activeCharDef && (
          <div className="flex flex-wrap items-center gap-2">
            {roomState.turnStage === 'MOVE' && (
              <button
                type="button"
                onClick={onStayPut}
                className="inline-flex items-center gap-1.5 rounded border border-[#524936] bg-[#2a261d] px-3.5 py-2 text-xs font-semibold text-[#e8e0c9] hover:border-[#c8b653] whitespace-nowrap"
              >
                <Footprints className="h-3.5 w-3.5" />
                Ở lại phòng này
              </button>
            )}

            {roomState.turnStage === 'ACTION' && (
              <>
                <button
                  type="button"
                  onClick={onOpenSuggestion}
                  className="inline-flex items-center gap-1.5 rounded border border-[#c8b653] bg-[#665826] px-3.5 py-2 text-xs font-semibold text-[#fffbe8] hover:bg-[#7d6c2f] whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5" />
                  Lập giả thuyết
                </button>
                <button
                  type="button"
                  disabled={activePawn.abilityUsed}
                  onClick={onUseAbility}
                  title={activeCharDef.abilityDesc}
                  className="inline-flex items-center gap-1.5 rounded border border-[#5ea396] bg-[#1f4d45] px-3.5 py-2 text-xs font-semibold text-[#e6fffb] hover:bg-[#29665b] disabled:opacity-40 whitespace-nowrap"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {activePawn.abilityUsed
                    ? `Đã dùng ${activeCharDef.abilityName}`
                    : activeCharDef.abilityName}
                </button>
                {roomState.viewerSecretRole === 'PHAP_SU' && (
                  <button
                    type="button"
                    disabled={roomState.viewerPurifyUsed}
                    onClick={onPurify}
                    title="Nghi thức Thanh Tẩy (1 lần/ván): giảm 2 Oán Khí, xóa mực che mẫu tin của bạn và bật 1 khiên chặn Oán Khí"
                    className="inline-flex items-center gap-1.5 rounded border border-[#72e0cc] bg-[#173d40] px-3.5 py-2 text-xs font-bold text-[#e6fffd] hover:bg-[#1f5559] disabled:opacity-40 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {roomState.viewerPurifyUsed ? 'Đã Thanh tẩy' : 'Thanh tẩy (-2 Oán)'}
                  </button>
                )}
                {isActiveCharTraitor && (
                  <>
                    <button
                      type="button"
                      disabled={activePawn.sabotageCooldown > 0}
                      onClick={onSabotage}
                      className="inline-flex items-center gap-1.5 rounded border border-[#d93636] bg-[#591616] px-3 py-2 text-xs font-semibold text-[#ffe4e4] hover:bg-[#781d1d] disabled:opacity-40 whitespace-nowrap"
                    >
                      <Skull className="h-3.5 w-3.5" />
                      {activePawn.sabotageCooldown > 0
                        ? `Gieo oán (${activePawn.sabotageCooldown})`
                        : 'Gieo oán (+1)'}
                    </button>
                    <button
                      type="button"
                      disabled={activePawn.redactCooldown > 0}
                      onClick={onRedactClue}
                      title="Đổ mực đen che khuất cụm từ quan trọng trong một mẫu tin manh mối"
                      className="inline-flex items-center gap-1.5 rounded border border-[#b04e8e] bg-[#451735] px-3 py-2 text-xs font-semibold text-[#ffe0f4] hover:bg-[#61214b] disabled:opacity-40 whitespace-nowrap"
                    >
                      <Stamp className="h-3.5 w-3.5" />
                      {activePawn.redactCooldown > 0
                        ? `Che chữ (${activePawn.redactCooldown})`
                        : 'Che chữ mẫu tin'}
                    </button>
                    <button
                      type="button"
                      disabled={activePawn.swapCooldown > 0}
                      onClick={onSwapClue}
                      title="Tráo đổi vị trí một thẻ gợi ý đang ẩn sang phòng khác"
                      className="inline-flex items-center gap-1.5 rounded border border-[#8c5a32] bg-[#402815] px-3 py-2 text-xs font-semibold text-[#ffebd6] hover:bg-[#5c391e] disabled:opacity-40 whitespace-nowrap"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      {activePawn.swapCooldown > 0
                        ? `Tráo (${activePawn.swapCooldown})`
                        : 'Tráo gợi ý'}
                    </button>
                  </>
                )}
                {!isActiveCharTraitor && !roomState.viewerIsTraitor && (
                  <button
                    type="button"
                    onClick={onOpenAccusation}
                    className="inline-flex items-center gap-1.5 rounded border border-[#d93636] bg-[#6e1717] px-3.5 py-2 text-xs font-bold text-[#ffecec] hover:bg-[#8c1d1d] whitespace-nowrap"
                  >
                    Kết luận giải oan ({roomState.hasAccomplice ? '2' : '1'} nghi phạm)
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {roomState.phase === 'PLAYING' &&
          roomState.mode !== '2P_COOP' &&
          !roomState.viewerIsTraitor &&
          viewerHasLivingPawn && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canCallMeeting}
                onClick={onCallMeeting}
                title="Triệu tập cuộc họp khẩn cấp 3 phút để cả khu chat và bỏ phiếu loại 1 người (1 lần/ván cho phe Cư Dân)"
                className="inline-flex items-center gap-1.5 rounded border border-[#d49b38] bg-[#4a3410] px-3.5 py-2 text-xs font-bold text-[#fff3d1] hover:bg-[#664817] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                <Megaphone className="h-3.5 w-3.5" />
                {roomState.meetingUsed ? 'Đã dùng quyền họp' : 'Họp khẩn cấp (1 lần)'}
              </button>
            </div>
          )}
      </div>
    </div>
  );
};
