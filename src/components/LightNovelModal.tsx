import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { NovelChapter } from '../../shared/lore';
import { CHAR_BY_ID, CharacterId } from '../../shared/gameData';
import { CharacterAvatar } from './CharacterAvatar';

interface LightNovelModalProps {
  open: boolean;
  headerBadge: string;
  bookTitle: string;
  chapters: NovelChapter[];
  primaryLabel: string;
  onFinish: () => void;
  onClose?: () => void;
  spotlightChars?: {
    label: string;
    charId: CharacterId;
    subtitle?: string;
    grayscale?: boolean;
    borderTone?: 'red' | 'gold';
  }[];
  spotlightOnFirst?: boolean;
  footerAction?: React.ReactNode;
}

const LOBBY_BG = '/src/assets/images/khu_tap_the_lobby_bg_1797862990092.jpg';

export const LightNovelModal: React.FC<LightNovelModalProps> = ({
  open,
  headerBadge,
  bookTitle,
  chapters,
  primaryLabel,
  onFinish,
  onClose,
  spotlightChars,
  spotlightOnFirst = true,
  footerAction,
}) => {
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (open) setPageIdx(0);
  }, [open, bookTitle, chapters.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
      if (e.key === 'ArrowRight') {
        setPageIdx((p) => (p < chapters.length - 1 ? p + 1 : p));
      }
      if (e.key === 'ArrowLeft') {
        setPageIdx((p) => (p > 0 ? p - 1 : p));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, chapters.length]);

  if (!open || chapters.length === 0) return null;

  const current = chapters[Math.min(pageIdx, chapters.length - 1)];
  const isLast = pageIdx >= chapters.length - 1;

  const accentClasses =
    current.tone === 'blood'
      ? { kicker: 'text-[#ff9c9c]', border: 'border-[#7c2a2a]', quote: 'border-[#a83232] text-[#f2cfcf]' }
      : current.tone === 'teal'
        ? { kicker: 'text-[#84d9c9]', border: 'border-[#33695f]', quote: 'border-[#5ea396] text-[#d1eee8]' }
        : current.tone === 'eerie'
          ? { kicker: 'text-[#c9b4ff]', border: 'border-[#4f4263]', quote: 'border-[#7b679e] text-[#dfd4f2]' }
          : current.tone === 'decay'
            ? { kicker: 'text-[#d4a96a]', border: 'border-[#614c2c]', quote: 'border-[#9e7d45] text-[#eadbc0]' }
            : { kicker: 'text-[#e5cf6b]', border: 'border-[#635629]', quote: 'border-[#c8b653] text-[#f0e5bc]' };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-3 sm:p-6">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-md border-2 border-[#6e6041] bg-[#16140f] shadow-[0_28px_80px_rgba(0,0,0,0.92)]">
        {/* Atmospheric backdrop wash */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
          style={{ backgroundImage: `url('${LOBBY_BG}')` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a1711]/92 via-[#15130f]/95 to-[#0f0e0b]/98" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#4a412f] px-5 py-3.5 sm:px-7">
          <div className="flex min-w-0 items-center gap-2.5">
            <BookOpen className="h-4 w-4 shrink-0 text-[#c8b653]" />
            <div className="min-w-0">
              <div className="font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#b3a88b] uppercase">
                {headerBadge}
              </div>
              <h2 className="truncate font-serif-dossier text-base font-bold text-[#efe4be] sm:text-lg">
                {bookTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono-dossier text-[11px] text-[#a59d84]">
              Trang {pageIdx + 1} / {chapters.length}
            </span>
            {onClose && (
              <button
                type="button"
                aria-label="Đóng"
                onClick={onClose}
                className="rounded border border-[#4a4231] bg-[#211e17] p-1.5 text-[#c8bfa6] hover:border-[#c8b653]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div
          key={current.id}
          className="animate-dossier-in relative z-10 flex-1 overflow-y-auto px-5 py-6 sm:px-9 sm:py-8"
        >
          {/* Optional character portrait spotlight on last chapter (and optionally first) */}
          {spotlightChars && spotlightChars.length > 0 && (isLast || (spotlightOnFirst && pageIdx === 0)) && (
            <div className="mb-6 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
              {spotlightChars.map((item) => {
                const def = CHAR_BY_ID[item.charId];
                if (!def) return null;
                return (
                  <div key={item.charId} className="flex flex-col items-center text-center">
                    <div
                      className={`h-24 w-24 overflow-hidden rounded-full border-[3px] shadow-[0_12px_28px_rgba(0,0,0,0.85)] sm:h-28 sm:w-28 ${
                        item.borderTone === 'red' ? 'border-[#c93c3c]' : 'border-[#d4be59]'
                      } ${item.grayscale ? 'grayscale' : ''}`}
                    >
                      <CharacterAvatar character={def} className="h-full w-full" />
                    </div>
                    <div className="mt-2 font-mono-dossier text-[10px] font-bold tracking-wider text-[#b3a88b] uppercase">
                      {item.label}
                    </div>
                    <div className="font-serif-dossier text-base font-bold text-[#f2e8c7]">
                      {def.name}
                    </div>
                    {item.subtitle && (
                      <div className="text-xs text-[#b8af96]">{item.subtitle}</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className={`font-mono-dossier text-xs font-bold tracking-wider uppercase ${accentClasses.kicker}`}>
              {current.kicker}
            </span>
            {current.yearTag && (
              <span className={`rounded border ${accentClasses.border} bg-black/40 px-2.5 py-0.5 font-mono-dossier text-[11px] text-[#ded5ba]`}>
                {current.yearTag}
              </span>
            )}
          </div>

          <h3 className="font-serif-dossier text-2xl font-extrabold leading-tight text-[#f7efd2] sm:text-3xl">
            {current.title}
          </h3>

          <div className="mt-5 space-y-4 font-serif-dossier text-base leading-[1.85] text-[#e5dcc2] sm:text-[17px]">
            {current.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif-dossier first-letter:text-4xl first-letter:font-extrabold first-letter:leading-[0.9] first-letter:text-[#d4be59]' : ''}>
                {p}
              </p>
            ))}
          </div>

          {current.quote && (
            <blockquote
              className={`mt-6 border-l-[3px] bg-black/30 px-4 py-3 font-serif-dossier text-sm italic leading-relaxed sm:text-[15px] ${accentClasses.quote}`}
            >
              {current.quote}
            </blockquote>
          )}

          {/* Page dot progress */}
          <div className="mt-7 flex items-center justify-center gap-2">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                aria-label={`Tới trang ${idx + 1}`}
                onClick={() => setPageIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === pageIdx
                    ? 'w-7 bg-[#d4be59]'
                    : 'w-2 bg-[#574f3b] hover:bg-[#8f805c]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer navigation */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#4a412f] bg-[#12100c]/95 px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded border border-[#524936] bg-[#211e17] px-3 py-2 text-xs font-semibold text-[#dfd5b9] hover:border-[#c8b653] disabled:opacity-35 whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Trang trước
            </button>
            {!isLast && (
              <button
                type="button"
                onClick={onFinish}
                className="rounded border border-transparent px-2.5 py-2 text-xs text-[#a59d84] hover:text-[#e8e0c9] whitespace-nowrap"
              >
                Bỏ qua
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {footerAction}
            {!isLast ? (
              <button
                type="button"
                onClick={() => setPageIdx((p) => Math.min(chapters.length - 1, p + 1))}
                className="inline-flex items-center gap-1 rounded border border-[#d4be59] bg-[#635523] px-4 py-2 text-xs font-bold text-[#fffbe8] hover:bg-[#7d6b2d] whitespace-nowrap"
              >
                Đọc tiếp
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex items-center gap-1.5 rounded border border-[#72d6c4] bg-[#1c5247] px-5 py-2 text-xs font-bold text-[#e6fffb] hover:bg-[#256b5d] whitespace-nowrap"
              >
                {primaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
