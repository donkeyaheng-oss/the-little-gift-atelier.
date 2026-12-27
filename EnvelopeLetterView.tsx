import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, MailOpen } from 'lucide-react';
import type { LetterConfig, LetterFont, PaperStyle, WaxSealStyle } from '../types/gift';
import { StickerGlyph } from './StickerGlyph';

interface EnvelopeLetterViewProps {
  letter: LetterConfig;
  startOpened?: boolean;
  onOpened?: () => void;
  interactive?: boolean;
}

export const PAPER_META: Record<
  PaperStyle,
  { label: string; bg: string; border: string; defaultInk: string; texture?: string }
> = {
  'vintage-parchment': {
    label: 'Vintage Parchment',
    bg: 'linear-gradient(155deg, #f3e6cf 0%, #ead6b7 52%, #f1e2c8 100%)',
    border: 'rgba(130, 95, 58, 0.28)',
    defaultInk: '#3d2a1c',
  },
  'antique-ivory': {
    label: 'Antique Ivory',
    bg: 'linear-gradient(160deg, #fcf9f2 0%, #f5eee1 100%)',
    border: 'rgba(165, 136, 94, 0.28)',
    defaultInk: '#362723',
  },
  'soft-pink': {
    label: 'Soft Pink',
    bg: 'linear-gradient(160deg, #fff5f6 0%, #f8e2e6 100%)',
    border: 'rgba(182, 114, 126, 0.28)',
    defaultInk: '#4a2631',
  },
  'burgundy-romantic': {
    label: 'Burgundy Velvet',
    bg: 'linear-gradient(160deg, #5c2233 0%, #3d1421 100%)',
    border: 'rgba(229, 194, 130, 0.35)',
    defaultInk: '#f8efe2',
  },
  'christmas-stationery': {
    label: 'Christmas Holly',
    bg: 'linear-gradient(160deg, #fbf6ed 0%, #f2e8da 100%)',
    border: 'rgba(150, 44, 54, 0.35)',
    defaultInk: '#2f241f',
  },
  'floral-paper': {
    label: 'Floral Garden',
    bg: 'linear-gradient(155deg, #fdfaf5 0%, #f6ecf0 55%, #eff3ec 100%)',
    border: 'rgba(156, 115, 128, 0.25)',
    defaultInk: '#36272b',
  },
  'minimalist-white': {
    label: 'Minimalist White',
    bg: '#ffffff',
    border: 'rgba(45, 31, 35, 0.14)',
    defaultInk: '#262022',
  },
  'lavender-stationery': {
    label: 'Lavender Mist',
    bg: 'linear-gradient(160deg, #f8f4fc 0%, #ece3f5 100%)',
    border: 'rgba(130, 108, 160, 0.28)',
    defaultInk: '#312540',
  },
  custom: {
    label: 'Custom Paper',
    bg: '#faf4ec',
    border: 'rgba(99, 38, 56, 0.24)',
    defaultInk: '#2d1f23',
  },
};

export const FONT_CLASS_MAP: Record<LetterFont, { label: string; className: string }> = {
  cormorant: { label: 'Cormorant Serif', className: 'font-display' },
  lora: { label: 'Lora Classic', className: 'font-serif-body' },
  pinyon: { label: 'Pinyon Script', className: 'font-script' },
  'great-vibes': { label: 'Great Vibes', className: 'font-vibes' },
  dancing: { label: 'Dancing Script', className: 'font-dancing' },
  caveat: { label: 'Caveat Hand', className: 'font-caveat' },
};

export const WAX_SEAL_META: Record<WaxSealStyle, { label: string; bg: string; rim: string; accent: string }> = {
  'crimson-heart': { label: 'Crimson Wax', bg: '#8f2434', rim: '#5e131e', accent: '#f6dfb2' },
  'gold-star': { label: 'Antique Gold', bg: '#c39747', rim: '#8f6925', accent: '#fff4d4' },
  'rose-blush': { label: 'Blush Rose', bg: '#c97e8c', rim: '#995361', accent: '#fff2f4' },
  'forest-pine': { label: 'Forest Green', bg: '#315443', rim: '#1c3328', accent: '#f0d79e' },
  'burgundy-monogram': { label: 'Deep Burgundy', bg: '#5a1e2e', rim: '#380e1a', accent: '#ecd09b' },
  'lavender-moon': { label: 'Lavender Wax', bg: '#7b6399', rim: '#513c6b', accent: '#f7ecda' },
};

export const EnvelopeLetterView: React.FC<EnvelopeLetterViewProps> = ({
  letter,
  startOpened = false,
  onOpened,
  interactive = true,
}) => {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'open'>(startOpened ? 'open' : 'sealed');
  const [typedCount, setTypedCount] = useState(letter.typewriterEffect ? 0 : letter.body.length);

  useEffect(() => {
    if (startOpened) {
      setStage('open');
    }
  }, [startOpened]);

  useEffect(() => {
    if (stage !== 'open') return;
    if (!letter.typewriterEffect) {
      setTypedCount(letter.body.length);
      return;
    }
    setTypedCount(0);
    const total = letter.body.length;
    const step = Math.max(1, Math.ceil(total / 120));
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev + step >= total) {
          clearInterval(timer);
          return total;
        }
        return prev + step;
      });
    }, 28);
    return () => clearInterval(timer);
  }, [stage, letter.body, letter.typewriterEffect]);

  const openEnvelope = () => {
    if (!interactive || stage !== 'sealed') return;
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
      onOpened?.();
    }, 950);
  };

  const paper = PAPER_META[letter.paperStyle] || PAPER_META['antique-ivory'];
  const paperBackground =
    letter.paperStyle === 'custom' ? letter.customPaperColor : paper.bg;
  const seal = WAX_SEAL_META[letter.waxSeal] || WAX_SEAL_META['crimson-heart'];
  const fontInfo = FONT_CLASS_MAP[letter.font] || FONT_CLASS_MAP.cormorant;
  const displayBody = letter.typewriterEffect ? letter.body.slice(0, typedCount) : letter.body;

  const borderClass =
    letter.border === 'double-gold'
      ? 'ring-1 ring-[#c59b4e]/55 outline outline-1 outline-[#c59b4e]/35 -outline-offset-8'
      : letter.border === 'minimal-hairline'
      ? 'ring-1 ring-current/15'
      : letter.border === 'floral-corners' || letter.border === 'botanical-frame'
      ? 'ring-1 ring-[#b88b94]/45'
      : '';

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -28, scale: 0.94 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[440px] flex flex-col items-center"
          >
            <div
              role="button"
              tabIndex={0}
              onClick={openEnvelope}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openEnvelope()}
              className={`relative w-full aspect-[1.52/1] rounded-xl shadow-[0_28px_60px_-18px_rgba(45,31,35,0.3)] cursor-pointer select-none ${
                stage === 'sealed' ? 'animate-atelier-float' : ''
              }`}
              style={{
                backgroundColor: letter.envelopeColor,
                perspective: '900px',
              }}
              aria-label="Open wax-sealed letter"
            >
              {/* Inner letter peeking upward during opening */}
              <motion.div
                className="absolute inset-x-5 top-4 bottom-4 rounded-md shadow-inner flex flex-col items-center justify-start pt-5 px-4 overflow-hidden"
                style={{ background: paperBackground }}
                animate={stage === 'opening' ? { y: -76 } : { y: 0 }}
                transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="font-script text-xl opacity-75" style={{ color: letter.textColor }}>
                  {letter.title || 'A Letter for You'}
                </span>
              </motion.div>

              {/* Envelope back sides */}
              <div
                className="absolute inset-0 rounded-xl overflow-hidden"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.03), rgba(0,0,0,0.09))`,
                }}
              >
                <svg viewBox="0 0 440 290" className="w-full h-full" preserveAspectRatio="none">
                  <polygon points="0,0 220,165 0,290" fill={letter.envelopeColor} filter="brightness(0.95)" />
                  <polygon points="440,0 220,165 440,290" fill={letter.envelopeColor} filter="brightness(0.92)" />
                  <polygon points="0,290 220,136 440,290" fill={letter.envelopeColor} filter="brightness(0.98)" />
                  <polyline points="0,290 220,136 440,290" fill="none" stroke="rgba(45,31,35,0.12)" strokeWidth="1" />
                </svg>
              </div>

              {/* Stamp */}
              <div className="absolute top-4 right-5 w-14 h-16 bg-[#faf5ec] border-2 border-dashed border-[#a5865a]/45 rounded-sm flex flex-col items-center justify-center shadow-sm rotate-3">
                <StickerGlyph motif="rose" color="#b3495c" size={22} />
                <span className="text-[8px] font-display tracking-wide text-[#632638] mt-0.5 text-center leading-tight px-0.5">
                  {letter.stampLabel || 'AIR MAIL'}
                </span>
              </div>

              {/* Recipient calligraphy */}
              <div className="absolute bottom-5 left-6 right-6 text-left pointer-events-none">
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#2d1f23]/55">For</p>
                <p className="font-script text-3xl text-[#2d1f23]/90 leading-none">
                  {letter.recipientName || 'Someone Dear'}
                </p>
              </div>

              {/* Top triangular flap that swings up */}
              <motion.div
                className="absolute top-0 inset-x-0 h-[58%] origin-top"
                animate={stage === 'opening' ? { rotateX: 165 } : { rotateX: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d', zIndex: stage === 'opening' ? 1 : 20 }}
              >
                <svg viewBox="0 0 440 168" className="w-full h-full drop-shadow-md" preserveAspectRatio="none">
                  <polygon points="0,0 440,0 220,164" fill={letter.envelopeColor} filter="brightness(1.03)" />
                  <polyline points="0,0 220,164 440,0" fill="none" stroke="rgba(45,31,35,0.12)" strokeWidth="1" />
                </svg>
              </motion.div>

              {/* Clickable Wax Seal */}
              <motion.div
                className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-30"
                animate={stage === 'opening' ? { scale: 1.3, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center shadow-[0_8px_18px_rgba(35,12,20,0.38)] hover:scale-105 transition-transform"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${seal.bg}, ${seal.rim})`,
                    border: `2px solid ${seal.rim}`,
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-full border flex items-center justify-center"
                    style={{ borderColor: `${seal.accent}88` }}
                  >
                    <span
                      className="font-script text-2xl leading-none"
                      style={{ color: seal.accent }}
                    >
                      {(letter.waxInitial || letter.senderName?.[0] || 'A').toUpperCase().slice(0, 2)}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            <button
              type="button"
              onClick={openEnvelope}
              className="mt-7 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-md hover:bg-[#4e1d2c] transition-colors"
            >
              <MailOpen className="w-4 h-4" />
              Break the seal to read
            </button>
          </motion.div>
        ) : (
          <motion.article
            key="letter-paper"
            initial={{ opacity: 0, y: 34, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full rounded-xl p-7 sm:p-10 md:p-12 deckle-shadow overflow-hidden ${borderClass}`}
            style={{
              background: paperBackground,
              color: letter.textColor,
              border: `1px solid ${paper.border}`,
              textAlign: letter.alignment,
            }}
          >
            {/* Corner ornaments */}
            {(letter.border === 'floral-corners' || letter.border === 'botanical-frame') && (
              <>
                <div className="absolute top-3 left-3 opacity-65 pointer-events-none">
                  <StickerGlyph motif="flower" color="#c88a91" size={26} />
                </div>
                <div className="absolute top-3 right-3 opacity-65 pointer-events-none">
                  <StickerGlyph motif="flower" color="#c88a91" size={26} />
                </div>
                <div className="absolute bottom-3 left-3 opacity-65 pointer-events-none">
                  <StickerGlyph motif="flower" color="#c88a91" size={26} />
                </div>
                <div className="absolute bottom-3 right-3 opacity-65 pointer-events-none">
                  <StickerGlyph motif="flower" color="#c88a91" size={26} />
                </div>
              </>
            )}

            {/* User-placed stickers on the stationery */}
            {letter.stickers.map((st) => (
              <div
                key={st.id}
                className="absolute pointer-events-none"
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rotation}deg)`,
                }}
              >
                <StickerGlyph motif={st.motif} color={st.color} size={32} />
              </div>
            ))}

            {/* Date & stamp row */}
            <div className="flex items-start justify-between gap-4 mb-6 opacity-75">
              <span className="font-serif-body italic text-xs sm:text-sm">
                {letter.dateLabel || 'Written with care'}
              </span>
              {letter.stampLabel && (
                <span className="text-[10px] tracking-[0.18em] uppercase border border-current/30 px-2 py-0.5 rounded-sm">
                  {letter.stampLabel}
                </span>
              )}
            </div>

            {/* Title */}
            {letter.title && (
              <h3 className="font-script text-4xl sm:text-5xl leading-tight mb-2">
                {letter.title}
              </h3>
            )}

            {/* Salutation */}
            <p className="font-display italic text-xl sm:text-2xl opacity-90 mb-5">
              Dearest {letter.recipientName || 'You'},
            </p>

            {/* Divider */}
            {letter.divider !== 'none' && (
              <div className="flex items-center justify-center gap-3 my-5 opacity-60">
                <span className="h-px flex-1 max-w-[100px] bg-current/40" />
                {letter.divider === 'heart' && <StickerGlyph motif="heart" color="currentColor" size={14} />}
                {letter.divider === 'stars' && <StickerGlyph motif="sparkle" color="currentColor" size={16} />}
                {letter.divider === 'botanical' && <StickerGlyph motif="flower" color="currentColor" size={16} />}
                {letter.divider === 'flourish' && <span className="font-script text-xl leading-none">~</span>}
                <span className="h-px flex-1 max-w-[100px] bg-current/40" />
              </div>
            )}

            {/* Body */}
            <div
              className={`${fontInfo.className} whitespace-pre-wrap leading-[1.85] min-h-[140px]`}
              style={{ fontSize: `${letter.fontSize}px` }}
            >
              {displayBody}
              {letter.typewriterEffect && typedCount < letter.body.length && (
                <span className="inline-block w-0.5 h-5 bg-current ml-0.5 animate-pulse align-middle" />
              )}
            </div>

            {/* Closing & signature */}
            <div className="mt-10 pt-4">
              {((letter.closingText ?? 'Warmly,').trim().length > 0) && (
                <p className="font-display italic text-lg opacity-85">
                  {(letter.closingText ?? 'Warmly,').trim()}
                </p>
              )}
              {letter.signatureDataUrl ? (
                <img
                  src={letter.signatureDataUrl}
                  alt="Handwritten signature"
                  className={`h-16 mt-2 object-contain ${
                    letter.alignment === 'center'
                      ? 'mx-auto'
                      : letter.alignment === 'right'
                      ? 'ml-auto'
                      : ''
                  }`}
                />
              ) : (letter.signatureText || letter.senderName) ? (
                <p className="font-vibes text-4xl sm:text-5xl mt-1 leading-none">
                  {letter.signatureText || letter.senderName}
                </p>
              ) : null}
              {letter.senderName && letter.signatureDataUrl && (
                <p className="text-xs opacity-70 mt-1">{letter.senderName}</p>
              )}
            </div>

            {/* Replay envelope */}
            {interactive && (
              <div className="mt-8 pt-4 border-t border-current/12 flex justify-center">
                <button
                  type="button"
                  onClick={() => setStage('sealed')}
                  className="inline-flex items-center gap-1.5 text-xs opacity-65 hover:opacity-100 transition-opacity"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Seal & replay envelope animation
                </button>
              </div>
            )}
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
};
