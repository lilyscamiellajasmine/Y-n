import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, BookOpen, Megaphone, Send, CheckCircle2, Clock } from 'lucide-react';
import {
  CARD_BY_ID,
  CHAR_BY_ID,
  CharacterId,
  PublicRoomState,
  ROOM_BY_ID,
  ROOM_CARDS,
  SECRET_ROLE_META,
  WEAPON_CARDS,
} from '../../shared/gameData';
import { CharacterAvatar } from './CharacterAvatar';
import { CHARACTER_STORIES } from '../../shared/motives';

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
          {roomState.hasAccomplice && (
            <span className="mt-1 block text-xs text-[#6e1c1c]">
              Lưu ý: Vụ án này có <strong>2 nghi phạm</strong> — mỗi lượt bạn vẫn hỏi 1 người để loại trừ dần, khi <strong>Kết luận giải oan</strong> mới chọn đủ cả 2.
            </span>
          )}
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
  onSubmit: (
    suspectCardId: string,
    weaponCardId: string,
    roomCardId: string,
    accompliceCardId?: string
  ) => void;
}

export const AccusationModal: React.FC<AccusationModalProps> = ({
  open,
  roomState,
  onClose,
  onSubmit,
}) => {
  const suspects = roomState.activeSuspectCards;
  const hasAccomplice = Boolean(
    roomState.hasAccomplice || roomState.viewerTraitorSolution?.accomplice
  );
  const [suspect, setSuspect] = useState(suspects[0]?.id || '');
  const [accomplice, setAccomplice] = useState(suspects[1]?.id || '');
  const [weapon, setWeapon] = useState(WEAPON_CARDS[0].id);
  const [room, setRoom] = useState(ROOM_CARDS[0].id);

  const effectiveSuspect = suspects.some((s) => s.id === suspect)
    ? suspect
    : suspects[0]?.id || '';
  const accompliceOptions = suspects.filter((s) => s.id !== effectiveSuspect);
  const effectiveAccomplice = hasAccomplice
    ? accompliceOptions.some((s) => s.id === accomplice)
      ? accomplice
      : accompliceOptions[0]?.id || ''
    : '';

  useEffect(() => {
    if (!open) return;
    if (effectiveSuspect && effectiveSuspect !== suspect) setSuspect(effectiveSuspect);
    if (hasAccomplice && effectiveAccomplice && effectiveAccomplice !== accomplice) {
      setAccomplice(effectiveAccomplice);
    }
  }, [open, effectiveSuspect, suspect, hasAccomplice, effectiveAccomplice, accomplice]);

  if (!open) return null;
  const invalidPair =
    hasAccomplice &&
    (!effectiveSuspect || !effectiveAccomplice || effectiveSuspect === effectiveAccomplice);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div
        className={`traitor-surface animate-dossier-in max-h-[92vh] w-full overflow-y-auto rounded p-6 ${
          hasAccomplice ? 'max-w-lg' : 'max-w-md'
        }`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#6b2626] pb-2">
          <h2 className="font-serif-dossier text-xl font-bold text-[#ff9b9b]">
            Kết luận giải oan ({hasAccomplice ? '2 nghi phạm' : '1 nghi phạm'})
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

        <div
          className={`mb-3 rounded border px-3 py-2 font-mono-dossier text-[11px] font-bold ${
            hasAccomplice
              ? 'border-[#ff7a7a] bg-[#4a1414] text-[#ffe0e0]'
              : 'border-[#5ea396] bg-[#16332d] text-[#d6fff7]'
          }`}
        >
          {hasAccomplice
            ? `VỤ ÁN 2 NGHI PHẠM (${suspects.length} cư dân) · Bắt buộc chọn đủ Hung thủ & Đồng phạm`
            : `VỤ ÁN 1 NGHI PHẠM (${suspects.length} cư dân) · Chỉ chọn 1 Hung thủ duy nhất`}
        </div>

        <p className="mb-4 text-sm text-[#e8cccc]">
          Ai đã sát hại <strong>{roomState.victim?.name}</strong>? Đúng{' '}
          {hasAccomplice ? 'cả 4 yếu tố (2 nghi phạm + hung khí + hiện trường)' : 'cả 3 yếu tố'}:{' '}
          <strong>Cư Dân thắng ngay!</strong> Nếu sai: nhân vật này bị loại và Thanh Oán Khí tăng thêm{' '}
          <strong>+2</strong>.
        </p>

        <div className="space-y-3">
          {hasAccomplice ? (
            <div className="rounded border border-[#a84242] bg-[#2b0f0f] p-3">
              <div className="mb-2 font-mono-dossier text-[10px] font-bold uppercase text-[#ffb8b8]">
                Chọn đủ 2 nghi phạm (không phân biệt thứ tự)
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#f0b4b4]">
                    1. Hung thủ
                  </label>
                  <select
                    aria-label="Nghi phạm thứ nhất (Hung thủ)"
                    value={effectiveSuspect}
                    onChange={(e) => {
                      const nextSus = e.target.value;
                      setSuspect(nextSus);
                      if (nextSus === effectiveAccomplice) {
                        const alt = suspects.find((s) => s.id !== nextSus);
                        if (alt) setAccomplice(alt.id);
                      }
                    }}
                    className="w-full rounded border border-[#9e3f3f] bg-[#190c0c] px-3 py-2 text-sm text-[#ffe8e8]"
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
                    2. Đồng phạm
                  </label>
                  <select
                    aria-label="Nghi phạm thứ hai (Đồng phạm)"
                    value={effectiveAccomplice}
                    onChange={(e) => setAccomplice(e.target.value)}
                    className="w-full rounded border border-[#c95b5b] bg-[#240e0e] px-3 py-2 text-sm text-[#ffe8e8]"
                  >
                    {accompliceOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block font-mono-dossier text-xs font-bold text-[#f0b4b4]">
                1. Hung thủ thực sự
              </label>
              <select
                aria-label="Hung thủ thực sự"
                value={effectiveSuspect}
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
          )}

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
            disabled={invalidPair}
            onClick={() => {
              onSubmit(
                effectiveSuspect,
                weapon,
                room,
                hasAccomplice ? effectiveAccomplice : undefined
              );
              onClose();
            }}
            className="rounded border border-[#ff6b6b] bg-[#9e1b1b] px-4 py-2 text-xs font-bold text-white hover:bg-[#bd2424] disabled:opacity-50"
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
            . Có thể bạn đã chạm rất gần sự thật — hoặc lá bài đó vẫn đang nằm giấu trong một căn phòng chưa ai bước tới (hoặc Vong Nhập vừa nói dối).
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
              1. 16 cư dân & Cơ chế Nạn Nhân / Đồng Phạm
            </h3>
            <p>
              Mỗi ván chọn từ <strong>4 đến 8 nhân vật</strong> tham gia trong 16 cư dân (8 hộ gia đình).
              Trong số các nhân vật <strong>không được chọn</strong>, hệ thống chọn 1 người làm{' '}
              <strong>Nạn Nhân</strong>. Khi có từ <strong>6 cư dân trở lên</strong>, vụ án sẽ có thêm{' '}
              <strong>Đồng Phạm</strong> — khi kết luận phải chỉ đúng cả 2 nghi phạm (không phân biệt thứ tự).
            </p>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              2. Vai trò ẩn theo số người chơi (Ma Sói)
            </h3>
            <ul className="ml-4 list-disc space-y-1">
              <li><strong>4–5 người:</strong> Chỉ có <strong>1 Vong Nhập</strong> và <strong>Cư Dân</strong>.</li>
              <li><strong>6–7 người:</strong> Thêm <strong>Bà Đồng</strong> (cảm ứng Vong cùng tầng) và <strong>Yếu Vía</strong> (bị nhập khi chung phòng với Vong). Riêng <strong>7 người</strong> có <strong>2 Vong Nhập</strong>.</li>
              <li><strong>8 người:</strong> Có <strong>2 Vong Nhập</strong>, <strong>Bà Đồng</strong>, <strong>Yếu Vía</strong>, thêm <strong>Thám Tử Pháp Y</strong> (soi mực che & gợi ý tầng) và <strong>Pháp Sư Trừ Tà</strong> (1 lần/ván Thanh tẩy -2 Oán Khí, xóa mực che & tạo khiên).</li>
            </ul>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              3. Thám hiểm 4 tầng & Tài liệu vật chứng (30% + Gợi ý mật)
            </h3>
            <p>
              Khoảng <strong>30% thẻ chứng cứ</strong> cùng <strong>tài liệu mật</strong> được giấu kín trong 16 phòng dưới dạng{' '}
              <strong>mẩu báo cũ, hóa đơn, lá thư, phiếu y tế hoặc sổ nợ</strong>. Người <strong>đầu tiên</strong> bước vào phòng sẽ thu thập được và giải đố rút manh mối.
              Có 6 vật phẩm trấn yểm giúp giảm Oán Khí rải rác khắp 4 tầng.
            </p>
          </div>
          <div>
            <h3 className="font-serif-dossier text-base font-bold text-[#1d1a14]">
              4. Quy tắc chung cư & Oán Khí theo quy mô (20 · 24 · 28)
            </h3>
            <ul className="ml-4 list-disc space-y-1">
              <li><strong>4–5 NV:</strong> Tối đa <strong>20</strong> (mốc phạt 4 / 8 / 14).</li>
              <li><strong>6–7 NV:</strong> Tối đa <strong>24</strong> (mốc phạt 5 / 10 / 17).</li>
              <li><strong>8 NV:</strong> Tối đa <strong>28</strong> (mốc phạt 6 / 12 / 20).</li>
              <li>Đứng lẻ tại Phòng 404 hoặc Hành Lang Tối khi đèn hỏng: <strong>+1 Oán Khí</strong>.</li>
              <li><strong>Nhiệm vụ mật:</strong> Mỗi Cư Dân có 1 nhiệm vụ riêng giảm <strong>3–4 Oán Khí</strong> (và nhận khiên/xóa mực). Vong Nhập có nhiệm vụ riêng <strong>+2–3 Oán Khí</strong> nhưng hồi chiêu phá hoại đã giãn dài (Gieo Oán 4 lượt · Che Chữ/Tráo 3 lượt).</li>
              <li><strong>Lưu ý cốt truyện:</strong> Người cùng một nhà vẫn hoàn toàn có thể là hung thủ hoặc đồng phạm.</li>
              <li><strong>Họp khẩn cấp &amp; Bỏ phiếu:</strong> Phe Cư Dân có <strong>1 lần/ván</strong> bấm <em>Họp khẩn cấp</em> để mọi người chat trực tiếp trong 3 phút và thống nhất bỏ phiếu loại 1 người. Kết quả <strong>không tiết lộ</strong> người bị loại đúng hay sai (Cư Dân vẫn chỉ thắng khi giải đúng đáp án; kết luận sai vẫn bị loại). Vong Nhập không có nút Kết luận giải oan.</li>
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
  suppressed?: boolean;
  onReadEpilogue: () => void;
  onRestartLobby: () => void;
  onLeaveRoom: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  roomState,
  suppressed = false,
  onReadEpilogue,
  onRestartLobby,
  onLeaveRoom,
}) => {
  const info = roomState.gameOver;
  if (suppressed || !info || roomState.phase !== 'GAME_OVER') return null;

  const isHost = roomState.hostId === roomState.viewerPlayerId;
  const civiliansWon = info.winner === 'CIVILIANS';
  const victimDef = CHAR_BY_ID[info.victim.charId];
  const culpritCharId = info.solution.suspect.id.replace(/^sus_/, '') as keyof typeof CHAR_BY_ID;
  const culpritDef = CHAR_BY_ID[culpritCharId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-4">
      <div className="paper-surface animate-dossier-in max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded p-6 text-center">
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

        {/* Victim & Culprit Large Portrait Spotlight */}
        <div className="my-4 rounded border border-[#8a7c58] bg-[#ebe1c4] p-4 text-left">
          <div className="grid grid-cols-1 gap-4 border-b border-dashed border-[#9c8e6b] pb-3.5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#8c1b1b] grayscale shadow">
                <CharacterAvatar character={victimDef} className="h-full w-full" />
              </div>
              <div className="min-w-0">
                <div className="font-mono-dossier text-[10px] font-bold text-[#8c1b1b]">
                  NẠN NHÂN
                </div>
                <div className="truncate font-serif-dossier text-base font-bold text-[#1d1a14]">
                  {info.victim.name}
                </div>
                <div className="text-xs text-[#524938]">
                  {info.victim.household} · {info.victim.apartment}
                </div>
                {info.victim.moralLabel && (
                  <div className="mt-0.5 font-mono-dossier text-[10px] font-semibold text-[#7d2424]">
                    {info.victim.moralLabel}
                  </div>
                )}
              </div>
            </div>

            {culpritDef && (
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#1d1a14] shadow">
                  <CharacterAvatar character={culpritDef} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-dossier text-[10px] font-bold text-[#5e1414]">
                    HUNG THỦ THỰC SỰ
                  </div>
                  <div className="truncate font-serif-dossier text-base font-bold text-[#1d1a14]">
                    {culpritDef.name}
                  </div>
                  <div className="text-xs text-[#524938]">
                    {culpritDef.household} · {culpritDef.apartment}
                  </div>
                  <div className="mt-0.5 font-mono-dossier text-[10px] font-semibold text-[#5e1414]">
                    {CHARACTER_STORIES[culpritDef.id].moralLabel}
                  </div>
                </div>
              </div>
            )}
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

        <div
          className={`mb-4 grid gap-2.5 text-left ${
            info.solution.accomplice ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
          }`}
        >
          <div className="rounded border border-[#8a7c58] bg-[#f0e7cb] p-3">
            <div className="font-mono-dossier text-[10px] font-bold text-[#665b41]">Hung thủ</div>
            <div className="mt-1 font-serif-dossier text-sm font-bold text-[#1d1a14]">
              {info.solution.suspect.name}
            </div>
          </div>
          {info.solution.accomplice && (
            <div className="rounded border border-[#9e4747] bg-[#f2dedc] p-3">
              <div className="font-mono-dossier text-[10px] font-bold text-[#7d2424]">Đồng phạm</div>
              <div className="mt-1 font-serif-dossier text-sm font-bold text-[#521414]">
                {info.solution.accomplice.name}
              </div>
            </div>
          )}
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

        {info.roleReveals && info.roleReveals.length > 0 && (
          <div className="mb-5 rounded border border-[#8a7c58] bg-[#ebe1c4] p-3 text-left">
            <div className="mb-2 font-mono-dossier text-[10px] font-bold uppercase text-[#594f38]">
              Lộ diện vai trò bí mật trong ván
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {info.roleReveals.map((r) => (
                <div
                  key={r.playerId}
                  className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-xs ${
                    r.role === 'VONG_NHAP' || r.turnedTraitor
                      ? 'border-[#a33838] bg-[#f2dad8] text-[#6e1717]'
                      : 'border-[#aba080] bg-[#f5eed8] text-[#262016]'
                  }`}
                >
                  <span className="truncate font-semibold">
                    {r.playerName} ({r.charIds.map((c) => CHAR_BY_ID[c].name).join(', ')})
                  </span>
                  <span className="shrink-0 font-mono-dossier text-[10px] font-bold">
                    {r.turnedTraitor ? 'Yếu Vía → Vong' : SECRET_ROLE_META[r.role].label.split(' (')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReadEpilogue}
            className="inline-flex items-center gap-1.5 rounded border border-[#7d6f4e] bg-[#ece2c6] px-4 py-2.5 text-xs font-bold text-[#2b251b] hover:bg-[#ded2b0]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Đọc hồi kết (Truyện)
          </button>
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

interface EmergencyMeetingModalProps {
  roomState: PublicRoomState;
  onSendChat: (text: string) => void;
  onCastVote: (targetCharId: CharacterId | 'SKIP') => void;
}

export const EmergencyMeetingModal: React.FC<EmergencyMeetingModalProps> = ({
  roomState,
  onSendChat,
  onCastVote,
}) => {
  const meeting = roomState.meeting;
  const [now, setNow] = useState(() => Date.now());
  const [chatText, setChatText] = useState('');
  const [selectedVote, setSelectedVote] = useState<CharacterId | 'SKIP' | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!meeting) {
      setSelectedVote(null);
      setChatText('');
      return;
    }
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [meeting?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [meeting?.chatMessages.length]);

  if (!meeting || roomState.phase !== 'PLAYING') return null;

  const remainingSec = Math.max(0, Math.ceil((meeting.endsAt - now) / 1000));
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const livingChars = roomState.turnOrder.filter(
    (cid) => roomState.pawns[cid] && !roomState.pawns[cid]!.eliminated
  );
  const viewerHasLivingPawn = livingChars.some(
    (cid) => roomState.pawns[cid]?.ownerId === roomState.viewerPlayerId
  );
  const alreadyVoted = meeting.votedPlayerIds.includes(roomState.viewerPlayerId);

  const voteCounts: Record<string, number> = {};
  let skipCount = 0;
  for (const val of Object.values(meeting.votes)) {
    if (!val) continue;
    if (val === 'SKIP') skipCount += 1;
    else voteCounts[val] = (voteCounts[val] || 0) + 1;
  }

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatText.trim();
    if (!clean) return;
    onSendChat(clean);
    setChatText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 sm:p-5">
      <div className="concrete-surface animate-dossier-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border-2 border-[#d49b38] shadow-[0_24px_64px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4a4231] bg-[#1b1710] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-[#d49b38] bg-[#3d2b0d] text-[#ffd98e]">
              <Megaphone className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif-dossier text-lg font-bold text-[#ffd98e] sm:text-xl">
                Họp Khẩn Cấp Khu Tập Thể B3
              </h2>
              <p className="font-mono-dossier text-[11px] text-[#cbbd9b]">
                Người triệu tập: <strong>{meeting.callerCharName}</strong> ({meeting.callerName})
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-mono-dossier text-sm font-bold ${
              remainingSec <= 30
                ? 'border-[#e04848] bg-[#3b1212] text-[#ffc7c7]'
                : 'border-[#c8b653] bg-[#2b2413] text-[#f5e393]'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>
              {mm}:{ss}
            </span>
          </div>
        </div>

        {/* Rule notice */}
        <div className="border-b border-[#3a3326] bg-[#221d14] px-4 py-2 font-mono-dossier text-[11px] text-[#e0d3b1]">
          Thảo luận tối đa 3 phút và thống nhất bỏ phiếu loại 1 người.{' '}
          <strong className="text-[#ffabab]">
            Không công bố người bị loại là đúng hay sai
          </strong>{' '}
          — Cư Dân chỉ thắng khi Kết luận giải oan đúng đáp án.
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-0 overflow-y-auto md:grid-cols-[1.15fr_1fr] md:overflow-hidden">
          {/* Left: Live Chat */}
          <div className="flex min-h-[260px] flex-col border-b border-[#3a3326] bg-[#14120e] md:min-h-0 md:border-b-0 md:border-r">
            <div className="border-b border-[#2e291f] px-3.5 py-2 font-mono-dossier text-[11px] font-bold uppercase text-[#b8ae93]">
              Kênh thảo luận trực tiếp ({meeting.chatMessages.length} tin nhắn)
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
              {meeting.chatMessages.length === 0 ? (
                <div className="py-8 text-center font-mono-dossier text-xs text-[#8a826c]">
                  Chưa có tin nhắn nào. Hãy chất vấn vị trí, nghi ngờ và thống nhất phiếu bầu!
                </div>
              ) : (
                meeting.chatMessages.map((m) => {
                  const isMe = m.senderPlayerId === roomState.viewerPlayerId;
                  return (
                    <div
                      key={m.id}
                      className={`rounded border px-3 py-2 text-xs ${
                        isMe
                          ? 'border-[#5ea396]/60 bg-[#152d28] text-[#e6fffb]'
                          : 'border-[#3d3629] bg-[#1e1b14] text-[#e8e0c9]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono-dossier text-[10px] font-bold text-[#e0c76e]">
                          {m.senderCharName} ({m.senderName})
                        </span>
                        <span className="font-mono-dossier text-[9px] text-[#8c836c]">
                          {new Date(m.timestamp).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="mt-1 break-words leading-relaxed">{m.text}</p>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 border-t border-[#2e291f] bg-[#191611] p-2.5"
            >
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                maxLength={240}
                placeholder="Nhập lập luận của bạn (tối đa 240 ký tự)..."
                className="min-w-0 flex-1 rounded border border-[#4a4231] bg-[#100e0b] px-3 py-2 text-xs text-[#f2ebd4] placeholder:text-[#78705b] focus:border-[#d49b38] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!chatText.trim()}
                className="inline-flex items-center gap-1.5 rounded border border-[#c8b653] bg-[#5c4f22] px-3.5 py-2 text-xs font-bold text-[#fffbe8] hover:bg-[#75642a] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                Gửi
              </button>
            </form>
          </div>

          {/* Right: Voting */}
          <div className="flex min-h-0 flex-col bg-[#181510] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono-dossier text-[11px] font-bold uppercase text-[#f0d68a]">
                Bỏ phiếu loại người ({Object.keys(meeting.votes).length}/{livingChars.length} NV đã chốt)
              </span>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {livingChars.map((cid) => {
                const ch = CHAR_BY_ID[cid];
                const pawn = roomState.pawns[cid]!;
                const votesForThis = voteCounts[cid] || 0;
                const hasCastVote = Boolean(meeting.votes[cid]);
                const isSelected = selectedVote === cid;

                return (
                  <button
                    key={cid}
                    type="button"
                    disabled={!viewerHasLivingPawn || alreadyVoted}
                    onClick={() => setSelectedVote(cid)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded border p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#e85656] bg-[#3d1717]'
                        : 'border-[#3d3629] bg-[#211d16] hover:border-[#8c7d56]'
                    } disabled:cursor-default`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#c8b653]">
                        <CharacterAvatar character={ch} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-serif-dossier text-sm font-bold text-[#f2e8cc]">
                          {ch.name}
                        </div>
                        <div className="truncate font-mono-dossier text-[10px] text-[#a59d84]">
                          {pawn.ownerName}
                          {hasCastVote ? ' · Đã bỏ phiếu' : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {votesForThis > 0 && (
                        <span className="rounded border border-[#e06565] bg-[#4a1818] px-2 py-0.5 font-mono-dossier text-[11px] font-bold text-[#ffd4d4]">
                          {votesForThis} phiếu
                        </span>
                      )}
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-[#ff9b9b]" />}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                disabled={!viewerHasLivingPawn || alreadyVoted}
                onClick={() => setSelectedVote('SKIP')}
                className={`flex w-full items-center justify-between rounded border p-2.5 text-left transition-colors ${
                  selectedVote === 'SKIP'
                    ? 'border-[#68c2b2] bg-[#153831]'
                    : 'border-[#3d3629] bg-[#1c1913] hover:border-[#68c2b2]/70'
                } disabled:cursor-default`}
              >
                <div>
                  <div className="font-serif-dossier text-sm font-bold text-[#d4eee8]">
                    Bỏ qua · Không loại ai
                  </div>
                  <div className="font-mono-dossier text-[10px] text-[#90aba4]">
                    Chưa đủ chứng cứ để kết luận
                  </div>
                </div>
                {skipCount > 0 && (
                  <span className="rounded border border-[#5ea396] bg-[#173630] px-2 py-0.5 font-mono-dossier text-[11px] font-bold text-[#c7fff3]">
                    {skipCount} phiếu
                  </span>
                )}
              </button>
            </div>

            <div className="mt-3 border-t border-[#3a3326] pt-3">
              {!viewerHasLivingPawn ? (
                <div className="rounded border border-[#4a4231] bg-[#14120e] px-3 py-2 text-center font-mono-dossier text-xs text-[#9e957d]">
                  Nhân vật của bạn đã bị loại — bạn chỉ có thể theo dõi và chat thảo luận.
                </div>
              ) : alreadyVoted ? (
                <div className="rounded border border-[#5ea396] bg-[#16332d] px-3 py-2 text-center font-mono-dossier text-xs font-bold text-[#c7fff3]">
                  Bạn đã chốt phiếu! Chờ mọi người hoàn tất hoặc hết 3 phút...
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!selectedVote}
                  onClick={() => {
                    if (selectedVote) onCastVote(selectedVote);
                  }}
                  className="w-full rounded border border-[#e04848] bg-[#8c1b1b] px-4 py-2.5 text-xs font-bold text-[#fff5f5] hover:bg-[#ab2222] disabled:opacity-45"
                >
                  {selectedVote === 'SKIP'
                    ? 'Chốt phiếu: Bỏ qua (Không loại ai)'
                    : selectedVote
                      ? `Chốt phiếu loại: ${CHAR_BY_ID[selectedVote].name}`
                      : 'Chọn 1 cư dân hoặc Bỏ qua để chốt phiếu'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

