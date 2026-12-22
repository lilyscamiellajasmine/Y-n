import React, { useState } from 'react';
import { CheckCircle2, EyeOff, FileText, Lock, ScrollText, Shield, Sparkles, Target } from 'lucide-react';
import {
  CHAR_BY_ID,
  CharacterId,
  EvidenceArtifact,
  PublicRoomState,
  ROOM_CARDS,
  SECRET_ROLE_META,
  WEAPON_CARDS,
} from '../../shared/gameData';
import { getFormatIcon, getFormatLabel } from './EvidenceArtifactModal';

export type NotebookMark = '?' | 'X' | 'V';

interface RightDossierPanelProps {
  roomState: PublicRoomState;
  manualMarks: Record<string, NotebookMark>;
  onCycleMark: (cardId: string) => void;
  onOpenArtifact: (artifact: EvidenceArtifact) => void;
  onUseItem: (itemUid: string) => void;
}

export const RightDossierPanel: React.FC<RightDossierPanelProps> = ({
  roomState,
  manualMarks,
  onCycleMark,
  onOpenArtifact,
  onUseItem,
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
      {/* SECRET WEREWOLF-STYLE ROLE CARD */}
      <section
        className={`rounded border px-3.5 py-2.5 text-xs ${
          roomState.viewerIsTraitor
            ? 'border-[#8f2e2e] bg-[#291010] text-[#f5d5d5]'
            : roomState.viewerSecretRole === 'BA_DONG' ||
                roomState.viewerSecretRole === 'THAM_TU' ||
                roomState.viewerSecretRole === 'PHAP_SU'
              ? 'border-[#4b8a7e] bg-[#132623] text-[#d6f5ee]'
              : roomState.viewerSecretRole === 'YEU_VIA'
                ? 'border-[#9e8238] bg-[#262011] text-[#f2e4bd]'
                : 'border-[#4a4231] bg-[#1a1813] text-[#d6ceb7]'
        }`}
      >
        <div className="font-mono-dossier text-[10px] font-bold uppercase opacity-80">
          Vai trò bí mật của bạn
        </div>
        <div className="mt-0.5 font-serif-dossier text-sm font-bold">
          {roomState.viewerRoleLabel}
        </div>
        <p className="mt-1 text-[11px] leading-snug opacity-90">
          {roomState.viewerTurnedTraitor
            ? 'Bạn đã bị Vong Nhập lây nhiễm khi ở chung phòng! Hãy phối hợp phá hoại hoặc giấu manh mối.'
            : SECRET_ROLE_META[roomState.viewerSecretRole].short}
        </p>
        {roomState.viewerSecretRole === 'BA_DONG' && roomState.viewerMediumAlert && (
          <div
            className={`mt-2 rounded border px-2.5 py-1.5 font-mono-dossier text-[10px] leading-snug ${
              roomState.viewerMediumAlert.active
                ? 'border-[#c07cff] bg-[#301640] font-bold text-[#f3deff]'
                : 'border-[#3a6b62] bg-[#0f1f1c] text-[#9ecfc6]'
            }`}
          >
            {roomState.viewerMediumAlert.active ? '✦ ' : '○ '}
            {roomState.viewerMediumAlert.text}
          </div>
        )}
      </section>

      {/* SECRET MISSION CARD (FOR BOTH CIVILIANS & VONG NHAP) */}
      {roomState.viewerSecretMission && (
        <section
          className={`rounded border px-3.5 py-2.5 text-xs ${
            roomState.viewerSecretMission.completed
              ? 'border-[#3e8577] bg-[#132924] text-[#d6f5ee]'
              : roomState.viewerSecretMission.faction === 'TRAITOR'
                ? 'border-[#8c3434] bg-[#241010] text-[#f5d5d5]'
                : 'border-[#9e8238] bg-[#211b10] text-[#f2e4bd]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono-dossier text-[10px] font-bold uppercase opacity-90">
              {roomState.viewerSecretMission.completed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#72e0cc]" />
              ) : (
                <Target className="h-3.5 w-3.5" />
              )}
              Nhiệm vụ mật · Chỉ mình bạn thấy
            </span>
            <span className="font-mono-dossier text-[10px] font-bold">
              {roomState.viewerSecretMission.completed
                ? 'ĐÃ XONG'
                : `${roomState.viewerSecretMission.progress}/${roomState.viewerSecretMission.target}`}
            </span>
          </div>
          <div className="mt-1 font-serif-dossier text-sm font-bold">
            {roomState.viewerSecretMission.title}
          </div>
          <p className="mt-0.5 text-[11px] leading-snug opacity-90">
            {roomState.viewerSecretMission.description}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/45">
            <div
              className={`h-full transition-all duration-300 ${
                roomState.viewerSecretMission.completed
                  ? 'bg-[#72e0cc]'
                  : roomState.viewerSecretMission.faction === 'TRAITOR'
                    ? 'bg-[#e05252]'
                    : 'bg-[#e0c755]'
              }`}
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (roomState.viewerSecretMission.progress /
                      Math.max(1, roomState.viewerSecretMission.target)) *
                      100
                  )
                )}%`,
              }}
            />
          </div>
          <div className="mt-1.5 font-mono-dossier text-[10px] font-semibold opacity-95">
            Thưởng: {roomState.viewerSecretMission.rewardLabel}
          </div>
        </section>
      )}

      {/* TRAITOR SECRET DRAWER */}
      {roomState.viewerIsTraitor && roomState.viewerTraitorSolution && (
        <section className="traitor-surface rounded p-3.5">
          <div className="mb-2 flex items-center gap-2 font-mono-dossier text-xs font-bold text-[#ff9b9b]">
            <EyeOff className="h-4 w-4 shrink-0" />
            Ngăn kéo bí mật · Vai Vong Nhập
          </div>
          <div
            className={`mb-2.5 grid gap-2 ${
              roomState.viewerTraitorSolution.accomplice ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            <div className="rounded border border-[#782525] bg-black/45 p-2 text-center">
              <div className="font-mono-dossier text-[10px] text-[#d99b9b]">Hung thủ</div>
              <div className="mt-0.5 text-xs font-bold text-[#ffe5e5]">
                {roomState.viewerTraitorSolution.suspect.name}
              </div>
            </div>
            {roomState.viewerTraitorSolution.accomplice && (
              <div className="rounded border border-[#a83a3a] bg-[#361010]/80 p-2 text-center">
                <div className="font-mono-dossier text-[10px] text-[#ffaaaa]">Đồng phạm</div>
                <div className="mt-0.5 text-xs font-bold text-[#ffe5e5]">
                  {roomState.viewerTraitorSolution.accomplice.name}
                </div>
              </div>
            )}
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
          {roomState.viewerTraitorAllies.length > 0 && (
            <div className="mb-2.5 rounded border border-[#782525]/80 bg-black/40 p-2">
              <div className="mb-1 font-mono-dossier text-[10px] font-bold text-[#ff9b9b]">
                Phe Vong Nhập hiện tại ({roomState.viewerTraitorAllies.length})
              </div>
              <div className="space-y-1">
                {roomState.viewerTraitorAllies.map((ally) => (
                  <div
                    key={ally.playerId}
                    className="flex items-center justify-between gap-2 text-[11px] text-[#f5d5d5]"
                  >
                    <span className="truncate font-semibold">
                      {ally.playerName} ({ally.charNames})
                    </span>
                    <span className="shrink-0 font-mono-dossier text-[9px] text-[#ffaaaa]">
                      {ally.status === 'YEU_VIA_TURNED' ? 'Yếu Vía → Đã nhập' : 'Vong Nhập'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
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

      {/* PICKUP ITEMS INVENTORY */}
      {(roomState.viewerItems.length > 0 || roomState.dreadShieldActive) && (
        <section className="concrete-surface rounded p-3">
          <div className="mb-2 flex items-center justify-between border-b border-[#3f382a] pb-1.5">
            <h2 className="inline-flex items-center gap-1.5 font-serif-dossier text-sm font-bold text-[#edd97a]">
              <Sparkles className="h-3.5 w-3.5" />
              Vật phẩm trấn yểm ({roomState.viewerItems.length})
            </h2>
            {roomState.dreadShieldActive && (
              <span className="inline-flex items-center gap-1 rounded border border-[#72e0cc] bg-[#163630] px-1.5 py-0.5 font-mono-dossier text-[9px] font-bold text-[#9cf0df]">
                <Shield className="h-2.5 w-2.5" />
                Chuông bảo vệ
              </span>
            )}
          </div>
          <div className="space-y-1.5">
            {roomState.viewerItems.map((item) => (
              <div
                key={item.uid}
                className="flex items-center justify-between gap-2 rounded border border-[#524936] bg-[#1e1b14] px-2.5 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate font-serif-dossier text-xs font-bold text-[#f2e8c9]">
                    {item.name}
                  </div>
                  <div className="truncate font-mono-dossier text-[9px] text-[#8ad1c3]">
                    {item.shortEffect}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUseItem(item.uid)}
                  className="shrink-0 rounded border border-[#c8b653] bg-[#5c4f22] px-2.5 py-1 font-mono-dossier text-[10px] font-bold text-[#fffbe8] hover:bg-[#75642b]"
                >
                  Dùng
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* COLLECTED PHYSICAL EVIDENCE FOLDER */}
      {roomState.viewerArtifacts.length > 0 && (
        <section className="concrete-surface rounded p-3">
          <div className="mb-2 flex items-center justify-between border-b border-[#3f382a] pb-1.5">
            <h2 className="font-serif-dossier text-sm font-bold text-[#84d9c9]">
              Tang vật thu thập ({roomState.viewerArtifacts.length})
            </h2>
            <span className="font-mono-dossier text-[10px] text-[#a59d84]">Bấm để đọc lại</span>
          </div>
          <div className="max-h-[168px] space-y-1.5 overflow-y-auto">
            {roomState.viewerArtifacts.map((art) => {
              const Icon = getFormatIcon(art.format);
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onOpenArtifact(art)}
                  className={`flex w-full items-center gap-2 rounded border px-2.5 py-2 text-left transition-colors ${
                    art.solved
                      ? 'border-[#33695f] bg-[#162925] text-[#d6eee9] hover:border-[#72e0cc]'
                      : 'border-[#9e8238] bg-[#2a2315] text-[#f5e7bd] hover:border-[#f0d86e]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-serif-dossier text-xs font-bold">
                      {art.title}
                    </div>
                    <div className="truncate font-mono-dossier text-[9px] opacity-80">
                      {getFormatLabel(art.format)} · {art.roomName}
                      {art.redacted ? ' · Bị che chữ!' : ''}
                    </div>
                  </div>
                  {art.redacted ? (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#e05252]" title="Bị Vong Nhập đổ mực che chữ" />
                  ) : art.solved ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#72e0cc]" />
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#f0c869]" title="Chưa giải manh mối" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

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
              {roomState.hasAccomplice ? ' · Có Đồng Phạm (chọn 2)' : ''}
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
