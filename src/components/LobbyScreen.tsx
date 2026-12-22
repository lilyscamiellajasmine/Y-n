import React, { useState } from 'react';
import { Copy, Check, Users, Bot, Play, ArrowLeft, BookOpen } from 'lucide-react';
import {
  CHARACTERS,
  CharacterId,
  GameMode,
  MODE_DESCRIPTIONS,
  PublicRoomState,
} from '../../shared/gameData';
import { CHARACTER_STORIES } from '../../shared/motives';
import { CharacterAvatar } from './CharacterAvatar';

interface LobbyScreenProps {
  connected: boolean;
  roomState: PublicRoomState | null;
  defaultRoomCode: string;
  errorMsg: string | null;
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  onSetMode: (mode: GameMode) => void;
  onSetCharCount: (count: 4 | 5 | 6 | 7 | 8) => void;
  onAddBots: () => void;
  onRemoveBots: () => void;
  onDraftChar: (charId: CharacterId) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onOpenRules: () => void;
  onOpenIntroStory: () => void;
}

const LOBBY_BG = '/src/assets/images/khu_tap_the_lobby_bg_1797862990092.jpg';

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  connected,
  roomState,
  defaultRoomCode,
  errorMsg,
  onCreateRoom,
  onJoinRoom,
  onSetMode,
  onSetCharCount,
  onAddBots,
  onRemoveBots,
  onDraftChar,
  onStartGame,
  onLeaveRoom,
  onOpenRules,
  onOpenIntroStory,
}) => {
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem('kttc_player_name') || '';
    } catch {
      return '';
    }
  });
  const [joinCode, setJoinCode] = useState<string>(defaultRoomCode);
  const [copied, setCopied] = useState(false);

  const saveName = (name: string) => {
    setPlayerName(name);
    try {
      localStorage.setItem('kttc_player_name', name);
    } catch {
      // ignore storage errors
    }
  };

  const handleCopyInvite = () => {
    if (!roomState) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomState.roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const isHost = roomState ? roomState.hostId === roomState.viewerPlayerId : false;
  const hasBots = roomState ? roomState.players.some((p) => p.isBot) : false;
  const modeCfg = roomState ? MODE_DESCRIPTIONS[roomState.mode] : null;
  const viewerPlayer = roomState?.players.find((p) => p.id === roomState.viewerPlayerId);
  const maxPlayers = roomState
    ? roomState.mode === '4-6P'
      ? roomState.targetCharCount
      : 2
    : 4;
  const perPlayer = roomState
    ? roomState.mode === '4-6P'
      ? 1
      : roomState.targetCharCount === 6
        ? 3
        : 2
    : 1;

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: `url('${LOBBY_BG}')` }}
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#14130f]/80 via-[#14130f]/78 to-[#0e0d0a]/95" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <header className="mb-7 text-center">
          <div className="mb-2.5 flex items-center justify-center gap-4">
            <span className="stamp-dossier text-[11px]">Hồ Sơ Mật · Khu B3</span>
          </div>
          <h1
            className="font-serif-dossier text-4xl font-extrabold tracking-wide text-[#c8b653] sm:text-5xl"
            style={{ textWrap: 'balance', textShadow: '0 4px 18px rgba(0,0,0,0.85)' }}
          >
            Khu Tập Thể Cũ
          </h1>
          <p className="mt-2 font-serif-dossier text-base italic text-[#c4bba1] sm:text-lg">
            12 cư dân, 4–6 nghi phạm mỗi ván — Nạn nhân và động cơ thay đổi hoàn toàn theo từng lượt chơi
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-mono-dossier text-[#aca389]">
            <span>{connected ? 'Đã kết nối máy chủ' : 'Đang kết nối...'}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenIntroStory}
              className="inline-flex items-center gap-1.5 text-[#84d9c9] underline-offset-4 hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Đọc cốt truyện Khu B3
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 text-[#c8b653] underline-offset-4 hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Đọc luật chơi
            </button>
          </div>
        </header>

        {errorMsg && (
          <div
            role="alert"
            className="mx-auto mb-5 max-w-2xl rounded border border-[#d93636] bg-[#3a1212]/90 px-4 py-3 text-center font-mono-dossier text-xs text-[#ffd4d4]"
          >
            {errorMsg}
          </div>
        )}

        {!roomState ? (
          <div className="concrete-surface animate-dossier-in mx-auto max-w-[680px] rounded p-6 sm:p-7">
            <div className="mb-6">
              <label
                htmlFor="player-name"
                className="block font-mono-dossier text-xs font-semibold tracking-wider text-[#c4bba1]"
              >
                Tên cư dân của bạn
              </label>
              <input
                id="player-name"
                type="text"
                maxLength={16}
                value={playerName}
                onChange={(e) => saveName(e.target.value)}
                placeholder="VD: Minh, Lan, Hùng..."
                className="mt-2 w-full rounded border border-[#524936] bg-[#16140f] px-3.5 py-2.5 text-sm text-[#e8e0c9] placeholder-[#787059] focus:border-[#c8b653]"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded border border-[#4a4231] bg-[#1b1913]/90 p-5">
                <div>
                  <h2 className="font-serif-dossier text-xl font-bold text-[#c8b653]">
                    Tạo Phòng Mới
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#b8af96]">
                    Mở mã phòng 4 ký tự, chọn 4–8 nhân vật từ 16 cư dân trên 4 tầng khu B3 và thêm Bot AI nếu muốn thử ngay.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!connected}
                  onClick={() => onCreateRoom(playerName || 'Chủ nhà')}
                  className="mt-5 w-full rounded border border-[#c8b653] bg-[#665826] px-4 py-2.5 text-xs font-semibold text-[#fffbe8] transition-colors hover:bg-[#7d6c2f] disabled:opacity-45 whitespace-nowrap"
                >
                  Tạo phòng tập thể
                </button>
              </div>

              <div className="flex flex-col justify-between rounded border border-[#4a4231] bg-[#1b1913]/90 p-5">
                <div>
                  <h2 className="font-serif-dossier text-xl font-bold text-[#7ec4b7]">
                    Vào Phòng Có Sẵn
                  </h2>
                  <label
                    htmlFor="room-code-input"
                    className="mt-2 block text-xs font-mono-dossier text-[#a59d84]"
                  >
                    Mã phòng 4 ký tự
                  </label>
                  <input
                    id="room-code-input"
                    type="text"
                    maxLength={4}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="ABCD"
                    className="mt-1.5 w-full rounded border border-[#524936] bg-[#16140f] px-3.5 py-2 text-center font-mono-dossier text-base font-bold tracking-[0.3em] text-[#e8e0c9] uppercase placeholder-[#665f4c] focus:border-[#5ea396]"
                  />
                </div>
                <button
                  type="button"
                  disabled={!connected || joinCode.trim().length < 4}
                  onClick={() => onJoinRoom(joinCode, playerName || 'Khách')}
                  className="mt-4 w-full rounded border border-[#5ea396] bg-[#1f4d45] px-4 py-2.5 text-xs font-semibold text-[#e6fffb] transition-colors hover:bg-[#29665b] disabled:opacity-45 whitespace-nowrap"
                >
                  Kết nối vào phòng
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-dossier-in space-y-5">
            {/* Room header bar */}
            <div className="concrete-surface flex flex-col justify-between gap-4 rounded p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onLeaveRoom}
                  className="inline-flex items-center gap-1.5 rounded border border-[#4a4231] bg-[#242119] px-3 py-2 text-xs text-[#c8bfa6] hover:border-[#c8b653] whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Rời phòng
                </button>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono-dossier text-xs text-[#a59d84]">Mã phòng:</span>
                  <strong className="font-mono-dossier text-2xl font-bold tracking-[0.22em] text-[#c8b653]">
                    {roomState.roomCode}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 rounded border border-[#524936] bg-[#2b271e] px-3 py-2 text-xs text-[#e8e0c9] hover:border-[#c8b653] whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#7ec4b7]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Đã sao chép' : 'Copy link mời'}
                </button>
              </div>

              {isHost ? (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Chọn chế độ chơi"
                    value={roomState.mode}
                    onChange={(e) => onSetMode(e.target.value as GameMode)}
                    className="rounded border border-[#524936] bg-[#191712] px-2.5 py-2 text-xs text-[#e8e0c9] focus:border-[#c8b653]"
                  >
                    {(Object.keys(MODE_DESCRIPTIONS) as GameMode[]).map((m) => (
                      <option key={m} value={m}>
                        {MODE_DESCRIPTIONS[m].label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Số nhân vật mỗi ván"
                    value={roomState.targetCharCount}
                    onChange={(e) => onSetCharCount(Number(e.target.value) as 4 | 5 | 6 | 7 | 8)}
                    className="rounded border border-[#524936] bg-[#191712] px-2.5 py-2 text-xs text-[#e8e0c9] focus:border-[#c8b653]"
                  >
                    <option value={4}>4 nhân vật / ván</option>
                    {roomState.mode === '4-6P' && <option value={5}>5 nhân vật / ván</option>}
                    <option value={6}>6 nhân vật / ván</option>
                    {roomState.mode === '4-6P' && <option value={7}>7 nhân vật / ván</option>}
                    {roomState.mode === '4-6P' && <option value={8}>8 nhân vật / ván</option>}
                  </select>

                  {hasBots ? (
                    <button
                      type="button"
                      onClick={onRemoveBots}
                      className="rounded border border-[#524936] bg-[#2b271e] px-3 py-2 text-xs text-[#d4cbb3] hover:border-[#c8b653] whitespace-nowrap"
                    >
                      Gỡ Bot AI
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onAddBots}
                      className="inline-flex items-center gap-1.5 rounded border border-[#5ea396] bg-[#1f4d45] px-3 py-2 text-xs font-semibold text-[#e6fffb] hover:bg-[#29665b] whitespace-nowrap"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Thêm Bot AI
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onStartGame}
                    className="inline-flex items-center gap-1.5 rounded border border-[#d93636] bg-[#6e1717] px-4 py-2 text-xs font-bold text-[#ffecec] hover:bg-[#8c1d1d] whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Bắt đầu ván
                  </button>
                </div>
              ) : (
                <div className="font-mono-dossier text-xs text-[#c4bba1]">
                  Đang chờ chủ phòng bắt đầu ({roomState.targetCharCount} nhân vật · {modeCfg?.label})
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Players List */}
              <section className="concrete-surface rounded p-5 lg:col-span-4">
                <div className="mb-4 flex items-center justify-between border-b border-[#3f382a] pb-2.5">
                  <h2 className="flex items-center gap-2 font-serif-dossier text-lg font-bold text-[#c8b653]">
                    <Users className="h-4 w-4" />
                    Danh sách người chơi
                  </h2>
                  <span className="font-mono-dossier text-xs text-[#aca389]">
                    {roomState.players.length} / {maxPlayers}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {roomState.players.map((p) => {
                    const isMe = p.id === roomState.viewerPlayerId;
                    const charNames = p.draftedChars
                      .map((cid) => CHARACTERS.find((c) => c.id === cid)?.name)
                      .filter(Boolean)
                      .join(', ');
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded border border-[#3f382a] bg-[#181611] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate font-serif-dossier text-base font-bold text-[#e8e0c9]">
                            {p.name}
                            {isMe && (
                              <span className="ml-2 font-mono-dossier text-[11px] font-normal text-[#7ec4b7]">
                                (bạn)
                              </span>
                            )}
                          </div>
                          <div className="truncate font-mono-dossier text-[11px] text-[#aca389]">
                            {p.isHost ? 'Chủ phòng' : p.isBot ? 'Bot AI' : 'Cư dân'}
                            <span aria-hidden="true"> · </span>
                            {charNames || 'Chưa chọn vai'}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono-dossier text-[11px] text-[#c8bfa6]">
                          {p.isBot ? 'Sẵn sàng' : p.connected ? 'Trực tuyến' : 'Mất kết nối'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-2 border-t border-dashed border-[#3f382a] pt-3 text-sm leading-relaxed text-[#b8af96]">
                  <p>{modeCfg?.desc}</p>
                  <p className="font-mono-dossier text-xs text-[#e0b8b8]">
                    Còn lại {CHARACTERS.length - roomState.targetCharCount} nhân vật không được chọn → ngẫu nhiên chọn 1 làm Nạn Nhân khi bắt đầu!
                  </p>
                  <p className="font-mono-dossier text-[11px] text-[#d9c97a]">
                    {roomState.mode === '4-6P'
                      ? roomState.targetCharCount >= 8
                        ? 'Oán Khí tối đa 28 · 2 Vong Nhập, Bà Đồng, Yếu Vía, Thám Tử, Pháp Sư & Cư Dân · 2 nghi phạm'
                        : roomState.targetCharCount === 7
                          ? 'Oán Khí tối đa 24 · 2 Vong Nhập, Bà Đồng, Yếu Vía & Cư Dân · 2 nghi phạm'
                          : roomState.targetCharCount === 6
                            ? 'Oán Khí tối đa 24 · 1 Vong Nhập, Bà Đồng, Yếu Vía & Cư Dân · 2 nghi phạm'
                            : 'Oán Khí tối đa 20 · Chỉ có Vong Nhập & Cư Dân · 1 nghi phạm'
                      : roomState.targetCharCount >= 6
                        ? 'Oán Khí tối đa 24 · 2 nghi phạm (có Đồng Phạm)'
                        : 'Oán Khí tối đa 20 · 1 nghi phạm'}
                  </p>
                </div>
              </section>

              {/* 16-Character Draft Grid */}
              <section className="concrete-surface rounded p-5 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#3f382a] pb-2.5">
                  <h2 className="font-serif-dossier text-lg font-bold text-[#c8b653]">
                    Danh sách {CHARACTERS.length} cư dân Khu B3
                  </h2>
                  <span className="font-mono-dossier text-xs text-[#7ec4b7]">
                    Mỗi người chọn {perPlayer} nhân vật · Bạn đang chọn:{' '}
                    {viewerPlayer?.draftedChars.length || 0}/{perPlayer}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {CHARACTERS.map((ch) => {
                    const owner = roomState.players.find((p) => p.draftedChars.includes(ch.id));
                    const isMine = owner?.id === roomState.viewerPlayerId;
                    const takenByHuman = Boolean(owner && !owner.isBot && !isMine);
                    const profile = CHARACTER_STORIES[ch.id];

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={takenByHuman}
                        title={profile.bio}
                        onClick={() => onDraftChar(ch.id)}
                        className={`flex items-start gap-2.5 rounded border p-2.5 text-left transition-all ${
                          isMine
                            ? 'border-[#5ea396] bg-[#1b3a34]/75'
                            : takenByHuman
                              ? 'cursor-not-allowed border-[#3d3629] bg-[#191712]/60 opacity-60'
                              : 'border-[#4a4231] bg-[#1d1a14] hover:border-[#c8b653]'
                        }`}
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded border-2 border-[#7d6e4e] bg-[#14120e] shadow-md sm:h-24 sm:w-24">
                          <CharacterAvatar character={ch} className="h-full w-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-serif-dossier text-base font-bold text-[#e8e0c9]">
                            {ch.name}
                          </div>
                          <div className="truncate font-mono-dossier text-[10px] text-[#c8b653]">
                            {ch.household} · {ch.apartment}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#d4cbb3]">
                            {ch.relationSummary}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between gap-1 font-mono-dossier text-[10px]">
                            <span className="truncate text-[#8ad1c3]">
                              {isMine
                                ? 'Bạn đang chọn'
                                : owner
                                  ? `Giữ bởi ${owner.name}`
                                  : 'Có thể làm Nạn nhân'}
                            </span>
                            <span className="shrink-0 text-[#a59d84]">{ch.abilityName}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
