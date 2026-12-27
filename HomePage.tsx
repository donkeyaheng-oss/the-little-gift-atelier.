import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, Mail, Flower2, Images, Music, Share2 } from 'lucide-react';
import type { GiftData, OccasionId } from '../types/gift';
import { OCCASION_LIST, OCCASION_THEMES } from '../data/themes';
import { FEATURED_GIFTS } from '../data/sampleGifts';
import { AnimatedBackground } from './AnimatedBackground';
import { GiftBox3D } from './GiftBox3D';

interface HomePageProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onStartCreate: (occasion?: OccasionId) => void;
  onOpenFeatured: (gift: GiftData) => void;
  onRemixFeatured: (gift: GiftData) => void;
}

const HOW_IT_WORKS = [
  { num: '01.', title: 'Choose an occasion', desc: 'Pick from 13 handcrafted atmospheres — from snowy Christmas nights to blush Valentine mornings.', icon: Gift },
  { num: '02.', title: 'Design your bouquet', desc: 'Arrange 14 botanical flower varieties, foliage, wraps, ribbons, and greeting tags stem by stem.', icon: Flower2 },
  { num: '03.', title: 'Write your letter', desc: 'Compose on luxury stationery with handwriting fonts, drawn signatures, stickers, and wax seals.', icon: Mail },
  { num: '04.', title: 'Add photos & music', desc: 'Frame memories with vintage filters and polaroid layouts, paired with ambient melody or your song.', icon: Images },
  { num: '05.', title: 'Customize your gift box', desc: 'Wrap a 3D-inspired keepsake box with silk patterns, heirloom bows, charms, and custom reveal style.', icon: Music },
  { num: '06.', title: 'Share your surprise', desc: 'Publish instantly without signing up and send your unique link or QR code anywhere.', icon: Share2 },
];

export const HomePage: React.FC<HomePageProps> = ({
  reducedMotion,
  onToggleReducedMotion,
  onStartCreate,
  onOpenFeatured,
  onRemixFeatured,
}) => {
  const [previewOccasion, setPreviewOccasion] = useState<OccasionId>('just-because');
  const [heroBoxOpen, setHeroBoxOpen] = useState(false);

  const activeTheme = OCCASION_THEMES[previewOccasion];
  const isDark = activeTheme.isDark;

  const ink = isDark ? 'text-[#f8f1e6]' : 'text-[#2d1f23]';
  const muted = isDark ? 'text-[#f8f1e6]/72' : 'text-[#2d1f23]/72';
  const cardSurface = isDark
    ? 'bg-[#1a131c]/75 border-white/14 text-[#f8f1e6]'
    : 'bg-[#fdfaf6]/88 border-[#632638]/12 text-[#2d1f23]';

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-700 ${ink}`}>
      <AnimatedBackground theme={activeTheme} reducedMotion={reducedMotion} />

      {/* Strict 3-zone single-row Top Bar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-500 ${
        isDark ? 'bg-[#140e16]/72 border-white/10' : 'bg-[#faf6f1]/82 border-[#632638]/10'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0"
          >
            The Little Gift Atelier
          </a>

          <nav className={`hidden md:flex items-center gap-7 text-sm font-medium ${muted}`}>
            <a href="#occasions" className="hover:text-[#632638] transition-colors whitespace-nowrap shrink-0">
              Occasions
            </a>
            <a href="#how-it-works" className="hover:text-[#632638] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#featured" className="hover:text-[#632638] transition-colors whitespace-nowrap shrink-0">
              Creations
            </a>
            <button
              type="button"
              onClick={() => onStartCreate(previewOccasion)}
              className="hover:text-[#632638] transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onStartCreate(previewOccasion)}
            className="px-5 py-2.5 text-xs font-medium rounded-full bg-[#632638] text-[#faf6f1] hover:bg-[#4e1d2c] transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            Create Gift
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-20 md:pt-20 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <p className={`text-xs tracking-[0.22em] uppercase ${muted}`}>
              Digital Stationery & Gifting Studio
            </p>
            <h1
              className="font-display text-5xl sm:text-6xl md:text-7xl leading-[1.03] font-medium"
              style={{ textWrap: 'balance' }}
            >
              A Little Gift,{' '}
              <span className="font-script text-[1.18em] text-[#b04b63] inline-block font-normal">
                A Thousand
              </span>{' '}
              Feelings.
            </h1>
            <p className={`text-base md:text-lg leading-relaxed max-w-xl ${muted}`}>
              Arrange bespoke botanical bouquets stem by stem, seal handwritten letters in wax, frame cherished photographs, add gentle music, and wrap it all inside an animated gift box shared by a single link.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onStartCreate(previewOccasion)}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium shadow-[0_14px_30px_-10px_rgba(99,38,56,0.55)] hover:bg-[#4c1c2a] transition-all"
              >
                Create Your Little Surprise
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#occasions"
                className={`inline-flex items-center gap-2 px-7 py-4 rounded-full border text-sm font-medium transition-colors ${
                  isDark
                    ? 'border-white/25 text-[#f8f1e6] hover:bg-white/10'
                    : 'border-[#632638]/25 text-[#632638] bg-white/60 hover:bg-white'
                }`}
              >
                Explore the Atelier
              </a>
            </div>
            <p className={`text-xs ${muted}`}>
              No sign-up required · Free to create · Works on mobile, tablet, and desktop
            </p>
          </motion.div>

          {/* Hero visual composition featuring attached watercolor roses + interactive 3D gift box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            <div className="relative w-full max-w-[440px]">
              <div className="rounded-[2rem] overflow-hidden deckle-shadow border border-white/60 aspect-[4/5] relative">
                <img
                  src="/assets/aistudio/1798317450626_acba5918.jpg"
                  alt="Vintage pink roses, wax-sealed love letter, antique telephone and framed keepsake"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2c151d]/45 via-transparent to-transparent" />
              </div>

              {/* Interactive floating gift box overlapping the corner */}
              <div
                className={`absolute -bottom-8 -left-6 sm:-left-12 ${reducedMotion ? '' : 'animate-atelier-float'}`}
                onClick={() => setHeroBoxOpen((o) => !o)}
              >
                <GiftBox3D
                  config={{
                    design: 'classic-luxury',
                    boxColor: activeTheme.recommendedBox,
                    lidColor: activeTheme.recommendedBox,
                    pattern: 'foil-dots',
                    ribbonColor: activeTheme.recommendedRibbon,
                    ribbonStyle: 'double-bow',
                    openingStyle: 'petal-rise',
                    tagHeading: 'For You',
                    tagSubtext: 'Tap me',
                    introLine: '',
                    stickers: ['heart'],
                  }}
                  isOpen={heroBoxOpen}
                  size="sm"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Explore Occasions */}
      <section id="occasions" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-10">
          <p className={`text-xs tracking-[0.2em] uppercase mb-2 ${muted}`}>
            Thirteen Living Atmospheres
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-medium">
            Explore Occasions
          </h2>
          <p className={`mt-3 text-sm md:text-base ${muted}`}>
            Click any occasion below to preview its animated world immediately — snow, rose petals, floating daisies, twilight stars, and more.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OCCASION_LIST.map((occ) => {
            const active = previewOccasion === occ.id;
            return (
              <div
                key={occ.id}
                onMouseEnter={() => setPreviewOccasion(occ.id)}
                className={`group relative overflow-hidden rounded-2xl border p-6 flex flex-col justify-between min-h-[190px] transition-all duration-300 ${
                  active
                    ? 'border-[#c59b4e] shadow-[0_18px_40px_-18px_rgba(45,31,35,0.28)] -translate-y-0.5'
                    : 'border-[#632638]/12 hover:-translate-y-0.5'
                }`}
                style={{ background: occ.gradientCss, color: occ.textColor }}
              >
                {occ.heroImage && (
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-18 group-hover:opacity-28 transition-opacity duration-500"
                    style={{ backgroundImage: `url(${occ.heroImage})` }}
                  />
                )}
                <div className="relative z-10">
                  <h3 className="font-display text-2xl font-semibold">{occ.label}</h3>
                  <p className="text-xs opacity-82 mt-2 leading-relaxed">{occ.shortDesc}</p>
                </div>
                <div className="relative z-10 pt-5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOccasion(occ.id)}
                    className="text-xs underline underline-offset-4 opacity-80 hover:opacity-100"
                  >
                    Preview theme
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartCreate(occ.id)}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#632638] text-[#faf6f1] text-xs font-medium hover:bg-[#4b1a28] transition-colors"
                  >
                    Create
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className={`text-xs tracking-[0.2em] uppercase mb-2 ${muted}`}>
            From Blank Paper to Keepsake
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-medium">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className={`p-7 rounded-2xl border backdrop-blur-md transition-colors ${cardSurface}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-2xl text-[#c59b4e]">{item.num}</span>
                  <Icon className="w-5 h-5 opacity-60" />
                </div>
                <h3 className="font-display text-2xl font-medium">{item.title}</h3>
                <p className={`text-sm mt-2 leading-relaxed ${muted}`}>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Creations */}
      <section id="featured" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className={`text-xs tracking-[0.2em] uppercase mb-2 ${muted}`}>
            Wrapped in the Atelier
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-medium">
            Featured Creations
          </h2>
          <p className={`mt-3 text-sm md:text-base ${muted}`}>
            Step inside a finished gift exactly as a recipient experiences it, or remix any design into your own surprise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {FEATURED_GIFTS.map((item) => (
            <article
              key={item.id}
              className={`group rounded-2xl overflow-hidden border backdrop-blur-md transition-all duration-300 hover:shadow-[0_24px_54px_-22px_rgba(45,31,35,0.28)] ${cardSurface}`}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={item.previewImage}
                  alt={item.gift.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="text-xs opacity-90">{item.subtitle}</p>
                  <h3 className="font-display text-3xl font-medium mt-0.5">{item.gift.title}</h3>
                </div>
              </div>
              <div className="p-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenFeatured(item.gift)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#632638] text-[#faf6f1] text-xs font-medium hover:bg-[#4c1c2a] transition-colors"
                >
                  Open Gift Preview
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemixFeatured(item.gift)}
                  className={`text-xs underline underline-offset-4 ${muted} hover:opacity-100`}
                >
                  Customize this template
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sentimental Footer */}
      <footer className={`relative z-10 border-t mt-12 backdrop-blur-md ${
        isDark ? 'border-white/12 bg-[#120d14]/70' : 'border-[#632638]/12 bg-[#faf6f1]/82'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6 text-sm">
          <div className="text-center md:text-left">
            <p className="font-display text-2xl font-semibold">The Little Gift Atelier</p>
            <p className={`font-serif-body italic text-xs mt-1 ${muted}`}>
              Every little detail, made with love.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
            <a href="#occasions" className="hover:underline">Occasions</a>
            <a href="#how-it-works" className="hover:underline">How It Works</a>
            <a href="#featured" className="hover:underline">Creations</a>
            <button
              type="button"
              onClick={onToggleReducedMotion}
              className="hover:underline"
            >
              {reducedMotion ? 'Enable animations' : 'Reduce motion'}
            </button>
          </div>

          <p className={`text-xs ${muted}`}>
            Crafted for thoughtful gifting · No account required
          </p>
        </div>
      </footer>
    </div>
  );
};
