import React, { useState } from 'react';
import { EyeOff, FileText, ScrollText, Lock } from 'lucide-react';
import {
  CHAR_BY_ID,
  CharacterId,
  PublicRoomState,
  ROOM_CARDS,
  WEAPON_CARDS,
} from '../../shared/gameData';

export type NotebookMark = '?' | 'X' | 'V';

interface RightDossierPanelProps {
  roomState: PublicRoomState;
  manualMarks: Record<string, NotebookMark>;
  onCycleMark: (cardId: string) => void;
}

export const RightDossierPanel: React.FC<RightDossierPanelProps> = ({
  roomState,
  manualMarks,
  onCycleMark,
}) => {
  const myOwnedChars: CharacterId[] = roomState.turnOrder.filter(
    (cid) => roomState.pawns[cid]?.ownerId === roomState.viewerPlayerId
  );
  const [selectedHandChar, setSelectedHandChar] = useState<CharacterId | null>(null);
  const activeHandChar =
    selectedHandChar && myOwnedChars.includes(selectedHandChar)
      ? selectedHandChar
      : myOwnedChars[0] || null;

  const knownSet = new Set(roomState.viewerKnownCardIds);
  const handCards = activeHandChar ? roomState.pawns[activeHandChar]?.hand || [] : [];

  const renderMarkButton = (cardId: string) => {
    const isKnown = knownSet.has(cardId);
    const mark: NotebookMark = manualMarks[cardId] || (isKnown ? 'X' : '?');

    const cls =
      mark === 'X'
        ? 'border-[#8c4338] bg-[#e2c6bf] text-[#7a1e16]'
        : mark === 'V'
          ? 'border-[#2f6e62] bg-[#c3e0da] text-[#15453c]'
          : 'border-[#8a7c58] bg-[#f0e7cb] text-[#453d2e]';

    const label = mark === 'X' ? '✕' : mark === 'V' ? '✓' : '?';

    return (
      <button
        type="button"
        onClick={() => onCycleMark(cardId)}
        title={
          isKnown
            ? 'Đã xác nhận có trong tay hoặc đã được soi — nhấn để đổi ký hiệu'
            : 'Nhấn để đánh dấu: ? → ✕ (loại trừ) → ✓ (nghi ngờ chính)'
        }
        className={`h-7 min-w-[36px] rounded border px-2 font-mono-dossier text-xs font-bold transition-colors hover:brightness-105 ${cls}`}
      >
        {label}
      </button>
    );
  };

  return (
    <aside className="flex flex-col gap-3.5">
      {/* TRAITOR SECRET DRAWER */}
      {roomState.viewerIsTraitor && roomState.viewerTraitorSolution && (
        <section className="traitor-surface rounded p-3.5">
          <div className="mb-2 flex items-center gap-2 font-mono-dossier text-xs font-bold text-[#ff9b9b]">
            <EyeOff className="h-4 w-4 shrink-0" />
            Ngăn kéo bí mật · Vai Vong Nhập
          </div>
          <div className="mb-2.5 grid grid-cols-3 gap-2">
            <div className="rounded border border-[#782525] bg-black/45 p-2 text-center">
              <div className="font-mono-dossier text-[10px] text-[#d99b9b]">Hung thủ</div>
              <div className="mt-0.5 text-xs font-bold text-[#ffe5e5]">
                {roomState.viewerTraitorSolution.suspect.name}
              </div>
            </div>
            <div className="rounded border border-[#782525] bg-black/45 p-2 text-center">
              <div className="font-mono-dossier text-[10px] text-[#d99b9b]">Hung khí</div>
              <div className="mt-0.5 text-xs font-bold text-[#ffe5e5]">
                {roomState.viewerTraitorSolution.weapon.name}
              </div>
            </div>
            <div className="rounded border border-[#782525] bg-black/45 p-2 text-center">
              <div className="font-mono-dossier text-[10px] text-[#d99b9b]">Hiện trường</div>
              <div className="mt-0.5 text-xs font-bold text-[#ffe5e5]">
                {roomState.viewerTraitorSolution.room.name}
              </div>
            </div>
          </div>
          {roomState.viewerTraitorMotive && (
            <div className="rounded border border-[#782525]/70 bg-black/35 p-2 text-xs leading-snug text-[#f0d1d1]">
              <strong className="text-[#ffaaaa]">Động cơ: {roomState.viewerTraitorMotive.title}.</strong>{' '}
              {roomState.viewerTraitorMotive.detail}
            </div>
          )}
        </section>
      )}

      {/* HAND CARDS */}
      <section className="concrete-surface rounded p-3.5">
        <div className="mb-2.5 flex items-center justify-between border-b border-[#3f382a] pb-2">
          <h2 className="flex items-center gap-1.5 font-serif-dossier text-base font-bold text-[#c8b653]">
            <Lock className="h-3.5 w-3.5" />
            Bài chứng cứ trên tay
          </h2>
          <span className="font-mono-dossier text-[11px] text-[#a59d84]">Chỉ mình bạn thấy</span>
        </div>

        {myOwnedChars.length > 1 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {myOwnedChars.map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => setSelectedHandChar(cid)}
                className={`flex-1 rounded border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                  activeHandChar === cid
                    ? 'border-[#c8b653] bg-[#665826] text-[#fffbe8]'
                    : 'border-[#4a4231] bg-[#201d16] text-[#c4bba1] hover:border-[#8c7d56]'
                }`}
              >
                {CHAR_BY_ID[cid].name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          {handCards.length === 0 ? (
            <div className="col-span-2 py-3 text-center font-mono-dossier text-xs text-[#9c947d]">
              Không giữ lá bài chứng cứ nào.
            </div>
          ) : (
            handCards.map((card) => (
              <div key={card.id} className="paper-surface rounded px-2.5 py-2">
                <div className="font-mono-dossier text-[10px] font-semibold text-[#665c44]">
                  {card.category === 'SUSPECT'
                    ? 'Nghi phạm'
                    : card.category === 'WEAPON'
                      ? 'Hung khí'
                      : 'Hiện trường'}
                </div>
                <div className="font-serif-dossier text-sm font-bold leading-tight text-[#1d1a14]">
                  {card.name}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* INTERACTIVE DEDUCTION NOTEBOOK */}
      <section className="paper-surface max-h-[380px] overflow-y-auto rounded p-3.5">
        <div className="mb-2 flex items-center justify-between border-b border-[#8a7c58] pb-1.5">
          <h2 className="flex items-center gap-1.5 font-serif-dossier text-base font-bold text-[#8c1b1b]">
            <FileText className="h-4 w-4" />
            Sổ tay suy luận
          </h2>
          <span className="font-mono-dossier text-[10px] text-[#59503d]">
            ? chưa rõ · ✕ loại trừ · ✓ nghi vấn
          </span>
        </div>

        {roomState.viewerPrivateHints.length > 0 && (
          <div className="mb-2.5 rounded border border-[#968660] bg-[#e9e0c4] p-2">
            <div className="font-mono-dossier text-[10px] font-bold text-[#6e1c1c]">
              Ghi chép riêng của bạn
            </div>
            <ul className="mt-1 space-y-1 text-xs leading-snug text-[#2b261c]">
              {roomState.viewerPrivateHints.slice(0, 4).map((h) => (
                <li key={h.id}>• {h.text}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2.5">
          <div>
            <div className="mb-1 border-b border-[#9e916f] font-mono-dossier text-[10px] font-bold text-[#524a38]">
              Nghi phạm ván này ({roomState.activeSuspectCards.length})
            </div>
            {roomState.activeSuspectCards.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between border-b border-dotted border-[#a69a77] py-1 text-sm"
              >
                <span
                  className={
                    knownSet.has(card.id)
                      ? 'text-[#6e644d] line-through'
                      : 'font-medium text-[#1d1a14]'
                  }
                >
                  {card.name}
                </span>
                {renderMarkButton(card.id)}
              </div>
            ))}
          </div>

          <div>
            <div className="mb-1 border-b border-[#9e916f] font-mono-dossier text-[10px] font-bold text-[#524a38]">
              Hung khí ({WEAPON_CARDS.length})
            </div>
            {WEAPON_CARDS.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between border-b border-dotted border-[#a69a77] py-1 text-sm"
              >
                <span
                  className={
                    knownSet.has(card.id)
                      ? 'text-[#6e644d] line-through'
                      : 'font-medium text-[#1d1a14]'
                  }
                >
                  {card.name}
                </span>
                {renderMarkButton(card.id)}
              </div>
            ))}
          </div>

          <div>
            <div className="mb-1 border-b border-[#9e916f] font-mono-dossier text-[10px] font-bold text-[#524a38]">
              Hiện trường ({ROOM_CARDS.length})
            </div>
            {ROOM_CARDS.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between border-b border-dotted border-[#a69a77] py-1 text-sm"
              >
                <span
                  className={
                    knownSet.has(card.id)
                      ? 'text-[#6e644d] line-through'
                      : 'font-medium text-[#1d1a14]'
                  }
                >
                  {card.name}
                </span>
                {renderMarkButton(card.id)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACTIVITY LOG */}
      <section className="concrete-surface max-h-[210px] overflow-y-auto rounded p-3.5">
        <h2 className="mb-2 flex items-center gap-1.5 border-b border-[#3f382a] pb-1.5 font-serif-dossier text-base font-bold text-[#c8b653]">
          <ScrollText className="h-4 w-4" />
          Nhật ký điều tra
        </h2>
        <div className="space-y-1.5 text-xs leading-relaxed">
          {roomState.logs.length === 0 ? (
            <div className="text-[#968d76]">Chưa có diễn biến nào.</div>
          ) : (
            roomState.logs.map((entry) => {
              const toneClass =
                entry.tone === 'danger'
                  ? 'text-[#ff9c9c]'
                  : entry.tone === 'teal'
                    ? 'text-[#8ad9cb]'
                    : entry.tone === 'gold'
                      ? 'text-[#eedb7b]'
                      : 'text-[#d9d0b8]';
              return (
                <div
                  key={entry.id}
                  className={`border-b border-dashed border-[#342f24] pb-1.5 ${toneClass}`}
                >
                  <span className="mr-1.5 font-mono-dossier text-[10px] opacity-75">
                    V{entry.round}
                  </span>
                  {entry.text}
                </div>
              );
            })
          )}
        </div>
      </section>
    </aside>
  );
};
