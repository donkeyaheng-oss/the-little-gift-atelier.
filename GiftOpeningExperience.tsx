import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Flower2,
  Mail,
  Images,
  RotateCcw,
  ArrowRight,
  X,
  Edit3,
} from 'lucide-react';
import type { GiftData } from '../types/gift';
import { resolveTheme } from '../data/themes';
import { AnimatedBackground } from './AnimatedBackground';
import { GiftBox3D } from './GiftBox3D';
import { BouquetCanvas } from './BouquetCanvas';
import { EnvelopeLetterView } from './EnvelopeLetterView';
import { PhotoGalleryView } from './PhotoGalleryView';
import { MusicPlayer } from './MusicPlayer';

interface GiftOpeningExperienceProps {
  gift: GiftData;
  isPreview?: boolean;
  reducedMotion?: boolean;
  onExit?: () => void;
  onRemix?: () => void;
}

type Chapter = 'box' | 'bouquet' | 'letter' | 'photos';

export const GiftOpeningExperience: React.FC<GiftOpeningExperienceProps> = ({
  gift,
  isPreview = false,
  reducedMotion = false,
  onExit,
  onRemix,
}) => {
  const theme = resolveTheme(gift.occasion, gift.customTheme);
  const [chapter, setChapter] = useState<Chapter>('box');
  const [boxOpened, setBoxOpened] = useState(false);

  const handleOpenBox = () => {
    if (boxOpened) return;
    setBoxOpened(true);
    window.setTimeout(() => {
      setChapter('bouquet');
    }, 1100);
  };

  const replayOpening = () => {
    setBoxOpened(false);
    setChapter('box');
  };

  const chapters: Array<{ id: Chapter; label: string; icon: React.ReactNode }> = [
    { id: 'box', label: 'Gift Box', icon: <Gift className="w-3.5 h-3.5" /> },
    { id: 'bouquet', label: 'Bouquet', icon: <Flower2 className="w-3.5 h-3.5" /> },
    { id: 'letter', label: 'Letter', icon: <Mail className="w-3.5 h-3.5" /> },
    { id: 'photos', label: 'Photos', icon: <Images className="w-3.5 h-3.5" /> },
  ];

  const textClass = theme.isDark ? 'text-[#f8f1e6]' : 'text-[#2d1f23]';
  const mutedClass = theme.isDark ? 'text-[#f8f1e6]/72' : 'text-[#2d1f23]/68';
  const barBg = theme.isDark
    ? 'bg-[#19121a]/72 border-white/14 text-[#f8f1e6]'
    : 'bg-[#fdfaf6]/82 border-[#632638]/12 text-[#2d1f23]';

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden ${textClass}`}>
      <AnimatedBackground theme={theme} reducedMotion={reducedMotion} />

      {/* Minimal top floating bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 md:px-8 py-4">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-md text-xs ${barBg}`}>
          <span className="font-display text-base font-semibold whitespace-nowrap">
            {gift.title || theme.label}
          </span>
          {isPreview && (
            <>
              <span aria-hidden="true">·</span>
              <span className="opacity-70">Preview Mode</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onRemix && (
            <button
              type="button"
              onClick={onRemix}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border backdrop-blur-md text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap ${barBg}`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Customize This
            </button>
          )}
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border backdrop-blur-md text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap ${barBg}`}
            >
              <X className="w-3.5 h-3.5" />
              {isPreview ? 'Back to Editor' : 'Create Your Own'}
            </button>
          )}
        </div>
      </div>

      {/* Chapter navigation pills once box has been unlocked */}
      {boxOpened && (
        <div className="relative z-20 flex justify-center px-4 mt-1 mb-6">
          <div className={`inline-flex items-center gap-1 p-1 rounded-full border backdrop-blur-md ${barBg}`}>
            {chapters.map((c) => {
              const active = chapter === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChapter(c.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#632638] text-[#faf6f1] shadow-sm'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {c.icon}
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stage Content */}
      <main className="relative z-10 px-4 md:px-8 pb-32 pt-4 flex flex-col items-center justify-center min-h-[72vh]">
        <AnimatePresence mode="wait">
          {chapter === 'box' && (
            <motion.section
              key="chapter-box"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24, scale: 0.96 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center max-w-xl"
            >
              <p className={`text-xs tracking-[0.2em] uppercase mb-2 ${mutedClass}`}>
                {theme.label}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.08] font-medium">
                {gift.giftBox.tagHeading || (gift.letter.recipientName ? `For ${gift.letter.recipientName}` : 'For You')}
              </h1>
              <p className={`mt-3 text-sm sm:text-base max-w-md leading-relaxed ${mutedClass}`}>
                {gift.giftBox.introLine || 'Someone wrapped a little keepsake especially for you.'}
              </p>

              <div className={`my-6 ${!boxOpened && !reducedMotion ? 'animate-atelier-float' : ''}`}>
                <GiftBox3D config={gift.giftBox} isOpen={boxOpened} onClick={handleOpenBox} size="lg" />
              </div>

              <button
                type="button"
                onClick={handleOpenBox}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-lg hover:bg-[#4c1c2a] transition-colors"
              >
                <Gift className="w-4 h-4" />
                {boxOpened ? 'Opening your surprise...' : 'Untie the ribbon & open'}
              </button>
            </motion.section>
          )}

          {chapter === 'bouquet' && (
            <motion.section
              key="chapter-bouquet"
              initial={{ opacity: 0, scale: 0.94, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-3xl flex flex-col items-center text-center"
            >
              <p className={`text-xs tracking-[0.2em] uppercase ${mutedClass}`}>
                Hand-Arranged for You
              </p>
              <h2 className="font-display text-4xl sm:text-5xl mt-1 mb-3">
                Your Custom Bouquet
              </h2>
              <p className={`text-xs sm:text-sm max-w-md ${mutedClass}`}>
                Every single stem placed exactly as {gift.letter.senderName || 'the sender'} arranged it.
              </p>

              <div className="w-full max-w-[490px] aspect-[6/7] my-2">
                <BouquetCanvas bouquet={gift.bouquet} readOnly />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setChapter('letter')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-md hover:bg-[#4c1c2a] transition-colors"
                >
                  Open the Love Letter
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {chapter === 'letter' && (
            <motion.section
              key="chapter-letter"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex flex-col items-center"
            >
              <div className="text-center mb-8">
                <p className={`text-xs tracking-[0.2em] uppercase ${mutedClass}`}>
                  Sealed in Wax
                </p>
                <h2 className="font-display text-4xl sm:text-5xl mt-1">
                  A Letter for You
                </h2>
              </div>

              <EnvelopeLetterView letter={gift.letter} interactive />

              <div className="mt-10 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setChapter('photos')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-md hover:bg-[#4c1c2a] transition-colors"
                >
                  View the Photo Album
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {chapter === 'photos' && (
            <motion.section
              key="chapter-photos"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex flex-col items-center"
            >
              <PhotoGalleryView gallery={gift.gallery} isDark={theme.isDark} />

              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={replayOpening}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-medium backdrop-blur-md ${barBg}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay Gift Opening
                </button>
                {onExit && (
                  <button
                    type="button"
                    onClick={onExit}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#632638] text-[#faf6f1] text-xs font-medium hover:bg-[#4c1c2a] transition-colors"
                  >
                    {isPreview ? 'Return to Studio' : 'Create Your Own Gift'}
                  </button>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent floating music player */}
      {gift.music.sourceType !== 'none' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-sm">
          <MusicPlayer
            music={gift.music}
            accentColor={theme.isDark ? '#b46f7e' : '#632638'}
            isDark={theme.isDark}
            autoAttempt={boxOpened}
          />
        </div>
      )}
    </div>
  );
};
