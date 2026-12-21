import React, { useEffect, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import {
  CARD_BY_ID,
  CHAR_BY_ID,
  PublicRoomState,
  ROOM_BY_ID,
  ROOM_CARDS,
  WEAPON_CARDS,
} from '../../shared/gameData';
import { CharacterAvatar } from './CharacterAvatar';

interface SuggestionModalProps {
  open: boolean;
  roomState: PublicRoomState;
  onClose: () => void;
  onSubmit: (suspectCardId: string, weaponCardId: string) => void;
}

export const SuggestionModal: React.FC<SuggestionModalProps> = ({
  open,
  roomState,
  onClose,
  onSubmit,
}) => {
  const suspects = roomState.activeSuspectCards;
  const [suspect, setSuspect] = useState(suspects[0]?.id || '');
  const [weapon, setWeapon] = useState(WEAPON_CARDS[0].id);

  useEffect(() => {
    if (open && suspects.length > 0 && !suspects.some((s) => s.id === suspect)) {
      setSuspect(suspects[0].id);
    }
  }, [open, suspects, suspect]);

  if (!open) return null;
  const activeChar = roomState.turnOrder[roomState.currentTurnIdx];
  const currentRoom =
    activeChar && roomState.pawns[activeChar]
      ? ROOM_BY_ID[roomState.pawns[activeChar]!.roomId]
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="paper-surface animate-dossier-in w-full max-w-md rounded p-6">
        <div className="mb-3 flex items-center justify-between border-b border-[#8a7c58] pb-2">
          <h2 className="font-serif-dossier text-xl font-bold text-[#8c1b1b]">
            Lập giả thuyết tại {currentRoom?.name}
          </h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="rounded p-1 text-[#524a38] hover:bg-[#c5b890]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-sm text-[#3d3629]">
          Nạn nhân vụ án là <strong>{roomState.victim?.name}</strong>. Hãy chọn 1 trong{' '}
          {suspects.length} nghi phạm có mặt đêm nay và hung khí để đối chất.
        </p>

        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#4a4231]">
              Nghi phạm ({suspects.length} cư dân ván này)
            </label>
            <select
              value={suspect}
              onChange={(e) => setSuspect(e.target.value)}
              className="w-full rounded border border-[#7d6f4e] bg-[#f4ebd0] px-3 py-2 text-sm text-[#1d1a14]"
            >
              {suspects.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.detail}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#4a4231]">
              Hung khí nghi ngờ
            </label>
            <select
              value={weapon}
              onChange={(e) => setWeapon(e.target.value)}
              className="w-full rounded border border-[#7d6f4e] bg-[#f4ebd0] px-3 py-2 text-sm text-[#1d1a14]"
            >
              {WEAPON_CARDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.detail}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded border border-[#8a7c58] bg-[#e6dcc0] px-3 py-2 text-xs font-mono-dossier text-[#3d3629]">
            Hiện trường cố định theo vị trí: <strong>{currentRoom?.name}</strong>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#7d6f4e] bg-[#e2d7b8] px-4 py-2 text-xs font-semibold text-[#2e291e] hover:bg-[#d6c9a5]"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmit(suspect, weapon);
              onClose();
            }}
            className="rounded border border-[#6e1717] bg-[#8c1b1b] px-4 py-2 text-xs font-bold text-[#fff5f5] hover:bg-[#a62121]"
          >
            Gửi giả thuyết
          </button>
        </div>
      </div>
    </div>
  );
};

interface AccusationModalProps {
  open: boolean;
  roomState: PublicRoomState;
  onClose: () => void;
  onSubmit: (suspectCardId: string, weaponCardId: string, roomCardId: string) => void;
}

export const AccusationModal: React.FC<AccusationModalProps> = ({
  open,
  roomState,
  onClose,
  onSubmit,
}) => {
  const suspects = roomState.activeSuspectCards;
  const [suspect, setSuspect] = useState(suspects[0]?.id || '');
  const [weapon, setWeapon] = useState(WEAPON_CARDS[0].id);
  const [room, setRoom] = useState(ROOM_CARDS[0].id);

  useEffect(() => {
    if (open && suspects.length > 0 && !suspects.some((s) => s.id === suspect)) {
      setSuspect(suspects[0].id);
    }
  }, [open, suspects, suspect]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="traitor-surface animate-dossier-in w-full max-w-md rounded p-6">
        <div className="mb-3 flex items-center justify-between border-b border-[#6b2626] pb-2">
          <h2 className="font-serif-dossier text-xl font-bold text-[#ff9b9b]">
            Kết luận giải oan (Buộc tội cuối)
          </h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="rounded p-1 text-[#d4a5a5] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-sm text-[#e8cccc]">
          Ai đã sát hại <strong>{roomState.victim?.name}</strong>? Đúng cả 3 yếu tố: <strong>Cư Dân thắng ngay!</strong> Nếu sai: nhân vật này bị loại và Thanh Oán Khí tăng thêm <strong>+2</strong>.
        </p>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#f0b4b4]">
              Hung thủ thực sự
            </label>
            <select
              value={suspect}
              onChange={(e) => setSuspect(e.target.value)}
              className="w-full rounded border border-[#7d3232] bg-[#190c0c] px-3 py-2 text-sm text-[#ffe8e8]"
            >
              {suspects.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#f0b4b4]">
              Hung khí gây án
            </label>
            <select
              value={weapon}
              onChange={(e) => setWeapon(e.target.value)}
              className="w-full rounded border border-[#7d3232] bg-[#190c0c] px-3 py-2 text-sm text-[#ffe8e8]"
            >
              {WEAPON_CARDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#f0b4b4]">
              Hiện trường vụ án
            </label>
            <select
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full rounded border border-[#7d3232] bg-[#190c0c] px-3 py-2 text-sm text-[#ffe8e8]"
            >
              {ROOM_CARDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#6e3a3a] bg-[#2e1414] px-4 py-2 text-xs font-semibold text-[#e6c5c5] hover:bg-[#3d1c1c]"
          >
            Xem xét lại
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmit(suspect, weapon, room);
              onClose();
            }}
            className="rounded border border-[#ff6b6b] bg-[#9e1b1b] px-4 py-2 text-xs font-bold text-white hover:bg-[#bd2424]"
          >
            Đóng dấu kết luận
          </button>
        </div>
      </div>
    </div>
  );
};

interface DisproveModalProps {
  roomState: PublicRoomState;
  onRespond: (cardId: string | null, fakeNoCard?: boolean) => void;
}

export const DisproveModal: React.FC<DisproveModalProps> = ({ roomState, onRespond }) => {
  const sug = roomState.suggestion;
  if (!sug || roomState.turnStage !== 'DISPROVE' || !sug.pendingResponderCharId) return null;

  const responderPawn = roomState.pawns[sug.pendingResponderCharId];
  if (!responderPawn || responderPawn.ownerId !== roomState.viewerPlayerId) return null;

  const matches = (sug.matchingCardIdsForMe || []).map((id) => CARD_BY_ID[id]).filter(Boolean);
  const canFake = roomState.viewerIsTraitor && !responderPawn.fakeDisproveUsed;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="paper-surface animate-dossier-in w-full max-w-md rounded p-6">
        <h2 className="mb-2 border-b border-[#8a7c58] pb-2 font-serif-dossier text-xl font-bold text-[#8c1b1b]">
          Bác bỏ giả thuyết của {CHAR_BY_ID[sug.askerCharId].name}
        </h2>
        <p className="mb-4 text-sm text-[#3b3428]">
          Giả thuyết nêu ra:{' '}
          <strong>
            {CARD_BY_ID[sug.suspectCardId]?.name} · {CARD_BY_ID[sug.weaponCardId]?.name} ·{' '}
            {CARD_BY_ID[sug.roomCardId]?.name}
          </strong>
          . Hãy chọn 1 lá bài khớp để đưa bí mật cho {CHAR_BY_ID[sug.askerCharId].name}.
        </p>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {matches.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onRespond(card.id)}
              className="rounded border-2 border-[#756646] bg-[#f2e8cd] p-3 text-left transition-colors hover:border-[#8c1b1b] hover:bg-[#fff6dc]"
            >
              <div className="font-mono-dossier text-[10px] font-bold text-[#6e6042]">
                Đưa bí mật lá này
              </div>
              <div className="mt-0.5 font-serif-dossier text-base font-bold text-[#1d1a14]">
                {card.name}
              </div>
            </button>
          ))}
        </div>

        {canFake && (
          <div className="mt-4 border-t border-dashed border-[#8a7c58] pt-3">
            <button
              type="button"
              onClick={() => onRespond(null, true)}
              className="w-full rounded border border-[#9e1b1b] bg-[#4a1212] px-4 py-2 text-xs font-semibold text-[#ffd9d9] hover:bg-[#661919]"
            >
              Dùng mưu Vong Nhập: Giả vờ không có bài (1 lần/ván)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface RevealDisproveModalProps {
  roomState: PublicRoomState;
  onAck: () => void;
}

export const RevealDisproveModal: React.FC<RevealDisproveModalProps> = ({ roomState, onAck }) => {
  const sug = roomState.suggestion;
  if (!sug || roomState.turnStage !== 'DONE' || sug.askerOwnerId !== roomState.viewerPlayerId) {
    return null;
  }

  const reveal = roomState.viewerRevealedDisprove;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="paper-surface animate-dossier-in w-full max-w-sm rounded p-6 text-center">
        <div className="stamp-dossier mb-3 text-xs">
          {reveal ? 'Manh mối mật' : 'Không ai bác bỏ'}
        </div>
        {reveal ? (
          <>
            <p className="text-sm text-[#3d3629]">
              <strong>{CHAR_BY_ID[reveal.fromCharId].name}</strong> đã kín đáo đưa cho bạn xem lá bài này:
            </p>
            <div className="mx-auto my-4 max-w-[240px] rounded border-2 border-[#8c1b1b] bg-[#f5ecd2] p-4 shadow-md">
              <div className="font-mono-dossier text-[11px] font-semibold text-[#665b41]">
                {reveal.card.category === 'SUSPECT'
                  ? 'Nghi phạm (Loại trừ)'
                  : reveal.card.category === 'WEAPON'
                    ? 'Hung khí (Loại trừ)'
                    : 'Hiện trường (Loại trừ)'}
              </div>
              <div className="mt-1 font-serif-dossier text-2xl font-bold text-[#1d1a14]">
                {reveal.card.name}
              </div>
            </div>
            <p className="mb-4 text-xs text-[#59503d]">
              Lá bài này đã được tự động đánh dấu loại trừ trong Sổ tay suy luận của bạn.
            </p>
          </>
        ) : (
          <p className="my-4 text-sm leading-relaxed text-[#3d3629]">
            Không một cư dân nào có thể bác bỏ giả thuyết{' '}
            <strong>
              {CARD_BY_ID[sug.suspectCardId]?.name} · {CARD_BY_ID[sug.weaponCardId]?.name} ·{' '}
              {CARD_BY_ID[sug.roomCardId]?.name}
            </strong>
            . Có thể bạn đã chạm rất gần sự thật (hoặc Vong Nhập vừa nói dối).
          </p>
        )}

        <button
          type="button"
          onClick={onAck}
          className="w-full rounded border border-[#1f4d45] bg-[#1f4d45] px-4 py-2.5 text-xs font-bold text-[#e6fffb] hover:bg-[#29665b]"
        >
          Đã ghi nhớ · Kết thúc lượt
        </button>
      </div>
    </div>
  );
};

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="paper-surface animate-dossier-in max-h-[88vh] w-full max-w-xl overflow-y-auto rounded p-6">
        <div className="mb-3 flex items-center justify-between border-b border-[#8a7c58] pb-2">
          <h2 className="font-serif-dossier text-2xl font-bold text-[#8c1b1b]">
            Luật chơi Khu Tập Thể Cũ
          </h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="rounded p-1 text-[#524a38] hover:bg-[#c5b890]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#2b251b]">
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              1. 12 cư dân & Cơ chế Nạn Nhân / Động Cơ động
            </h3>
            <p>
              Mỗi ván chọn từ <strong>4 đến 6 nhân vật</strong> tham gia. Trong số các nhân vật{' '}
              <strong>không được chọn</strong>, hệ thống chọn ngẫu nhiên 1 người làm{' '}
              <strong>Nạn Nhân</strong>. Hung thủ luôn là 1 trong các nhân vật đang chơi, với{' '}
              <strong>động cơ gây án riêng</strong> gắn trực tiếp với Nạn Nhân đó (ân oán nhà đất, phản bội, tống tiền, diệt khẩu...).
            </p>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              2. Vai trò ẩn (Vong Nhập)
            </h3>
            <p>
              Trong chế độ <strong>4–6 Người</strong> hoặc <strong>2 Người Đối Kháng</strong>, 1 người bí mật là{' '}
              <strong>Vong Nhập</strong> — nhìn thấy trước Hung thủ, Hung khí, Hiện trường và Động cơ trong Ngăn kéo bí mật để đánh lạc hướng tới khi Oán Khí chạm 10.
            </p>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              3. Bản vẽ 2D & Mô hình 3D
            </h3>
            <p>
              Các phòng nối liền nhau qua ô cửa màu vàng trên tường chung, riêng <strong>Phòng 404</strong> và <strong>Sảnh Bảo Vệ</strong> có đường ống kỹ thuật đi tắt. Bạn có thể chuyển đổi qua lại giữa <strong>2D Bản vẽ</strong> và <strong>3D Mô hình</strong> ở góc trên bản đồ.
            </p>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              4. Quy tắc chung cư & Oán Khí
            </h3>
            <ul className="ml-4 list-disc space-y-1">
              <li>Kết thúc lượt khi đứng một mình tại Phòng 404: <strong>+1 Oán Khí</strong>.</li>
              <li>Đứng tại Hành Lang Tối khi đèn huỳnh quang chưa sửa: <strong>+1 Oán Khí</strong>.</li>
              <li>Khi Oán Khí từ 5 trở lên, ở lại phòng cũ 2 lượt liên tiếp: <strong>+1 Oán Khí</strong>.</li>
              <li>Kết luận giải oan sai: nhân vật bị loại và <strong>+2 Oán Khí</strong>.</li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#8c1b1b] bg-[#8c1b1b] px-5 py-2 text-xs font-bold text-[#fff5f5] hover:bg-[#a62121]"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  roomState: PublicRoomState;
  onRestartLobby: () => void;
  onLeaveRoom: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  roomState,
  onRestartLobby,
  onLeaveRoom,
}) => {
  const info = roomState.gameOver;
  if (!info || roomState.phase !== 'GAME_OVER') return null;

  const isHost = roomState.hostId === roomState.viewerPlayerId;
  const civiliansWon = info.winner === 'CIVILIANS';
  const victimDef = CHAR_BY_ID[info.victim.charId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-4">
      <div className="paper-surface animate-dossier-in max-h-[92vh] w-full max-w-xl overflow-y-auto rounded p-6 text-center">
        <div className={`stamp-dossier mb-3 text-sm ${civiliansWon ? 'stamp-teal' : ''}`}>
          {civiliansWon ? 'Đã giải oan thành công' : 'Oán khí nuốt chửng'}
        </div>

        <h2 className="font-serif-dossier text-2xl font-extrabold text-[#1d1a14]">
          {civiliansWon
            ? 'Cư dân chiến thắng'
            : info.winner === 'TRAITOR'
              ? 'Vong Nhập chiến thắng'
              : 'Khu tập thể thất thủ'}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#3d3629]">{info.reason}</p>

        {/* Victim & Motive Dossier */}
        <div className="my-4 rounded border border-[#8a7c58] bg-[#ebe1c4] p-4 text-left">
          <div className="flex items-center gap-3 border-b border-dashed border-[#9c8e6b] pb-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#8c1b1b] grayscale">
              <CharacterAvatar character={victimDef} className="h-full w-full" />
            </div>
            <div>
              <div className="font-mono-dossier text-[10px] font-bold text-[#8c1b1b]">
                Nạn nhân vụ án
              </div>
              <div className="font-serif-dossier text-base font-bold text-[#1d1a14]">
                {info.victim.name} ({info.victim.fullName})
              </div>
              <div className="text-xs text-[#524938]">{info.victim.bio}</div>
            </div>
          </div>

          <div className="mt-3">
            <div className="font-mono-dossier text-[11px] font-bold text-[#8c1b1b]">
              Động cơ gây án · {info.motive.title}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[#241f16]">
              {info.motive.detail}
            </p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2.5 text-left">
          <div className="rounded border border-[#8a7c58] bg-[#f0e7cb] p-3">
            <div className="font-mono-dossier text-[10px] font-bold text-[#665b41]">Hung thủ</div>
            <div className="mt-1 font-serif-dossier text-sm font-bold text-[#1d1a14]">
              {info.solution.suspect.name}
            </div>
          </div>
          <div className="rounded border border-[#8a7c58] bg-[#f0e7cb] p-3">
            <div className="font-mono-dossier text-[10px] font-bold text-[#665b41]">Hung khí</div>
            <div className="mt-1 font-serif-dossier text-sm font-bold text-[#1d1a14]">
              {info.solution.weapon.name}
            </div>
          </div>
          <div className="rounded border border-[#8a7c58] bg-[#f0e7cb] p-3">
            <div className="font-mono-dossier text-[10px] font-bold text-[#665b41]">Hiện trường</div>
            <div className="mt-1 font-serif-dossier text-sm font-bold text-[#1d1a14]">
              {info.solution.room.name}
            </div>
          </div>
        </div>

        {info.traitorOwnerName && (
          <div className="mb-5 rounded border border-[#9e1b1b]/50 bg-[#e8d2cd] px-3 py-2 font-mono-dossier text-xs text-[#6e1717]">
            Người bị Vong Nhập: <strong>{info.traitorOwnerName}</strong> (
            {info.traitorCharIds.map((id) => CHAR_BY_ID[id].name).join(', ')})
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {isHost ? (
            <button
              type="button"
              onClick={onRestartLobby}
              className="inline-flex items-center gap-1.5 rounded border border-[#1f4d45] bg-[#1f4d45] px-5 py-2.5 text-xs font-bold text-[#e6fffb] hover:bg-[#29665b]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Chơi ván mới
            </button>
          ) : (
            <span className="font-mono-dossier text-xs text-[#59503d]">
              Đang chờ chủ phòng mở ván mới...
            </span>
          )}
          <button
            type="button"
            onClick={onLeaveRoom}
            className="rounded border border-[#7d6f4e] bg-[#dfd3b2] px-4 py-2.5 text-xs font-semibold text-[#2e291e] hover:bg-[#d1c39f]"
          >
            Rời phòng
          </button>
        </div>
      </div>
    </div>
  );
};
