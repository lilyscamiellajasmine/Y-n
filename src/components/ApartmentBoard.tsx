import React, { useState } from 'react';
import {
  Lightbulb,
  Search,
  Skull,
  Footprints,
  Maximize2,
  Minimize2,
  Box,
  Map as MapIcon,
  FileSpreadsheet,
} from 'lucide-react';
import {
  CHAR_BY_ID,
  CharacterId,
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
  onSabotage: () => void;
}

const ROOM_ARTWORKS: Record<RoomId, string> = {
  phong_404: '/src/assets/images/room_phong_404_1797863890891.jpg',
  hanh_lang: '/src/assets/images/room_hanh_lang_1797863892142.jpg',
  cau_thang: '/src/assets/images/room_cau_thang_1797863892034.jpg',
  kho_cu: '/src/assets/images/room_kho_cu_1797863892318.jpg',
  san_thuong: '/src/assets/images/room_san_thuong_1797863891920.jpg',
  sanh_bao_ve: '/src/assets/images/room_sanh_bao_ve_1797863891458.jpg',
};

interface RoomBounds {
  x: number;
  y: number;
  w: number;
  h: number;
  area: string;
  elevation: string;
  titleY: number;
  pawnAnchor: { x: number; y: number };
}

// CAD coordinate layout inside viewBox="0 0 1120 680"
// Outer building walls: x=115..1005 (width 890), y=125..565 (height 440)
// Grid columns: (1)=115, (2)=415, (3)=715, (4)=1005
// Grid rows:    (C)=125, (B)=355, (A)=565
const ROOM_BOUNDS: Record<RoomId, RoomBounds> = {
  phong_404: {
    x: 115,
    y: 125,
    w: 300,
    h: 230,
    area: '42 m²',
    elevation: '+12.000',
    titleY: 162,
    pawnAnchor: { x: 265, y: 266 },
  },
  hanh_lang: {
    x: 415,
    y: 125,
    w: 300,
    h: 230,
    area: '36 m²',
    elevation: '+12.000',
    titleY: 162,
    pawnAnchor: { x: 565, y: 256 },
  },
  cau_thang: {
    x: 715,
    y: 125,
    w: 290,
    h: 230,
    area: '28 m²',
    elevation: '+06.000',
    titleY: 162,
    pawnAnchor: { x: 810, y: 262 },
  },
  kho_cu: {
    x: 115,
    y: 355,
    w: 300,
    h: 210,
    area: '38 m²',
    elevation: '-0.450',
    titleY: 392,
    pawnAnchor: { x: 265, y: 478 },
  },
  san_thuong: {
    x: 415,
    y: 355,
    w: 300,
    h: 210,
    area: '44 m²',
    elevation: '+15.400',
    titleY: 392,
    pawnAnchor: { x: 565, y: 478 },
  },
  sanh_bao_ve: {
    x: 715,
    y: 355,
    w: 290,
    h: 210,
    area: '34 m²',
    elevation: '±0.000',
    titleY: 392,
    pawnAnchor: { x: 855, y: 478 },
  },
};

function getPawnOffset(index: number, total: number): { dx: number; dy: number } {
  if (total === 1) return { dx: 0, dy: 0 };
  if (total === 2) return { dx: index === 0 ? -42 : 42, dy: 0 };
  if (total === 3) {
    const coords = [
      { dx: -52, dy: -8 },
      { dx: 0, dy: 16 },
      { dx: 52, dy: -8 },
    ];
    return coords[index] || { dx: 0, dy: 0 };
  }
  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    dx: (col - 1) * 58,
    dy: row * 56 - 24,
  };
}

export const ApartmentBoard: React.FC<ApartmentBoardProps> = ({
  roomState,
  expanded,
  onToggleExpand,
  onMove,
  onStayPut,
  onOpenSuggestion,
  onOpenAccusation,
  onUseAbility,
  onSabotage,
}) => {
  const [view3D, setView3D] = useState(false);
  const [paperTone, setPaperTone] = useState<'cad' | 'sepia'>('cad');
  const [hoveredRoom, setHoveredRoom] = useState<RoomId | null>(null);

  const activeCharId = roomState.turnOrder[roomState.currentTurnIdx];
  const activePawn = activeCharId ? roomState.pawns[activeCharId] : null;
  const activeCharDef = activeCharId ? CHAR_BY_ID[activeCharId] : null;
  const isMyTurn = Boolean(activePawn && activePawn.ownerId === roomState.viewerPlayerId);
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

  const pawnsByRoom: Record<RoomId, CharacterId[]> = {
    phong_404: [],
    hanh_lang: [],
    cau_thang: [],
    kho_cu: [],
    san_thuong: [],
    sanh_bao_ve: [],
  };
  for (const cid of roomState.turnOrder) {
    const p = roomState.pawns[cid];
    if (p) pawnsByRoom[p.roomId].push(cid);
  }

  const previewRoomId = hoveredRoom || activePawn?.roomId || 'phong_404';
  const previewRoom = ROOM_BY_ID[previewRoomId];

  const sheetBg = paperTone === 'cad' ? '#f6f5f0' : '#ebe3cd';
  const ink = '#1e2024';
  const inkSoft = '#525760';
  const wallFill = '#2c2f36';
  const dimLine = '#686e78';

  return (
    <div className="flex flex-col gap-3">
      {/* Main Architectural CAD Sheet Container */}
      <div className="rounded-md border-2 border-[#4d4330] bg-[#1a1813] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.75)] sm:p-4">
        {/* Compact Toolbar above CAD Sheet */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#383226] pb-2.5">
          <div className="min-w-0">
            <h2 className="font-serif-dossier text-lg font-bold tracking-wide text-[#d4c263]">
              Mặt bằng kỹ thuật · Khu tập thể B3
            </h2>
            <p className="font-mono-dossier text-[11px] text-[#aba288]">
              {isMyTurn && roomState.turnStage === 'MOVE'
                ? 'Chọn phòng được tô xanh ngọc trên bản vẽ để di chuyển (hoặc ở lại)'
                : 'Cửa cung tròn: lối thông trực tiếp · Ống nét đứt xanh: lối tắt Phòng 404 ↔ Sảnh'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPaperTone((t) => (t === 'cad' ? 'sepia' : 'cad'))}
              className="inline-flex items-center gap-1.5 rounded border border-[#544a36] bg-[#221f18] px-2.5 py-1.5 font-mono-dossier text-[11px] font-semibold text-[#dfd5b9] hover:border-[#c8b653] whitespace-nowrap"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {paperTone === 'cad' ? 'Giấy trắng CAD' : 'Giấy hồ sơ cũ'}
            </button>

            <div className="inline-flex rounded border border-[#544a36] bg-[#1b1812] p-0.5">
              <button
                type="button"
                onClick={() => setView3D(false)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono-dossier text-[11px] font-semibold whitespace-nowrap ${
                  !view3D ? 'bg-[#665826] text-[#fffbe8]' : 'text-[#bdb49d] hover:text-[#fffbe8]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                2D
              </button>
              <button
                type="button"
                onClick={() => setView3D(true)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono-dossier text-[11px] font-semibold whitespace-nowrap ${
                  view3D ? 'bg-[#1f4d45] text-[#e6fffb]' : 'text-[#bdb49d] hover:text-[#fffbe8]'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                3D
              </button>
            </div>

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

        {/* Victim Alert Strip */}
        {roomState.victim && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded border border-[#782c2c] bg-[#261212] px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#d9534f] grayscale">
                <CharacterAvatar
                  character={CHAR_BY_ID[roomState.victim.charId]}
                  className="h-full w-full"
                />
              </div>
              <div>
                <span className="font-mono-dossier text-[10px] font-bold text-[#ff9999]">
                  NẠN NHÂN:
                </span>{' '}
                <strong className="font-serif-dossier text-sm text-[#ffe3e3]">
                  {roomState.victim.name} ({roomState.victim.fullName})
                </strong>
                <span className="hidden text-[#d9b8b8] sm:inline">
                  {' '}
                  · {roomState.victim.roleTitle}
                </span>
              </div>
            </div>
            <div className="font-serif-dossier text-xs italic text-[#efcaca]">
              Manh mối: “{roomState.victim.clueHint}”
            </div>
          </div>
        )}

        {/* CAD Blueprint Canvas Wrapper */}
        <div
          className="relative overflow-hidden rounded-sm transition-all duration-500"
          style={
            view3D
              ? {
                  perspective: '1650px',
                  paddingTop: '12px',
                  paddingBottom: '38px',
                }
              : undefined
          }
        >
          <div
            className="relative mx-auto w-full rounded-[2px] border border-[#969184] transition-transform duration-500 ease-out"
            style={{
              backgroundColor: sheetBg,
              ...(view3D
                ? {
                    transform: 'rotateX(22deg) rotateZ(-2deg) scale(0.96)',
                    boxShadow: '0 22px 0 #706a5c, 0 27px 0 #292620, 0 42px 58px rgba(0,0,0,0.85)',
                  }
                : {
                    boxShadow: 'inset 0 0 40px rgba(45, 38, 26, 0.08)',
                  }),
            }}
          >
            <svg
              viewBox="0 0 1120 680"
              className={`block h-auto w-full select-none ${expanded ? 'max-h-[82vh]' : ''}`}
              role="img"
              aria-label="Bản vẽ mặt bằng kỹ thuật Khu tập thể B3"
            >
              <defs>
                {/* Concrete column diagonal hatch pattern */}
                <pattern id="cad-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#1e2024" strokeWidth="1.5" />
                </pattern>
                {/* Subtle terrazzo tile grid for corridor */}
                <pattern id="cad-tile" width="22" height="22" patternUnits="userSpaceOnUse">
                  <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#c8c3b8" strokeWidth="0.7" />
                </pattern>
                {/* Locked room cross hatch */}
                <pattern id="cad-lock" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                  <line x1="0" y1="0" x2="0" y2="12" stroke="#167a6b" strokeWidth="1.2" strokeOpacity="0.32" />
                </pattern>
                {/* Caution hatch for dark corridor */}
                <pattern id="cad-warn" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="14" stroke="#b82c2c" strokeWidth="1.1" strokeOpacity="0.16" />
                </pattern>
                {/* Subtle engineering paper micro-grid */}
                <pattern id="cad-bg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#d5cfc0" strokeWidth="0.45" strokeOpacity="0.45" />
                </pattern>
              </defs>

              {/* Paper background grid */}
              <rect x="0" y="0" width="1120" height="680" fill="url(#cad-bg-grid)" />

              {/* Outer technical sheet border */}
              <rect x="14" y="14" width="1092" height="652" fill="none" stroke="#5a5e66" strokeWidth="1.2" />
              <rect x="19" y="19" width="1082" height="642" fill="none" stroke="#858990" strokeWidth="0.6" />

              {/* ================= ARCHITECTURAL GRID AXES & DIMENSION LINES ================= */}
              {[
                { x: 115, label: '1' },
                { x: 415, label: '2' },
                { x: 715, label: '3' },
                { x: 1005, label: '4' },
              ].map((axis) => (
                <g key={axis.label}>
                  {/* Vertical dash-dot axis line */}
                  <line
                    x1={axis.x}
                    y1={56}
                    x2={axis.x}
                    y2={618}
                    stroke="#8e949c"
                    strokeWidth="0.7"
                    strokeDasharray="10 4 2 4"
                  />
                  {/* Top bubble */}
                  <circle cx={axis.x} cy={43} r={12} fill={sheetBg} stroke={ink} strokeWidth="1.1" />
                  <text
                    x={axis.x}
                    y={47}
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="'IBM Plex Mono', monospace"
                    fontWeight="700"
                    fill={ink}
                  >
                    {axis.label}
                  </text>
                  {/* Bottom bubble */}
                  <circle cx={axis.x} cy={631} r={12} fill={sheetBg} stroke={ink} strokeWidth="1.1" />
                  <text
                    x={axis.x}
                    y={635}
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="'IBM Plex Mono', monospace"
                    fontWeight="700"
                    fill={ink}
                  >
                    {axis.label}
                  </text>
                </g>
              ))}

              {[
                { y: 125, label: 'C' },
                { y: 355, label: 'B' },
                { y: 565, label: 'A' },
              ].map((axis) => (
                <g key={axis.label}>
                  <line
                    x1={60}
                    y1={axis.y}
                    x2={1055}
                    y2={axis.y}
                    stroke="#8e949c"
                    strokeWidth="0.7"
                    strokeDasharray="10 4 2 4"
                  />
                  {/* Left bubble */}
                  <circle cx={46} cy={axis.y} r={12} fill={sheetBg} stroke={ink} strokeWidth="1.1" />
                  <text
                    x={46}
                    y={axis.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="'IBM Plex Mono', monospace"
                    fontWeight="700"
                    fill={ink}
                  >
                    {axis.label}
                  </text>
                  {/* Right bubble */}
                  <circle cx={1069} cy={axis.y} r={12} fill={sheetBg} stroke={ink} strokeWidth="1.1" />
                  <text
                    x={1069}
                    y={axis.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="'IBM Plex Mono', monospace"
                    fontWeight="700"
                    fill={ink}
                  >
                    {axis.label}
                  </text>
                </g>
              ))}

              {/* Horizontal Top Dimensions */}
              <g stroke={dimLine} strokeWidth="0.8" fill={inkSoft} fontFamily="'IBM Plex Mono', monospace" fontSize="10.5">
                <line x1="115" y1="74" x2="1005" y2="74" />
                <line x1="115" y1="92" x2="1005" y2="92" />
                {[115, 415, 715, 1005].map((x) => (
                  <g key={x}>
                    <line x1={x - 3} y1={95} x2={x + 3} y2={89} stroke={ink} strokeWidth="1.2" />
                    <line x1={x - 3} y1={77} x2={x + 3} y2={71} stroke={ink} strokeWidth="1.2" />
                  </g>
                ))}
                <text x="560" y="69" textAnchor="middle" fontWeight="700">17560</text>
                <text x="265" y="88" textAnchor="middle">6000</text>
                <text x="565" y="88" textAnchor="middle">6000</text>
                <text x="860" y="88" textAnchor="middle">5560</text>
              </g>

              {/* Horizontal Bottom Dimensions */}
              <g stroke={dimLine} strokeWidth="0.8" fill={inkSoft} fontFamily="'IBM Plex Mono', monospace" fontSize="10.5">
                <line x1="115" y1="598" x2="1005" y2="598" />
                {[115, 415, 715, 1005].map((x) => (
                  <line key={x} x1={x - 3} y1={601} x2={x + 3} y2={595} stroke={ink} strokeWidth="1.2" />
                ))}
                <text x="265" y="593" textAnchor="middle">6000</text>
                <text x="565" y="593" textAnchor="middle">6000</text>
                <text x="860" y="593" textAnchor="middle">5560</text>
              </g>

              {/* Vertical Left & Right Dimensions */}
              <g stroke={dimLine} strokeWidth="0.8" fill={inkSoft} fontFamily="'IBM Plex Mono', monospace" fontSize="10.5">
                <line x1="82" y1="125" x2="82" y2="565" />
                {[125, 355, 565].map((y) => (
                  <line key={y} x1={79} y1={y + 3} x2={85} y2={y - 3} stroke={ink} strokeWidth="1.2" />
                ))}
                <text x="74" y="240" textAnchor="middle" transform="rotate(-90 74 240)">4600</text>
                <text x="74" y="460" textAnchor="middle" transform="rotate(-90 74 460)">4200</text>

                <line x1="1032" y1="125" x2="1032" y2="565" />
                {[125, 565].map((y) => (
                  <line key={y} x1={1029} y1={y + 3} x2={1035} y2={y - 3} stroke={ink} strokeWidth="1.2" />
                ))}
                <text x="1044" y="345" textAnchor="middle" fontWeight="700" transform="rotate(90 1044 345)">8800</text>
              </g>

              {/* ================= ROOM BASE FILLS & INTERACTIVE HIGHLIGHTS ================= */}
              {ROOMS.map((room) => {
                const b = ROOM_BOUNDS[room.id];
                const isValidMove = validMoves.includes(room.id);
                const hasActivePawn = Boolean(activePawn && activePawn.roomId === room.id);
                const isLocked = roomState.lockedRoomId === room.id;
                const isDarkHall = room.id === 'hanh_lang' && !isLampOn;
                const isHovered = hoveredRoom === room.id;

                return (
                  <g key={`base-${room.id}`}>
                    {/* White/paper room base */}
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      fill={
                        room.id === 'hanh_lang'
                          ? isLampOn
                            ? '#faf4d4'
                            : '#e8e2d8'
                          : paperTone === 'cad'
                            ? '#fcfbf7'
                            : '#f2ead6'
                      }
                    />
                    {/* Corridor terrazzo tile pattern */}
                    {room.id === 'hanh_lang' && (
                      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="url(#cad-tile)" />
                    )}
                    {/* Broken lamp caution hatching */}
                    {isDarkHall && !isLocked && (
                      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="url(#cad-warn)" />
                    )}
                    {/* Active turn room highlight */}
                    {hasActivePawn && (
                      <rect
                        x={b.x + 4}
                        y={b.y + 4}
                        width={b.w - 8}
                        height={b.h - 8}
                        fill="rgba(200, 162, 42, 0.13)"
                        stroke="#b58d1e"
                        strokeWidth="2"
                        strokeDasharray="6 3"
                      />
                    )}
                    {/* Valid Move teal highlight */}
                    {isValidMove && (
                      <rect
                        x={b.x + 4}
                        y={b.y + 4}
                        width={b.w - 8}
                        height={b.h - 8}
                        fill={isHovered ? 'rgba(22, 138, 120, 0.28)' : 'rgba(22, 138, 120, 0.15)'}
                        stroke="#137868"
                        strokeWidth="2.8"
                        strokeDasharray="8 4"
                      />
                    )}
                    {/* Locked hatch */}
                    {isLocked && (
                      <rect x={b.x + 4} y={b.y + 4} width={b.w - 8} height={b.h - 8} fill="url(#cad-lock)" />
                    )}
                  </g>
                );
              })}

              {/* ================= TOP-DOWN CAD ARCHITECTURAL FURNITURE ================= */}

              {/* 1. PHÒNG 404 (x=115..415, y=125..355) */}
              <g stroke="#595d64" strokeWidth="1.05" fill="none">
                {/* Double bed */}
                <rect x="135" y="185" width="96" height="72" fill="#efeae0" />
                <rect x="135" y="185" width="12" height="72" fill="#d9d2c4" />
                <rect x="150" y="193" width="18" height="24" rx="2" fill="#faf7f0" />
                <rect x="150" y="225" width="18" height="24" rx="2" fill="#faf7f0" />
                <line x1="176" y1="185" x2="176" y2="257" strokeDasharray="3 2" />
                {/* Wardrobe with X panel lines */}
                <rect x="135" y="294" width="102" height="36" fill="#e6dfd2" />
                <line x1="135" y1="294" x2="186" y2="330" strokeWidth="0.7" />
                <line x1="186" y1="294" x2="135" y2="330" strokeWidth="0.7" />
                <line x1="186" y1="294" x2="237" y2="330" strokeWidth="0.7" />
                <line x1="237" y1="294" x2="186" y2="330" strokeWidth="0.7" />
                <text x="186" y="344" textAnchor="middle" fontSize="8" fill="#5e626a" fontFamily="'IBM Plex Mono', monospace" stroke="none">TỦ GỖ</text>
                {/* Table & overturned stool */}
                <rect x="330" y="185" width="60" height="44" fill="#efeae0" />
                <circle cx="348" cy="246" r="10" fill="#faf7f0" />
                <rect x="364" y="242" width="18" height="14" transform="rotate(24 373 249)" fill="#e8e2d8" />
                {/* Iron-barred north window */}
                <rect x="195" y="119" width="90" height="12" fill={sheetBg} stroke={ink} strokeWidth="1.2" />
                <line x1="195" y1="125" x2="285" y2="125" stroke={ink} strokeWidth="0.9" />
              </g>

              {/* 2. HÀNH LANG TỐI (x=415..715, y=125..355) */}
              <g stroke="#595d64" strokeWidth="1.0" fill="none">
                {/* Iron apartment doors along top wall */}
                {[445, 535, 625].map((dx, i) => (
                  <g key={dx}>
                    <rect x={dx} y="121" width="54" height="9" fill="#d8d4cc" stroke={ink} strokeWidth="1" />
                    <text x={dx + 27} y="116" textAnchor="middle" fontSize="8" fill="#686d75" fontFamily="'IBM Plex Mono', monospace" stroke="none">
                      P.40{i + 1}
                    </text>
                  </g>
                ))}
                {/* Fluorescent light fixtures */}
                {[495, 635].map((lx) => (
                  <g key={lx}>
                    <rect
                      x={lx - 26}
                      y={215}
                      width={52}
                      height={9}
                      fill={isLampOn ? '#f5df78' : '#e6c5c5'}
                      stroke={isLampOn ? '#9c7d14' : '#9e2626'}
                      strokeWidth="1.1"
                    />
                    {!isLampOn && (
                      <line x1={lx - 26} y1={215} x2={lx + 26} y2={224} stroke="#9e2626" strokeWidth="1" />
                    )}
                  </g>
                ))}
                {/* Electrical panel */}
                <rect x="678" y="294" width="26" height="44" fill="#e2dfd6" />
                <text x="669" y="319" textAnchor="end" fontSize="8" fill="#5e626a" fontFamily="'IBM Plex Mono', monospace" stroke="none">TỦ ĐIỆN</text>
                {/* Bench */}
                <rect x="442" y="310" width="84" height="20" fill="#ece6da" />
              </g>

              {/* 3. CẦU THANG BỘ (x=715..1005, y=125..355) */}
              <g stroke="#444850" strokeWidth="1.0" fill="none">
                {/* Double flight staircase treads */}
                <rect x="855" y="148" width="126" height="178" fill="#ece9e1" stroke={ink} strokeWidth="1.2" />
                {/* Left & right flights separated by handrail gap */}
                <rect x="914" y="188" width="8" height="138" fill={sheetBg} stroke={ink} strokeWidth="1" />
                {Array.from({ length: 11 }).map((_, idx) => {
                  const ty = 194 + idx * 12;
                  return (
                    <g key={idx}>
                      <line x1="855" y1={ty} x2="914" y2={ty} strokeWidth="0.9" />
                      <line x1="922" y1={ty} x2="981" y2={ty} strokeWidth="0.9" />
                    </g>
                  );
                })}
                {/* Diagonal stair break line */}
                <line x1="855" y1="258" x2="914" y2="236" stroke={ink} strokeWidth="1" />
                {/* Stair direction arrow */}
                <line x1="884" y1="312" x2="884" y2="206" stroke="#2c3038" strokeWidth="1.3" />
                <polyline points="878,214 884,205 890,214" stroke="#2c3038" strokeWidth="1.3" />
                {/* PCCC Fire box */}
                <rect x="735" y="318" width="38" height="18" fill="#f2d6d6" stroke="#9e2626" />
                <text x="754" y="330" textAnchor="middle" fontSize="7.5" fill="#7a1b1b" fontFamily="'IBM Plex Mono', monospace" stroke="none">PCCC</text>
              </g>

              {/* 4. NHÀ KHO CŨ (x=115..415, y=355..565) */}
              <g stroke="#595d64" strokeWidth="1.0" fill="none">
                {/* Storage rack left wall */}
                <rect x="132" y="395" width="32" height="145" fill="#e6e0d4" />
                {[425, 455, 485, 515].map((ry) => (
                  <line key={ry} x1="132" y1={ry} x2="164" y2={ry} strokeWidth="0.8" />
                ))}
                {/* Wooden crates with X */}
                {[
                  { x: 185, y: 495, s: 42 },
                  { x: 232, y: 505, s: 32 },
                  { x: 342, y: 492, s: 46 },
                ].map((c, i) => (
                  <g key={i}>
                    <rect x={c.x} y={c.y} width={c.s} height={c.s} fill="#e8e0cf" />
                    <line x1={c.x} y1={c.y} x2={c.x + c.s} y2={c.y + c.s} strokeWidth="0.7" />
                    <line x1={c.x + c.s} y1={c.y} x2={c.x} y2={c.y + c.s} strokeWidth="0.7" />
                  </g>
                ))}
                {/* Ceramic jars */}
                <circle cx="370" cy="410" r="14" fill="#ebe5d8" />
                <circle cx="370" cy="410" r="7" />
                <circle cx="340" cy="430" r="10" fill="#ebe5d8" />
                {/* Vintage bicycle CAD outline */}
                <line x1="276" y1="538" x2="322" y2="538" stroke={ink} strokeWidth="1.2" />
                <ellipse cx="282" cy="538" rx="9" ry="3" />
                <ellipse cx="316" cy="538" rx="9" ry="3" />
                <line x1="312" y1="528" x2="320" y2="544" stroke={ink} strokeWidth="1" />
                <text x="148" y="553" textAnchor="middle" fontSize="7.5" fill="#5e626a" fontFamily="'IBM Plex Mono', monospace" stroke="none">KỆ ĐỒ</text>
              </g>

              {/* 5. SÂN THƯỢNG (x=415..715, y=355..565) */}
              <g stroke="#595d64" strokeWidth="1.0" fill="none">
                {/* Circular rooftop water tank */}
                <circle cx="645" cy="492" r="42" fill="#e1e6e8" stroke={ink} strokeWidth="1.2" />
                <circle cx="645" cy="492" r="34" strokeDasharray="4 3" />
                <line x1="603" y1="492" x2="687" y2="492" strokeWidth="0.6" />
                <line x1="645" y1="450" x2="645" y2="534" strokeWidth="0.6" />
                <text x="645" y="495" textAnchor="middle" fontSize="8" fill="#323d42" fontFamily="'IBM Plex Mono', monospace" fontWeight="700" stroke="none">BỂ NƯỚC</text>
                {/* Drying wire dashed lines */}
                <line x1="435" y1="430" x2="585" y2="430" strokeDasharray="5 3" stroke="#787d85" />
                <line x1="435" y1="452" x2="585" y2="452" strokeDasharray="5 3" stroke="#787d85" />
                {/* Potted plant rosettes (classic architectural CAD style!) */}
                {[
                  { cx: 446, cy: 534 },
                  { cx: 478, cy: 534 },
                  { cx: 510, cy: 534 },
                ].map((pt, i) => (
                  <g key={i}>
                    <circle cx={pt.cx} cy={pt.cy} r="10" fill="#dfe8dc" stroke="#4f6349" />
                    <path d={`M ${pt.cx - 6} ${pt.cy} L ${pt.cx + 6} ${pt.cy} M ${pt.cx} ${pt.cy - 6} L ${pt.cx} ${pt.cy + 6} M ${pt.cx - 4} ${pt.cy - 4} L ${pt.cx + 4} ${pt.cy + 4}`} stroke="#4f6349" strokeWidth="0.8" />
                  </g>
                ))}
                {/* Small corner incense shrine */}
                <rect x="540" y="526" width="26" height="22" fill="#e8dcd5" stroke="#854238" />
                <text x="553" y="540" textAnchor="middle" fontSize="6.5" fill="#782c24" fontFamily="'IBM Plex Mono', monospace" stroke="none">MIẾU</text>
              </g>

              {/* 6. SẢNH BẢO VỆ (x=715..1005, y=355..565) */}
              <g stroke="#595d64" strokeWidth="1.05" fill="none">
                {/* Guard reception counter & rotary desk */}
                <rect x="752" y="492" width="128" height="32" rx="3" fill="#e9e3d5" stroke={ink} strokeWidth="1.1" />
                <circle cx="776" cy="476" r="10" fill="#faf7f0" />
                <circle cx="816" cy="476" r="10" fill="#faf7f0" />
                <circle cx="856" cy="476" r="10" fill="#faf7f0" />
                <text x="816" y="512" textAnchor="middle" fontSize="8" fill="#3a3d42" fontFamily="'IBM Plex Mono', monospace" fontWeight="700" stroke="none">QUẦY TRỰC</text>
                {/* Key cabinet */}
                <rect x="735" y="408" width="22" height="44" fill="#dfd8c8" />
                <text x="762" y="434" fontSize="7.5" fill="#5e626a" fontFamily="'IBM Plex Mono', monospace" stroke="none">TỦ KHÓA</text>
                {/* Folding iron main gate along right wall (zigzag CAD gate symbol!) */}
                <rect x="998" y="420" width="14" height="92" fill={sheetBg} stroke="none" />
                <polyline
                  points="1005,420 997,432 1011,444 997,456 1011,468 997,480 1011,492 997,504 1005,512"
                  stroke="#8c2020"
                  strokeWidth="1.6"
                  fill="none"
                />
                <text x="992" y="468" textAnchor="end" fontSize="7.5" fill="#8c2020" fontFamily="'IBM Plex Mono', monospace" fontWeight="700" stroke="none">CỔNG XÍCH</text>
              </g>

              {/* ================= THICK STRUCTURAL WALLS & COLUMNS ================= */}
              <g>
                {/* Exterior perimeter walls */}
                <rect x="111" y="121" width="898" height="8" fill={wallFill} />
                <rect x="111" y="561" width="898" height="8" fill={wallFill} />
                <rect x="111" y="121" width="8" height="448" fill={wallFill} />
                <rect x="1001" y="121" width="8" height="448" fill={wallFill} />

                {/* Re-cut exterior openings (window P.404, main gate Sảnh Bảo Vệ) */}
                <rect x="195" y="120" width="90" height="10" fill={sheetBg} stroke={ink} strokeWidth="1" />
                <line x1="195" y1="125" x2="285" y2="125" stroke={ink} strokeWidth="1" />
                <rect x="999" y="420" width="12" height="92" fill={sheetBg} stroke="none" />
                <polyline
                  points="1005,420 998,432 1012,444 998,456 1012,468 998,480 1012,492 998,504 1005,512"
                  stroke="#8c2020"
                  strokeWidth="1.8"
                  fill="none"
                />

                {/* Interior dividing walls */}
                <rect x="411" y="125" width="8" height="440" fill={wallFill} />
                <rect x="711" y="125" width="8" height="440" fill={wallFill} />
                <rect x="115" y="351" width="890" height="8" fill={wallFill} />

                {/* Structural cross-hatched columns at grid intersections */}
                {[115, 415, 715, 1005].map((cx) =>
                  [125, 355, 565].map((cy) => (
                    <rect
                      key={`${cx}-${cy}`}
                      x={cx - 8}
                      y={cy - 8}
                      width="16"
                      height="16"
                      fill="url(#cad-hatch)"
                      stroke={ink}
                      strokeWidth="1.4"
                    />
                  ))
                )}
              </g>

              {/* ================= 90-DEGREE CAD SWING DOORS ON EVERY CONNECTED WALL ================= */}
              <g>
                {/* 1. P.404 <-> Hành Lang Tối (vertical wall x=415, doorway y=268..312) */}
                <rect x="409" y="268" width="12" height="44" fill={sheetBg} />
                <line x1="415" y1="268" x2="459" y2="268" stroke={ink} strokeWidth="1.8" />
                <path d="M 459 268 A 44 44 0 0 1 415 312" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 2. Hành Lang Tối <-> Cầu Thang Bộ (vertical wall x=715, doorway y=220..264) */}
                <rect x="709" y="220" width="12" height="44" fill={sheetBg} />
                <line x1="715" y1="220" x2="759" y2="220" stroke={ink} strokeWidth="1.8" />
                <path d="M 759 220 A 44 44 0 0 1 715 264" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 3. Nhà Kho Cũ <-> Sân Thượng (vertical wall x=415, doorway y=418..462) */}
                <rect x="409" y="418" width="12" height="44" fill={sheetBg} />
                <line x1="415" y1="418" x2="459" y2="418" stroke={ink} strokeWidth="1.8" />
                <path d="M 459 418 A 44 44 0 0 1 415 462" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 4. Sân Thượng <-> Sảnh Bảo Vệ (vertical wall x=715, doorway y=430..474) */}
                <rect x="709" y="430" width="12" height="44" fill={sheetBg} />
                <line x1="715" y1="430" x2="759" y2="430" stroke={ink} strokeWidth="1.8" />
                <path d="M 759 430 A 44 44 0 0 1 715 474" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 5. P.404 <-> Nhà Kho Cũ (horizontal wall y=355, doorway x=290..334) */}
                <rect x="290" y="349" width="44" height="12" fill={sheetBg} />
                <line x1="290" y1="355" x2="290" y2="399" stroke={ink} strokeWidth="1.8" />
                <path d="M 290 399 A 44 44 0 0 0 334 355" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 6. Hành Lang Tối <-> Sân Thượng (horizontal wall y=355, doorway x=545..589) */}
                <rect x="545" y="349" width="44" height="12" fill={sheetBg} />
                <line x1="545" y1="355" x2="545" y2="399" stroke={ink} strokeWidth="1.8" />
                <path d="M 545 399 A 44 44 0 0 0 589 355" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />

                {/* 7. Cầu Thang Bộ <-> Sảnh Bảo Vệ (horizontal wall y=355, doorway x=805..849) */}
                <rect x="805" y="349" width="44" height="12" fill={sheetBg} />
                <line x1="805" y1="355" x2="805" y2="399" stroke={ink} strokeWidth="1.8" />
                <path d="M 805 399 A 44 44 0 0 0 849 355" fill="none" stroke={ink} strokeWidth="0.95" strokeDasharray="3 2" />
              </g>

              {/* ================= SECRET MEP TECHNICAL PIPE SHORTCUT (P.404 <-> Sảnh) ================= */}
              <g>
                {/* Riser shaft box in P.404 corner */}
                <rect x="372" y="138" width="26" height="26" fill="#d8ece8" stroke="#137868" strokeWidth="1.3" />
                <line x1="372" y1="138" x2="398" y2="164" stroke="#137868" strokeWidth="0.9" />
                <line x1="398" y1="138" x2="372" y2="164" stroke="#137868" strokeWidth="0.9" />

                {/* Riser shaft box in Sảnh Bảo Vệ */}
                <rect x="962" y="370" width="26" height="26" fill="#d8ece8" stroke="#137868" strokeWidth="1.3" />
                <line x1="962" y1="370" x2="988" y2="396" stroke="#137868" strokeWidth="0.9" />
                <line x1="988" y1="370" x2="962" y2="396" stroke="#137868" strokeWidth="0.9" />

                {/* Dashed teal technical duct pipe connecting them */}
                <path
                  d="M 398 151 L 415 151 L 690 355 L 975 355 L 975 370"
                  fill="none"
                  stroke="#137868"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
                <rect x="526" y="341" width="150" height="19" rx="2" fill="#e1f2ef" stroke="#137868" strokeWidth="1" />
                <text
                  x="601"
                  y="354"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="'IBM Plex Mono', monospace"
                  fill="#0e5449"
                >
                  ỐNG KỸ THUẬT (404↔SẢNH)
                </text>
              </g>

              {/* ================= ROOM TITLES, AREAS & STATUS TAGS ================= */}
              {ROOMS.map((room) => {
                const b = ROOM_BOUNDS[room.id];
                const isValidMove = validMoves.includes(room.id);
                const isShortcutTarget =
                  isValidMove && Boolean(activePawn && activePawn.roomId === room.shortcut);
                const isLocked = roomState.lockedRoomId === room.id;

                return (
                  <g key={`label-${room.id}`} pointerEvents="none">
                    <text
                      x={b.x + 14}
                      y={b.y + 22}
                      fontSize="9.5"
                      fontFamily="'IBM Plex Mono', monospace"
                      fontWeight="700"
                      fill="#5a6069"
                    >
                      {room.code} · {b.area} · {b.elevation}
                    </text>
                    <text
                      x={b.x + b.w / 2}
                      y={b.titleY + 4}
                      textAnchor="middle"
                      fontSize="18"
                      fontFamily="'Spectral', Georgia, serif"
                      fontWeight="800"
                      fill={isValidMove ? '#0e5c50' : '#181a1e'}
                    >
                      {room.name}
                    </text>

                    {/* Status badges rendered cleanly as architectural stamps */}
                    {isValidMove && (
                      <g>
                        <rect
                          x={b.x + b.w / 2 - 64}
                          y={b.titleY + 12}
                          width={128}
                          height={20}
                          rx="2"
                          fill="#137868"
                        />
                        <text
                          x={b.x + b.w / 2}
                          y={b.titleY + 25}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="'IBM Plex Mono', monospace"
                          fontWeight="700"
                          fill="#ffffff"
                        >
                          {isShortcutTarget ? 'ĐI TẮT ỐNG KT →' : 'CHỌN ĐỂ DI CHUYỂN →'}
                        </text>
                      </g>
                    )}

                    {isLocked && (
                      <g>
                        <rect x={b.x + b.w - 86} y={b.y + 10} width="76" height="17" rx="2" fill="#137868" />
                        <text
                          x={b.x + b.w - 48}
                          y={b.y + 22}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontFamily="'IBM Plex Mono', monospace"
                          fontWeight="700"
                          fill="#eafffb"
                        >
                          KHÓA CHỐT
                        </text>
                      </g>
                    )}

                    {room.id === 'hanh_lang' && (
                      <g>
                        <rect
                          x={b.x + b.w - 86}
                          y={b.y + 10}
                          width="76"
                          height="17"
                          rx="2"
                          fill={isLampOn ? '#8f7217' : '#9e2020'}
                        />
                        <text
                          x={b.x + b.w - 48}
                          y={b.y + 22}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontFamily="'IBM Plex Mono', monospace"
                          fontWeight="700"
                          fill="#ffffff"
                        >
                          {isLampOn ? 'ĐÈN ĐÃ SÁNG' : 'ĐÈN HỎNG'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* ================= CLICKABLE ROOM HIT AREAS ================= */}
              {ROOMS.map((room) => {
                const b = ROOM_BOUNDS[room.id];
                const isValidMove = validMoves.includes(room.id);
                return (
                  <rect
                    key={`hit-${room.id}`}
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    fill="transparent"
                    className={isValidMove ? 'cursor-pointer' : 'cursor-default'}
                    onMouseEnter={() => setHoveredRoom(room.id)}
                    onMouseLeave={() => setHoveredRoom(null)}
                    onClick={() => {
                      if (isValidMove) onMove(room.id);
                    }}
                  />
                );
              })}

              {/* ================= PLAYER PAWN TOKENS (Standing cleanly inside rooms) ================= */}
              {ROOMS.map((room) => {
                const b = ROOM_BOUNDS[room.id];
                const pawnsHere = pawnsByRoom[room.id];
                return pawnsHere.map((cid, idx) => {
                  const ch = CHAR_BY_ID[cid];
                  const p = roomState.pawns[cid]!;
                  const isTurnNow = cid === activeCharId;
                  const off = getPawnOffset(idx, pawnsHere.length);
                  const px = b.pawnAnchor.x + off.dx;
                  const py = b.pawnAnchor.y + off.dy;

                  return (
                    <foreignObject
                      key={cid}
                      x={px - 44}
                      y={py - 30}
                      width={88}
                      height={74}
                      className="pointer-events-none overflow-visible"
                    >
                      <div
                        className={`flex flex-col items-center transition-transform ${
                          isTurnNow ? 'scale-110' : ''
                        } ${p.eliminated ? 'opacity-45 grayscale' : ''}`}
                      >
                        <div
                          className={`relative h-11 w-11 overflow-hidden rounded-full border-[2.5px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                            isTurnNow
                              ? 'border-[#b58712] ring-3 ring-[#d9b23a]'
                              : 'border-[#ffffff]'
                          }`}
                          style={{ backgroundColor: ch.color }}
                        >
                          <CharacterAvatar character={ch} className="h-full w-full" />
                        </div>
                        <span
                          className={`mt-0.5 max-w-[84px] truncate rounded px-1.5 py-[1px] font-mono-dossier text-[9px] font-bold shadow ${
                            p.eliminated ? 'line-through' : ''
                          }`}
                          style={{
                            backgroundColor: isTurnNow ? '#b58712' : ch.color,
                            color: '#ffffff',
                          }}
                        >
                          {ch.name}
                        </span>
                      </div>
                    </foreignObject>
                  );
                });
              })}

              {/* ================= ARCHITECTURAL TITLE BLOCK & COMPASS ================= */}
              <g fontFamily="'IBM Plex Mono', monospace">
                {/* Compass rose at bottom-left */}
                <g transform="translate(115, 636)">
                  <circle cx="0" cy="-2" r="11" fill="none" stroke={ink} strokeWidth="0.9" />
                  <polygon points="0,-13 -4,-1 0,-3 4,-1" fill={ink} />
                  <text x="16" y="2" fontSize="9" fontWeight="700" fill={ink}>BẮC</text>
                </g>

                {/* Title Block right corner */}
                <rect x="760" y="613" width="335" height="44" fill={sheetBg} stroke={ink} strokeWidth="1.2" />
                <line x1="760" y1="635" x2="1095" y2="635" stroke={ink} strokeWidth="0.7" />
                <line x1="948" y1="613" x2="948" y2="657" stroke={ink} strokeWidth="0.7" />
                <text x="770" y="628" fontSize="9.5" fontWeight="700" fill={ink}>
                  KHU TẬP THỂ CŨ B3 · HỒ SƠ GIẢI OAN
                </text>
                <text x="770" y="650" fontSize="8.5" fill={inkSoft}>
                  BẢN VẼ: MẶT BẰNG KỸ THUẬT HIỆN TRƯỜNG
                </text>
                <text x="958" y="628" fontSize="9" fontWeight="700" fill={ink}>
                  TỈ LỆ: 1:100
                </text>
                <text x="958" y="650" fontSize="8.5" fill={inkSoft}>
                  KÝ HIỆU: KT-01
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Sleek Room Preview & Hazard Footer inside map box */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded border border-[#3d3629] bg-[#14120e] px-3 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={ROOM_ARTWORKS[previewRoomId]}
              alt={previewRoom.name}
              referrerPolicy="no-referrer"
              className="h-12 w-16 shrink-0 rounded border border-[#524936] object-cover"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <strong className="font-serif-dossier text-sm text-[#e0ce76]">
                  {previewRoom.name}
                </strong>
                <span className="font-mono-dossier text-[10px] text-[#9c947d]">
                  {previewRoom.code} · {previewRoom.floorLabel}
                </span>
              </div>
              <p className="truncate text-xs text-[#c4bba1]">{previewRoom.hazard}</p>
            </div>
          </div>
          <div className="font-mono-dossier text-[10px] text-[#8ad1c3]">
            Rê chuột lên phòng bất kỳ để xem nhanh ảnh hiện trường & quy tắc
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
                ? 'Chọn một phòng viền xanh trên bản vẽ CAD để di chuyển hoặc ở lại'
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
                {isActiveCharTraitor && (
                  <button
                    type="button"
                    disabled={activePawn.sabotageCooldown > 0}
                    onClick={onSabotage}
                    className="inline-flex items-center gap-1.5 rounded border border-[#d93636] bg-[#591616] px-3.5 py-2 text-xs font-semibold text-[#ffe4e4] hover:bg-[#781d1d] disabled:opacity-40 whitespace-nowrap"
                  >
                    <Skull className="h-3.5 w-3.5" />
                    {activePawn.sabotageCooldown > 0
                      ? `Gieo oán (${activePawn.sabotageCooldown})`
                      : 'Gieo oán (+1)'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAccusation}
                  className="inline-flex items-center gap-1.5 rounded border border-[#d93636] bg-[#6e1717] px-3.5 py-2 text-xs font-bold text-[#ffecec] hover:bg-[#8c1d1d] whitespace-nowrap"
                >
                  Kết luận giải oan
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
