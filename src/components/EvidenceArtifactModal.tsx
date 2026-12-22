import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Mail,
  Newspaper,
  Receipt,
  Stethoscope,
  X,
} from 'lucide-react';
import { EvidenceArtifact, EvidenceFormat } from '../../shared/gameData';

interface EvidenceArtifactModalProps {
  artifact: EvidenceArtifact | null;
  suppressed?: boolean;
  isNewDiscovery?: boolean;
  wrongFeedback?: string | null;
  onSolve: (artifactId: string, optionId: string) => void;
  onClearFeedback?: () => void;
  onClose: () => void;
}

export function getFormatIcon(format: EvidenceFormat) {
  switch (format) {
    case 'NEWSPAPER':
      return Newspaper;
    case 'LEDGER':
      return FileSpreadsheet;
    case 'LETTER':
      return Mail;
    case 'MEDICAL':
      return Stethoscope;
    case 'RECEIPT':
      return Receipt;
    default:
      return FileText;
  }
}

export function getFormatLabel(format: EvidenceFormat): string {
  switch (format) {
    case 'NEWSPAPER':
      return 'Mẩu báo cũ';
    case 'LEDGER':
      return 'Trang sổ';
    case 'LETTER':
      return 'Thư mật';
    case 'MEDICAL':
      return 'Phiếu y tế';
    case 'RECEIPT':
      return 'Hóa đơn';
    default:
      return 'Biên bản';
  }
}

export const EvidenceArtifactModal: React.FC<EvidenceArtifactModalProps> = ({
  artifact,
  suppressed = false,
  isNewDiscovery = false,
  wrongFeedback = null,
  onSolve,
  onClearFeedback,
  onClose,
}) => {
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOpt(null);
  }, [artifact?.id]);

  if (suppressed || !artifact) return null;

  const FormatIcon = getFormatIcon(artifact.format);

  const renderPaperProp = () => {
    if (artifact.format === 'NEWSPAPER') {
      return (
        <article className="relative mx-auto w-full rounded-[2px] border-2 border-[#7e7255] bg-[linear-gradient(165deg,#ebe2c9_0%,#d9cca8_100%)] p-5 text-[#1a1610] shadow-[inset_0_0_38px_rgba(70,54,28,0.22),0_14px_34px_rgba(0,0,0,0.7)] sm:p-6">
          {/* Masthead */}
          <div className="border-y-[3px] border-double border-[#2b2419] py-2 text-center">
            <div className="flex items-center justify-between font-mono-dossier text-[9px] tracking-[0.12em] text-[#4f4635] uppercase sm:text-[10px]">
              <span>{artifact.dateStamp}</span>
              <span>Khu B3 · Ấn bản đêm</span>
            </div>
            <div className="mt-0.5 font-serif-dossier text-lg font-extrabold tracking-[0.12em] text-[#1a150f] uppercase sm:text-2xl">
              {artifact.masthead}
            </div>
          </div>

          {/* Headline */}
          <h3 className="mt-4 font-serif-dossier text-xl font-extrabold leading-tight text-[#14100b] sm:text-2xl">
            {artifact.title}
          </h3>
          {artifact.subtitle && (
            <div className="mt-1 border-b border-dashed border-[#7d7155] pb-2 font-mono-dossier text-[11px] italic text-[#4d4332]">
              {artifact.subtitle}
            </div>
          )}

          {/* Newspaper 2-column prose */}
          <div className="mt-3.5 grid grid-cols-1 gap-4 text-sm leading-[1.72] text-[#221c13] sm:grid-cols-2 sm:gap-5">
            {artifact.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'font-serif-dossier first-letter:float-left first-letter:mr-2 first-letter:font-serif-dossier first-letter:text-4xl first-letter:font-extrabold first-letter:leading-[0.88] first-letter:text-[#8c1b1b] sm:border-r sm:border-[#a89b79] sm:pr-4'
                    : 'font-serif-dossier'
                }
              >
                {p}
              </p>
            ))}
          </div>

          {artifact.marginNote && (
            <div className="mt-4 rounded border border-[#9e2b2b]/60 bg-[#f4e8d2]/80 px-3 py-1.5 font-serif-dossier text-xs italic text-[#7a1d1d]">
              {artifact.marginNote}
            </div>
          )}

          {/* Crooked ink stamp */}
          <div className="pointer-events-none absolute right-4 top-16 -rotate-6 rounded border-2 border-[#9e1b1b]/75 px-2.5 py-0.5 font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#9e1b1b]/80 uppercase">
            {artifact.stampText}
          </div>
        </article>
      );
    }

    if (artifact.format === 'MEDICAL') {
      return (
        <article className="relative mx-auto w-full rounded-[2px] border-2 border-[#5b7a72] bg-[linear-gradient(165deg,#e5efea_0%,#d2e1da_100%)] p-5 text-[#142420] shadow-[inset_0_0_28px_rgba(32,74,64,0.16),0_14px_34px_rgba(0,0,0,0.7)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[#365c53] pb-2.5">
            <div>
              <div className="font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#2d594e] uppercase">
                {artifact.masthead}
              </div>
              <h3 className="mt-1 font-serif-dossier text-lg font-extrabold text-[#10211d] sm:text-xl">
                {artifact.title}
              </h3>
            </div>
            <div className="rounded border-2 border-[#9e1b1b]/80 px-2 py-0.5 font-mono-dossier text-[10px] font-bold text-[#9e1b1b] uppercase -rotate-3">
              {artifact.stampText}
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 border-b border-dashed border-[#6b8d84] pb-2.5 font-mono-dossier text-[11px] text-[#2c4a42]">
            <div>Thời điểm: {artifact.dateStamp}</div>
            <div className="text-right">{artifact.subtitle}</div>
          </div>

          <div className="mt-3.5 space-y-3 font-mono-dossier text-[13px] leading-[1.7] text-[#172924]">
            {artifact.paragraphs.map((p, idx) => (
              <p key={idx} className="border-l-2 border-[#6a9187] pl-3">
                {p}
              </p>
            ))}
          </div>

          {artifact.marginNote && (
            <div className="mt-4 rounded bg-[#d0e3db] px-3 py-1.5 font-mono-dossier text-[11px] italic text-[#1f4d43]">
              {artifact.marginNote}
            </div>
          )}
          {artifact.signature && (
            <div className="mt-3 text-right font-serif-dossier text-sm italic text-[#2c4a42]">
              Ký tên: {artifact.signature}
            </div>
          )}
        </article>
      );
    }

    if (artifact.format === 'LETTER') {
      return (
        <article className="relative mx-auto w-full rounded-[3px] border border-[#b09f79] bg-[linear-gradient(170deg,#f5eed9_0%,#e7d9b5_100%)] p-5 text-[#261f15] shadow-[inset_0_0_40px_rgba(92,70,34,0.22),0_14px_34px_rgba(0,0,0,0.7)] sm:p-7">
          {/* Fold crease shadow */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/10 shadow-[0_1px_4px_rgba(0,0,0,0.08)]" />

          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#6d5c3b] uppercase">
                {artifact.masthead}
              </div>
              <div className="mt-0.5 font-mono-dossier text-[11px] text-[#7a6845]">
                {artifact.dateStamp}
              </div>
            </div>
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-sm border-2 border-dashed border-[#8c3d32]/80 bg-[#f0e3c7] font-mono-dossier text-[8px] font-bold leading-tight text-[#8c2d23] uppercase rotate-3">
              <span>BƯU</span>
              <span>CỤC</span>
              <span>B3</span>
            </div>
          </div>

          <h3 className="mt-4 font-serif-dossier text-lg font-bold italic text-[#5c1e16] sm:text-xl">
            {artifact.title}
          </h3>

          <div className="mt-3.5 space-y-3 font-serif-dossier text-[15px] italic leading-[1.82] text-[#292116]">
            {artifact.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {artifact.marginNote && (
            <div className="mt-4 font-mono-dossier text-[11px] text-[#8a2323]">
              ✎ {artifact.marginNote}
            </div>
          )}

          {artifact.signature && (
            <div className="mt-3 text-right font-serif-dossier text-sm font-bold italic text-[#4a3c26]">
              — {artifact.signature}
            </div>
          )}
        </article>
      );
    }

    if (artifact.format === 'RECEIPT') {
      return (
        <article className="relative mx-auto w-full max-w-[460px] rounded-[2px] border border-[#968c74] bg-[#f4efe1] p-5 text-[#22201b] shadow-[0_14px_34px_rgba(0,0,0,0.72)]">
          <div className="text-center font-mono-dossier">
            <div className="text-xs font-bold tracking-[0.16em] uppercase">
              {artifact.masthead}
            </div>
            <div className="mt-0.5 text-[10px] text-[#665f4d]">{artifact.dateStamp}</div>
            <div className="my-2.5 border-t border-dotted border-[#5c5543]" />
            <div className="text-sm font-bold">{artifact.title}</div>
            {artifact.subtitle && (
              <div className="text-[11px] text-[#5e5645]">{artifact.subtitle}</div>
            )}
            <div className="my-2.5 border-t border-dotted border-[#5c5543]" />
          </div>

          <div className="space-y-2.5 font-mono-dossier text-xs leading-[1.68] text-[#26221c]">
            {artifact.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="my-3 border-t border-dotted border-[#5c5543]" />
          <div className="flex items-center justify-between gap-2 font-mono-dossier text-[10px]">
            <span className="font-bold text-[#8f1f1f]">{artifact.stampText}</span>
            <span className="text-[#5e5645]">{artifact.signature}</span>
          </div>
          {artifact.marginNote && (
            <div className="mt-2.5 rounded border border-dashed border-[#9c4c40] bg-[#efe5ce] px-2.5 py-1.5 font-serif-dossier text-xs italic text-[#7a1e16]">
              {artifact.marginNote}
            </div>
          )}
        </article>
      );
    }

    if (artifact.format === 'LEDGER') {
      return (
        <article
          className="relative mx-auto w-full rounded-[2px] border-2 border-[#7a6d4f] bg-[#efe7cd] p-5 pl-9 text-[#211c13] shadow-[inset_0_0_24px_rgba(80,62,28,0.18),0_14px_34px_rgba(0,0,0,0.7)] sm:p-6 sm:pl-12"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(96,120,148,0.28) 28px)',
          }}
        >
          {/* Red vertical ledger margin rule */}
          <div className="pointer-events-none absolute inset-y-0 left-6 w-px bg-[#b84a44]/65 sm:left-8" />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#5c4f33] uppercase">
              {artifact.masthead}
            </div>
            <span className="font-mono-dossier text-[10px] text-[#6b5d3f]">
              {artifact.dateStamp}
            </span>
          </div>

          <h3 className="mt-2 font-serif-dossier text-lg font-extrabold text-[#1a150e] sm:text-xl">
            {artifact.title}
          </h3>

          <div className="mt-3 space-y-2.5 font-serif-dossier text-sm leading-[1.82] text-[#241d12] sm:text-[15px]">
            {artifact.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {artifact.marginNote && (
            <div className="mt-4 font-serif-dossier text-xs italic font-semibold text-[#8c1b1b]">
              ✎ {artifact.marginNote}
            </div>
          )}
          <div className="pointer-events-none absolute bottom-4 right-5 -rotate-6 rounded border-2 border-[#8c1b1b]/70 px-2 py-0.5 font-mono-dossier text-[10px] font-bold text-[#8c1b1b]/75 uppercase">
            {artifact.stampText}
          </div>
        </article>
      );
    }

    // POLICE_NOTE default kraft memo
    return (
      <article className="relative mx-auto w-full rounded-[2px] border-2 border-[#6e5d3e] bg-[linear-gradient(160deg,#dfd0b0_0%,#cbb88f_100%)] p-5 text-[#1d1811] shadow-[inset_0_0_30px_rgba(70,50,20,0.25),0_14px_34px_rgba(0,0,0,0.7)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[#4d3f28] pb-2">
          <div>
            <div className="font-mono-dossier text-[10px] font-bold tracking-[0.14em] text-[#4a3c24] uppercase">
              {artifact.masthead}
            </div>
            <h3 className="mt-1 font-serif-dossier text-lg font-extrabold sm:text-xl">
              {artifact.title}
            </h3>
          </div>
          <span className="rounded border-2 border-[#8c1b1b] px-2.5 py-0.5 font-mono-dossier text-[10px] font-bold text-[#8c1b1b] uppercase -rotate-3">
            {artifact.stampText}
          </span>
        </div>

        <div className="mt-3 space-y-2.5 font-mono-dossier text-[13px] leading-[1.7] text-[#241d13]">
          {artifact.paragraphs.map((p, idx) => (
            <p key={idx}>• {p}</p>
          ))}
        </div>

        {artifact.marginNote && (
          <div className="mt-4 border-t border-dashed border-[#6e5d3e] pt-2.5 font-serif-dossier text-xs italic text-[#7a1e16]">
            {artifact.marginNote}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/88 p-3 sm:p-5">
      <div className="animate-dossier-in flex max-h-[93vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border-2 border-[#6e6041] bg-[#171510] shadow-[0_26px_76px_rgba(0,0,0,0.92)]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#3f382a] bg-[#12100c] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <FormatIcon className="h-4 w-4 shrink-0 text-[#c8b653]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono-dossier text-[10px] font-bold tracking-wider uppercase">
                <span className={artifact.kind === 'INSIGHT' ? 'text-[#f0c869]' : 'text-[#84d9c9]'}>
                  {artifact.kind === 'INSIGHT'
                    ? 'Tài liệu mật · Gợi ý cốt lõi'
                    : getFormatLabel(artifact.format)}
                </span>
                <span aria-hidden="true" className="text-[#6e6650]">·</span>
                <span className="inline-flex items-center gap-1 text-[#b8af96]">
                  <EyeOff className="h-3 w-3" />
                  Chỉ mình bạn thấy
                </span>
              </div>
              <div className="truncate font-serif-dossier text-sm font-bold text-[#efe4be]">
                {isNewDiscovery ? `Phát hiện tại ${artifact.roomName}` : `Tang vật từ ${artifact.roomName}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="rounded border border-[#4a4231] bg-[#211e17] p-1.5 text-[#c8bfa6] hover:border-[#c8b653]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable physical document + interactive deduction quiz */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {(artifact.redactedNote || artifact.swappedFromRoomName) && (
            <div className="space-y-2">
              {artifact.redactedNote && (
                <div className="rounded border border-[#c94b4b] bg-[#290e10] px-3.5 py-2.5 text-xs text-[#ffd2d2]">
                  <div className="font-semibold">{artifact.redactedNote}</div>
                  {artifact.blurredClue && (
                    <div className="mt-2 rounded border border-dashed border-[#8a3a3a] bg-black/50 px-3 py-2 font-serif-dossier text-[13px] italic leading-relaxed text-[#f0d8d8]">
                      Dòng chữ mờ còn sót lại: “{artifact.blurredClue}”
                    </div>
                  )}
                </div>
              )}
              {artifact.swappedFromRoomName && (
                <div className="rounded border border-[#b07d42] bg-[#2e2011] px-3.5 py-2 text-xs text-[#f5dec2]">
                  Lưu ý dấu vết: Mẫu giấy này có vẻ vừa bị ai đó lén tráo mang sang từ <strong>{artifact.swappedFromRoomName}</strong>.
                </div>
              )}
            </div>
          )}

          {renderPaperProp()}

          {/* Deduction / Puzzle Extraction Area */}
          <div className="rounded border border-[#524936] bg-[#1e1b14] p-4">
            {artifact.solved ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#72e0cc]" />
                <div>
                  <div className="font-mono-dossier text-[11px] font-bold text-[#72e0cc] uppercase">
                    Đã xác minh manh mối
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#e8e0c9]">
                    {artifact.puzzle.rewardNote}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="font-mono-dossier text-[11px] font-bold text-[#e5cf6b] uppercase">
                  Rút manh mối từ tài liệu
                </div>
                <p className="mt-1 text-sm font-medium text-[#f2e8c9]">
                  {artifact.puzzle.question}
                </p>

                <div className="mt-3 space-y-2">
                  {artifact.puzzle.options.map((opt) => {
                    const isPicked = selectedOpt === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedOpt(opt.id);
                          onClearFeedback?.();
                          onSolve(artifact.id, opt.id);
                        }}
                        className={`w-full rounded border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors sm:text-[13px] ${
                          isPicked
                            ? 'border-[#d4be59] bg-[#4a3f1f] text-[#fff8db]'
                            : 'border-[#4a4231] bg-[#16140f] text-[#dfd5b9] hover:border-[#84d9c9] hover:bg-[#1a2b27]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {wrongFeedback && (
                  <div className="mt-3 rounded border border-[#b53d3d] bg-[#361414] px-3 py-2 text-xs text-[#ffd0d0]">
                    {wrongFeedback}
                  </div>
                )}

                <p className="mt-2.5 text-[11px] text-[#a59d84]">
                  Tài liệu đã được lưu sẵn trong mục <strong>Tang vật đã thu thập</strong>. Bạn có thể đóng lại để đọc tiếp sau.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#3f382a] bg-[#12100c] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#72d6c4] bg-[#1c5247] px-5 py-2 text-xs font-bold text-[#e6fffb] hover:bg-[#256b5d]"
          >
            {artifact.solved ? 'Cất vào hồ sơ' : 'Lưu vào hồ sơ & đóng'}
          </button>
        </div>
      </div>
    </div>
  );
};
