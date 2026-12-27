import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Save,
  Share2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { GiftData, OccasionId, PublishedGiftMeta } from '../types/gift';
import { OCCASION_LIST, OCCASION_THEMES, resolveTheme } from '../data/themes';
import {
  deletePublishedGift,
  publishGift,
  saveDraftLocally,
  updatePublishedGift,
} from '../services/giftStorage';
import { AnimatedBackground } from './AnimatedBackground';
import { AtmosphereStudio } from './AtmosphereStudio';
import { BouquetStudio } from './BouquetStudio';
import { LetterStudio } from './LetterStudio';
import { PhotoStudio } from './PhotoStudio';
import { MusicStudio } from './MusicStudio';
import { GiftBoxStudio } from './GiftBoxStudio';
import { GiftOpeningExperience } from './GiftOpeningExperience';
import { ShareDialog } from './ShareDialog';

interface GiftCreationWizardProps {
  gift: GiftData;
  onChange: (next: GiftData) => void;
  initialPublishedMeta?: PublishedGiftMeta | null;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onGoHome: () => void;
  onOpenGiftRoute: (id: string) => void;
}

const STEPS = [
  { id: 1, short: 'Occasion', title: 'Choose an Occasion' },
  { id: 2, short: 'Atmosphere', title: 'Customize Atmosphere' },
  { id: 3, short: 'Bouquet', title: 'Design Your Bouquet' },
  { id: 4, short: 'Letter', title: 'Write Your Letter' },
  { id: 5, short: 'Photos', title: 'Add & Edit Photos' },
  { id: 6, short: 'Music', title: 'Choose Background Music' },
  { id: 7, short: 'Gift Box', title: 'Wrap the Gift Box' },
  { id: 8, short: 'Preview', title: 'Preview the Experience' },
  { id: 9, short: 'Share', title: 'Save & Share Link' },
];

export const GiftCreationWizard: React.FC<GiftCreationWizardProps> = ({
  gift,
  onChange,
  initialPublishedMeta = null,
  reducedMotion,
  onToggleReducedMotion,
  onGoHome,
  onOpenGiftRoute,
}) => {
  const [step, setStep] = useState(1);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedMeta, setPublishedMeta] = useState<PublishedGiftMeta | null>(initialPublishedMeta);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);

  useEffect(() => {
    if (initialPublishedMeta) {
      setPublishedMeta(initialPublishedMeta);
    }
  }, [initialPublishedMeta]);

  const theme = resolveTheme(gift.occasion, gift.customTheme);

  // Debounced autosave to IndexedDB so creators never lose work
  useEffect(() => {
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      void saveDraftLocally(gift).then(() => setSaveStatus('saved'));
    }, 650);
    return () => clearTimeout(timer);
  }, [gift]);

  const handleManualSave = async () => {
    setSaveStatus('saving');
    await saveDraftLocally(gift);
    setSaveStatus('saved');
  };

  const selectOccasion = (id: OccasionId) => {
    const nextTheme = OCCASION_THEMES[id];
    onChange({
      ...gift,
      occasion: id,
      customTheme: {
        name: nextTheme.label,
        primaryColor: nextTheme.primaryColor,
        secondaryColor: nextTheme.secondaryColor,
        accentColor: nextTheme.accentColor,
        surfaceTint: nextTheme.surfaceTint,
        textColor: nextTheme.textColor,
        isDark: nextTheme.isDark,
        backdrop: nextTheme.backdrop,
        particles: [...nextTheme.particles],
        particleDensity: nextTheme.particleDensity,
        glowEffect: nextTheme.glowEffect,
        showClouds: nextTheme.showClouds,
        showLights: nextTheme.showLights,
        showEnvelopes: nextTheme.showEnvelopes,
      },
      bouquet: {
        ...gift.bouquet,
        wrappingColor: nextTheme.recommendedWrap,
        ribbonColor: nextTheme.recommendedRibbon,
      },
      giftBox: {
        ...gift.giftBox,
        boxColor: nextTheme.recommendedBox,
        ribbonColor: nextTheme.recommendedRibbon,
      },
    });
  };

  const handlePublish = async () => {
    setPublishError(null);
    if (!gift.title.trim()) {
      setPublishError('Please give your gift a short title before sharing.');
      return;
    }
    setPublishing(true);
    try {
      if (publishedMeta?.id && publishedMeta?.editToken) {
        const res = await updatePublishedGift(publishedMeta.id, publishedMeta.editToken, gift);
        setPublishedMeta(res.meta);
        onChange(res.gift);
      } else {
        const res = await publishGift(gift);
        setPublishedMeta(res.meta);
        onChange(res.gift);
      }
      setShowShareDialog(true);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Unable to publish gift right now.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeletePublished = async () => {
    if (!publishedMeta?.id || !publishedMeta?.editToken) return;
    await deletePublishedGift(publishedMeta.id, publishedMeta.editToken);
    setPublishedMeta(null);
  };

  if (fullPreviewOpen) {
    return (
      <GiftOpeningExperience
        gift={gift}
        isPreview
        reducedMotion={reducedMotion}
        onExit={() => setFullPreviewOpen(false)}
      />
    );
  }

  const currentMeta = STEPS[step - 1];
  const progressPct = Math.round((step / STEPS.length) * 100);
  const headerTone = theme.isDark
    ? 'bg-[#17111a]/80 border-white/12 text-[#f8f1e6]'
    : 'bg-[#fdfaf6]/88 border-[#632638]/12 text-[#2d1f23]';

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedBackground theme={theme} reducedMotion={reducedMotion} subtle />

      {/* Top Studio Bar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md px-4 md:px-8 py-3 ${headerTone}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display text-xl md:text-2xl font-semibold whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          >
            The Little Gift Atelier
          </button>

          <div className="hidden md:flex items-center gap-4 text-xs opacity-80">
            <span className="whitespace-nowrap">
              Step {step} of {STEPS.length} · {currentMeta.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {saveStatus === 'saving' ? 'Saving draft...' : 'Draft saved'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualSave}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-current/18 text-xs font-medium hover:bg-black/5 transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={() => setFullPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#632638] text-[#faf6f1] text-xs font-medium hover:bg-[#4c1c2a] transition-colors whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="max-w-7xl mx-auto mt-2.5 h-1 rounded-full bg-current/10 overflow-hidden">
          <div
            className="h-full bg-[#c59b4e] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Step navigation strip */}
      <nav
        aria-label="Gift creation steps"
        className="relative z-20 max-w-7xl w-full mx-auto px-4 md:px-8 pt-5 pb-2"
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {STEPS.map((s) => {
            const active = s.id === step;
            const visited = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? 'bg-[#632638] text-[#faf6f1] font-medium shadow-sm'
                    : theme.isDark
                    ? 'bg-white/10 text-[#f8f1e6]/80 hover:bg-white/18'
                    : 'bg-white/80 text-[#2d1f23]/75 hover:bg-white border border-[#632638]/12'
                }`}
              >
                {visited ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <span className="tabular-nums opacity-70">{s.id}.</span>
                )}
                {s.short}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Step Canvas */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-4 pb-28">
        <div className="mb-5">
          <h1
            className={`font-display text-3xl md:text-4xl font-medium ${
              theme.isDark ? 'text-[#faf2e6]' : 'text-[#2d1f23]'
            }`}
          >
            {currentMeta.title}
          </h1>
        </div>

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {OCCASION_LIST.map((occ) => {
              const selected = gift.occasion === occ.id;
              return (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() => selectOccasion(occ.id)}
                  className={`group relative overflow-hidden rounded-2xl p-5 text-left transition-all border ${
                    selected
                      ? 'border-[#c59b4e] ring-2 ring-[#c59b4e]/60 scale-[1.01]'
                      : 'border-[#632638]/14 hover:border-[#632638]/40'
                  }`}
                  style={{
                    background: occ.gradientCss,
                    color: occ.textColor,
                  }}
                >
                  {occ.heroImage && (
                    <div
                      className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity"
                      style={{ backgroundImage: `url(${occ.heroImage})` }}
                    />
                  )}
                  <div className="relative z-10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-semibold">{occ.label}</span>
                      {selected && (
                        <span className="w-6 h-6 rounded-full bg-[#c59b4e] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed">{occ.shortDesc}</p>
                    <p className="text-[11px] font-serif-body italic opacity-75 pt-1">
                      {occ.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <AtmosphereStudio
            theme={gift.customTheme}
            onChange={(nextTheme) =>
              onChange({
                ...gift,
                occasion: gift.occasion === 'custom' ? 'custom' : gift.occasion,
                customTheme: nextTheme,
              })
            }
            reducedMotion={reducedMotion}
            onToggleReducedMotion={onToggleReducedMotion}
          />
        )}

        {step === 3 && (
          <BouquetStudio
            bouquet={gift.bouquet}
            onChange={(nextBouquet) => onChange({ ...gift, bouquet: nextBouquet })}
          />
        )}

        {step === 4 && (
          <LetterStudio
            letter={gift.letter}
            onChange={(nextLetter) => onChange({ ...gift, letter: nextLetter })}
          />
        )}

        {step === 5 && (
          <PhotoStudio
            gallery={gift.gallery}
            onChange={(nextGallery) => onChange({ ...gift, gallery: nextGallery })}
          />
        )}

        {step === 6 && (
          <MusicStudio
            music={gift.music}
            accentColor={theme.isDark ? '#a86575' : '#632638'}
            onChange={(nextMusic) => onChange({ ...gift, music: nextMusic })}
          />
        )}

        {step === 7 && (
          <GiftBoxStudio
            giftBox={gift.giftBox}
            onChange={(nextBox) => onChange({ ...gift, giftBox: nextBox })}
          />
        )}

        {step === 8 && (
          <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl p-8 md:p-12 text-center text-[#2d1f23] space-y-5 shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)]">
            <Sparkles className="w-8 h-8 mx-auto text-[#c59b4e]" />
            <h2 className="font-display text-3xl md:text-4xl">
              Step into your recipient's shoes
            </h2>
            <p className="text-sm text-[#2d1f23]/72 max-w-lg mx-auto leading-relaxed">
              Launch the complete animated opening experience to untie your gift box, inspect every exact flower position, break the wax seal, flip through your framed photos, and test the music player.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFullPreviewOpen(true)}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-md hover:bg-[#4d1c2a] transition-colors"
              >
                <Eye className="w-4 h-4" />
                Launch Full Recipient Preview
              </button>
              <button
                type="button"
                onClick={() => setStep(9)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#632638]/25 bg-white text-[#632638] text-sm font-medium hover:bg-[#f6ece3] transition-colors"
              >
                Continue to Share
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="max-w-2xl mx-auto bg-[#fdfaf6]/94 backdrop-blur-md border border-[#632638]/14 rounded-2xl p-7 md:p-10 text-[#2d1f23] shadow-[0_18px_50px_-20px_rgba(45,31,35,0.2)] space-y-6">
            <div>
              <h2 className="font-display text-3xl md:text-4xl">
                {publishedMeta?.editToken ? 'Update your published gift' : 'Ready to seal & share'}
              </h2>
              <p className="text-sm text-[#2d1f23]/68 mt-1">
                {publishedMeta?.editToken
                  ? 'Saving updates your live gift link immediately. Your recipient link stays the same.'
                  : 'No sign-up or account required. Publish to receive a unique public link and a private edit link.'}
              </p>
            </div>

            <div className="space-y-4">
              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-[#632638]">Gift Title</span>
                <input
                  type="text"
                  maxLength={70}
                  value={gift.title}
                  onChange={(e) => onChange({ ...gift, title: e.target.value })}
                  placeholder="A Birthday Surprise for Claire"
                  className="w-full px-4 py-3 rounded-xl border border-[#632638]/20 bg-white text-sm outline-none focus:border-[#632638]"
                />
              </label>

              {/* Summary strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#f6efe6] p-4 rounded-xl border border-[#632638]/10">
                <div>
                  <span className="opacity-60 block">Occasion</span>
                  <span className="font-medium">{theme.label}</span>
                </div>
                <div>
                  <span className="opacity-60 block">Bouquet</span>
                  <span className="font-medium tabular-nums">{gift.bouquet.items.length} stems</span>
                </div>
                <div>
                  <span className="opacity-60 block">Photos</span>
                  <span className="font-medium tabular-nums">{gift.gallery.photos.length} framed</span>
                </div>
                <div>
                  <span className="opacity-60 block">Music</span>
                  <span className="font-medium truncate block">
                    {gift.music.sourceType === 'none' ? 'Silent' : gift.music.title}
                  </span>
                </div>
              </div>
            </div>

            {publishError && (
              <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {publishError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className="flex-1 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-md hover:bg-[#4e1d2c] transition-colors disabled:opacity-60"
              >
                {publishing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {publishedMeta?.editToken ? 'Saving Changes...' : 'Sealing & Uploading Gift...'}
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    {publishedMeta?.editToken ? 'Save Changes to Gift' : 'Create Shareable Gift'}
                  </>
                )}
              </button>
              {publishedMeta && (
                <button
                  type="button"
                  onClick={() => setShowShareDialog(true)}
                  className="px-5 py-3.5 rounded-full border border-[#632638]/25 bg-white text-xs font-medium text-[#632638] hover:bg-[#f6ece3]"
                >
                  View Share Link
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Sticky Step Controls */}
      <footer className={`fixed bottom-0 inset-x-0 z-20 border-t backdrop-blur-md px-4 md:px-8 py-3 ${headerTone}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (step === 1 ? onGoHome() : setStep((s) => Math.max(1, s - 1)))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-current/20 text-xs font-medium hover:bg-black/5 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {step === 1 ? 'Home' : 'Previous'}
          </button>

          <span className="text-xs opacity-70 hidden sm:inline tabular-nums">
            {step} / {STEPS.length} · {currentMeta.short}
          </span>

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#632638] text-[#faf6f1] text-xs font-medium hover:bg-[#4e1d2c] transition-colors whitespace-nowrap"
            >
              Next: {STEPS[step].short}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#c59b4e] text-[#24161a] text-xs font-semibold hover:bg-[#b88f42] transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              {publishing
                ? publishedMeta?.editToken
                  ? 'Saving...'
                  : 'Publishing...'
                : publishedMeta?.editToken
                  ? 'Save Changes'
                  : 'Publish Gift'}
            </button>
          )}
        </div>
      </footer>

      {showShareDialog && publishedMeta && (
        <ShareDialog
          meta={publishedMeta}
          giftTitle={gift.title || 'Your Gift'}
          recipientName={gift.letter.recipientName}
          onClose={() => setShowShareDialog(false)}
          onOpenGift={onOpenGiftRoute}
          onDeleteGift={publishedMeta.editToken ? handleDeletePublished : undefined}
        />
      )}
    </div>
  );
};
