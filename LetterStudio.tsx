import React, { useRef, useState } from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Eye,
  PenTool,
  Trash2,
  Eraser,
} from 'lucide-react';
import { nanoid } from 'nanoid';
import type {
  LetterBorder,
  LetterConfig,
  LetterDivider,
  LetterFont,
  PaperStyle,
  StickerMotif,
  WaxSealStyle,
} from '../types/gift';
import { EnvelopeLetterView, FONT_CLASS_MAP, PAPER_META, WAX_SEAL_META } from './EnvelopeLetterView';
import { STICKER_LIST, StickerGlyph } from './StickerGlyph';

interface LetterStudioProps {
  letter: LetterConfig;
  onChange: (next: LetterConfig) => void;
}

const ENVELOPE_COLORS = [
  '#f2dfd5',
  '#f5e1e4',
  '#e7e0d2',
  '#dcd3e8',
  '#cfe0d6',
  '#8c3145',
  '#263952',
  '#a62d38',
];

const CLOSING_SUGGESTIONS = [
  'With love,',
  'Lots of love,',
  'Your friend,',
  'Best wishes,',
  'With warm hugs,',
  'Forever grateful,',
  'Sincerely,',
  'Yours truly,',
  'Always here for you,',
  'Love always,',
  'From,',
  'With affection,',
  'Your favorite human.',
];

export const LetterStudio: React.FC<LetterStudioProps> = ({ letter, onChange }) => {
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [drawing, setDrawing] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const update = (patch: Partial<LetterConfig>) => onChange({ ...letter, ...patch });

  const addSticker = (motif: StickerMotif, color: string) => {
    const idx = letter.stickers.length;
    update({
      stickers: [
        ...letter.stickers,
        {
          id: nanoid(6),
          motif,
          color,
          x: 15 + ((idx * 19) % 72),
          y: 12 + ((idx * 17) % 76),
          scale: 1,
          rotation: ((idx % 5) - 2) * 10,
        },
      ],
    });
  };

  const handleSigStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = letter.textColor === '#f8efe2' ? '#2d1f23' : letter.textColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
    setDrawing(true);
  };

  const handleSigMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
    ctx.stroke();
  };

  const handleSigEnd = () => {
    if (!drawing) return;
    setDrawing(false);
    const canvas = sigCanvasRef.current;
    if (canvas) {
      update({ signatureDataUrl: canvas.toDataURL('image/png') });
    }
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    update({ signatureDataUrl: null });
  };

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] overflow-hidden text-[#2d1f23]">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-[#632638]/10 bg-[#faf4ed]/80">
        <div>
          <h3 className="font-display text-xl font-semibold">Love Letter Studio</h3>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#eee3d6] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === 'write' ? 'bg-white text-[#632638] shadow-sm' : 'text-[#2d1f23]/70'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Compose
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === 'preview' ? 'bg-white text-[#632638] shadow-sm' : 'text-[#2d1f23]/70'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Envelope Preview
          </button>
        </div>
      </div>

      {mode === 'preview' ? (
        <div className="p-6 md:p-10 min-h-[540px] flex items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#fffaf4_0%,#f2e6db_100%)]">
          <EnvelopeLetterView letter={letter} startOpened={false} interactive />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          {/* Writing desk */}
          <div className="p-5 md:p-8 space-y-4 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f6ede2_100%)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-[#632638]/80 font-medium">Letter Title</span>
                <input
                  type="text"
                  maxLength={70}
                  value={letter.title}
                  onChange={(e) => update({ title: e.target.value })}
                  placeholder="To the light of my days"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#632638]/18 bg-white/90 focus:border-[#632638] outline-none font-display text-lg"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#632638]/80 font-medium">Date or Place</span>
                <input
                  type="text"
                  maxLength={50}
                  value={letter.dateLabel}
                  onChange={(e) => update({ dateLabel: e.target.value })}
                  placeholder="December 26, 2026"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#632638]/18 bg-white/90 focus:border-[#632638] outline-none"
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="text-[#632638]/80 font-medium">Recipient Name</span>
                <input
                  type="text"
                  maxLength={50}
                  value={letter.recipientName}
                  onChange={(e) => update({ recipientName: e.target.value })}
                  placeholder="e.g. Claire, Mom, Sam, or Alex"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#632638]/18 bg-white/90 focus:border-[#632638] outline-none"
                />
              </label>
            </div>

            {/* Paper textarea */}
            <div
              className="rounded-xl p-6 shadow-sm border relative transition-all"
              style={{
                background:
                  letter.paperStyle === 'custom'
                    ? letter.customPaperColor
                    : PAPER_META[letter.paperStyle]?.bg,
                borderColor: PAPER_META[letter.paperStyle]?.border,
                color: letter.textColor,
              }}
            >
              <textarea
                rows={11}
                maxLength={4000}
                value={letter.body}
                onChange={(e) => update({ body: e.target.value })}
                placeholder="Write every quiet thought you wish them to keep..."
                className={`w-full bg-transparent outline-none resize-y leading-[1.8] ${FONT_CLASS_MAP[letter.font]?.className}`}
                style={{
                  fontSize: `${letter.fontSize}px`,
                  textAlign: letter.alignment,
                  color: letter.textColor,
                }}
              />
              <div className="flex items-center justify-between text-[11px] opacity-60 pt-2 border-t border-current/15">
                <span>{letter.body.length} / 4000 characters</span>
                <span>{letter.stickers.length} stickers placed</span>
              </div>
            </div>

            {/* Customizable Closing / Sign-Off + Sender Name + Live Preview */}
            <div className="bg-white/85 border border-[#632638]/14 rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#632638]">Letter Closing / Sign-Off</span>
                {(letter.closingText ?? '').length > 0 && (
                  <button
                    type="button"
                    onClick={() => update({ closingText: '' })}
                    className="text-[11px] text-[#632638]/65 hover:text-[#632638]"
                  >
                    Clear closing
                  </button>
                )}
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-[#2d1f23]/70">Custom Closing (optional — write anything you like)</span>
                <input
                  type="text"
                  maxLength={120}
                  value={letter.closingText ?? ''}
                  onChange={(e) => update({ closingText: e.target.value })}
                  placeholder="e.g. Best wishes, Your friend, Forever grateful..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#632638]/18 bg-white focus:border-[#632638] outline-none font-display italic text-base"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-[11px] text-[#2d1f23]/60 block">Optional suggestions</span>
                <div className="flex flex-wrap gap-1.5">
                  {CLOSING_SUGGESTIONS.map((phrase) => {
                    const selected = (letter.closingText ?? '').trim() === phrase;
                    return (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => update({ closingText: phrase })}
                        className={`px-2.5 py-1 rounded-full text-[11px] border transition-colors ${
                          selected
                            ? 'bg-[#632638] text-[#faf6f1] border-[#632638]'
                            : 'bg-[#faf6f1] text-[#2d1f23]/80 border-[#632638]/18 hover:border-[#632638]/50'
                        }`}
                      >
                        {phrase}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block space-y-1 text-xs pt-1">
                <span className="text-[#632638]/85 font-medium">Your Name (Sender)</span>
                <input
                  type="text"
                  maxLength={100}
                  value={letter.senderName}
                  onChange={(e) => update({ senderName: e.target.value })}
                  placeholder="e.g. Daniel, Mom, or Elena & Sam"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#632638]/18 bg-white focus:border-[#632638] outline-none"
                />
              </label>

              {/* Live preview of closing & sender on selected stationery */}
              <div
                className="rounded-lg p-4 border transition-all"
                style={{
                  background:
                    letter.paperStyle === 'custom'
                      ? letter.customPaperColor
                      : PAPER_META[letter.paperStyle]?.bg,
                  borderColor: PAPER_META[letter.paperStyle]?.border,
                  color: letter.textColor,
                  textAlign: letter.alignment,
                }}
              >
                <span className="block text-[10px] uppercase tracking-[0.14em] opacity-55 mb-2">
                  Live Closing Preview
                </span>
                {(letter.closingText ?? '').trim().length > 0 && (
                  <p className="font-display italic text-lg opacity-85">
                    {(letter.closingText ?? '').trim()}
                  </p>
                )}
                {letter.signatureDataUrl ? (
                  <img
                    src={letter.signatureDataUrl}
                    alt="Handwritten signature preview"
                    className={`h-12 mt-1 object-contain ${
                      letter.alignment === 'center'
                        ? 'mx-auto'
                        : letter.alignment === 'right'
                        ? 'ml-auto'
                        : ''
                    }`}
                  />
                ) : (letter.signatureText || letter.senderName) ? (
                  <p className="font-vibes text-3xl sm:text-4xl mt-1 leading-none">
                    {letter.signatureText || letter.senderName}
                  </p>
                ) : (
                  <p className="text-xs italic opacity-45 mt-1">
                    Your closing and name will appear here
                  </p>
                )}
                {letter.senderName && letter.signatureDataUrl && (
                  <p className="text-xs opacity-70 mt-1">{letter.senderName}</p>
                )}
              </div>
            </div>

            {/* Handwritten signature pad */}
            <div className="bg-white/85 border border-[#632638]/14 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#632638]">Handwritten Signature</span>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="inline-flex items-center gap-1 text-xs text-[#632638]/75 hover:text-[#632638]"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Clear Drawing
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <input
                  type="text"
                  maxLength={32}
                  value={letter.signatureText}
                  onChange={(e) => update({ signatureText: e.target.value, signatureDataUrl: null })}
                  placeholder="Typed signature (e.g. Julian)"
                  className="px-3 py-2 rounded-lg border border-[#632638]/18 bg-white font-vibes text-2xl outline-none focus:border-[#632638]"
                />
                <canvas
                  ref={sigCanvasRef}
                  width={320}
                  height={90}
                  onPointerDown={handleSigStart}
                  onPointerMove={handleSigMove}
                  onPointerUp={handleSigEnd}
                  onPointerLeave={handleSigEnd}
                  className="w-full h-16 rounded-lg border border-dashed border-[#632638]/30 bg-[#faf6f1] cursor-crosshair touch-none"
                />
              </div>
              <p className="text-[11px] text-[#2d1f23]/55">
                Type a cursive name on the left, or draw your own signature on the sketch pad.
              </p>
            </div>
          </div>

          {/* Stationery Inspector */}
          <div className="border-t lg:border-t-0 lg:border-l border-[#632638]/10 bg-[#fdfaf6] p-4 space-y-5 overflow-y-auto max-h-[780px] text-xs">
            {/* Papers */}
            <div className="space-y-2">
              <p className="font-semibold text-[#632638]">Stationery Paper</p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(PAPER_META) as PaperStyle[]).map((key) => {
                  const meta = PAPER_META[key];
                  const active = letter.paperStyle === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => update({ paperStyle: key, textColor: meta.defaultInk })}
                      className={`p-2 rounded-lg border text-center transition-all ${
                        active ? 'border-[#632638] ring-1 ring-[#632638]' : 'border-[#632638]/15'
                      }`}
                    >
                      <span
                        className="block w-full h-7 rounded mb-1 border border-black/5"
                        style={{ background: key === 'custom' ? letter.customPaperColor : meta.bg }}
                      />
                      <span className="text-[10px] leading-tight block truncate">{meta.label}</span>
                    </button>
                  );
                })}
              </div>
              {letter.paperStyle === 'custom' && (
                <label className="flex items-center justify-between pt-1">
                  <span>Custom Sheet Color</span>
                  <input
                    type="color"
                    value={letter.customPaperColor}
                    onChange={(e) => update({ customPaperColor: e.target.value })}
                    className="w-8 h-7 rounded cursor-pointer"
                  />
                </label>
              )}
            </div>

            {/* Typography */}
            <div className="space-y-2 pt-3 border-t border-[#632638]/10">
              <p className="font-semibold text-[#632638]">Handwriting & Ink</p>
              <select
                value={letter.font}
                onChange={(e) => update({ font: e.target.value as LetterFont })}
                className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
              >
                {(Object.keys(FONT_CLASS_MAP) as LetterFont[]).map((f) => (
                  <option key={f} value={f}>
                    {FONT_CLASS_MAP[f].label}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-3 pt-1">
                <span className="text-[#2d1f23]/70">Size</span>
                <input
                  type="range"
                  min={15}
                  max={30}
                  value={letter.fontSize}
                  onChange={(e) => update({ fontSize: Number(e.target.value) })}
                  className="flex-1 atelier-slider"
                />
                <span className="tabular-nums w-8 text-right">{letter.fontSize}px</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-1 bg-[#f2e8dc] p-1 rounded-lg">
                  {([
                    ['left', AlignLeft],
                    ['center', AlignCenter],
                    ['right', AlignRight],
                  ] as const).map(([align, Icon]) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => update({ alignment: align })}
                      className={`p-1.5 rounded ${letter.alignment === align ? 'bg-white text-[#632638] shadow-sm' : ''}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2">
                  <span className="text-[#2d1f23]/70">Ink</span>
                  <input
                    type="color"
                    value={letter.textColor}
                    onChange={(e) => update({ textColor: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Borders & Dividers */}
            <div className="space-y-2 pt-3 border-t border-[#632638]/10">
              <p className="font-semibold text-[#632638]">Frame & Ornament</p>
              <select
                value={letter.border}
                onChange={(e) => update({ border: e.target.value as LetterBorder })}
                className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
              >
                <option value="double-gold">Double Gold Border</option>
                <option value="floral-corners">Floral Corners</option>
                <option value="botanical-frame">Botanical Frame</option>
                <option value="minimal-hairline">Minimal Hairline</option>
                <option value="none">Borderless</option>
              </select>
              <select
                value={letter.divider}
                onChange={(e) => update({ divider: e.target.value as LetterDivider })}
                className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
              >
                <option value="flourish">Calligraphy Flourish</option>
                <option value="heart">Heart Divider</option>
                <option value="botanical">Blossom Divider</option>
                <option value="stars">Sparkle Divider</option>
                <option value="line">Simple Hairline</option>
                <option value="none">No Divider</option>
              </select>
            </div>

            {/* Envelope & Wax Seal */}
            <div className="space-y-2 pt-3 border-t border-[#632638]/10">
              <p className="font-semibold text-[#632638]">Envelope & Wax Seal</p>
              <div className="flex flex-wrap gap-1.5">
                {ENVELOPE_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => update({ envelopeColor: hex })}
                    className={`w-6 h-6 rounded-full border-2 ${letter.envelopeColor === hex ? 'border-[#632638] scale-110' : 'border-white shadow-sm'}`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(Object.keys(WAX_SEAL_META) as WaxSealStyle[]).map((key) => {
                  const s = WAX_SEAL_META[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => update({ waxSeal: key })}
                      className={`p-1.5 rounded-lg border flex flex-col items-center gap-1 ${
                        letter.waxSeal === key ? 'border-[#632638] bg-[#f8efe8]' : 'border-[#632638]/12 bg-white'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full" style={{ backgroundColor: s.bg }} />
                      <span className="text-[9px] truncate w-full text-center">{s.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  type="text"
                  maxLength={2}
                  value={letter.waxInitial}
                  onChange={(e) => update({ waxInitial: e.target.value })}
                  placeholder="Seal initial"
                  className="px-2.5 py-1.5 rounded-lg border border-[#632638]/20 bg-white uppercase text-center"
                />
                <input
                  type="text"
                  maxLength={14}
                  value={letter.stampLabel}
                  onChange={(e) => update({ stampLabel: e.target.value })}
                  placeholder="AIR MAIL"
                  className="px-2.5 py-1.5 rounded-lg border border-[#632638]/20 bg-white uppercase text-center"
                />
              </div>
              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <span>Typewriter text reveal</span>
                <input
                  type="checkbox"
                  checked={letter.typewriterEffect}
                  onChange={(e) => update({ typewriterEffect: e.target.checked })}
                  className="accent-[#632638]"
                />
              </label>
            </div>

            {/* Stickers */}
            <div className="space-y-2 pt-3 border-t border-[#632638]/10">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#632638]">Decorative Stickers</p>
                {letter.stickers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => update({ stickers: [] })}
                    className="inline-flex items-center gap-1 text-[11px] text-rose-700"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {STICKER_LIST.slice(0, 8).map((s) => (
                  <button
                    key={s.motif}
                    type="button"
                    onClick={() => addSticker(s.motif, s.defaultColor)}
                    title={`Add ${s.label}`}
                    className="flex flex-col items-center p-1.5 rounded-lg border border-[#632638]/10 bg-white hover:border-[#632638]/40 transition-colors"
                  >
                    <StickerGlyph motif={s.motif} color={s.defaultColor} size={22} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
