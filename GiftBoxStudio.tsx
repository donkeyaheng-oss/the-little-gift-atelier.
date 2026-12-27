import React, { useState } from 'react';
import { Gift } from 'lucide-react';
import type {
  GiftBoxConfig,
  GiftBoxDesign,
  GiftRibbonStyle,
  GiftWrapPattern,
  OpeningAnimationStyle,
  StickerMotif,
} from '../types/gift';
import { GiftBox3D } from './GiftBox3D';
import { STICKER_LIST, StickerGlyph } from './StickerGlyph';

interface GiftBoxStudioProps {
  giftBox: GiftBoxConfig;
  onChange: (next: GiftBoxConfig) => void;
}

const BOX_DESIGNS: Array<{ id: GiftBoxDesign; label: string; box: string; lid: string; ribbon: string }> = [
  { id: 'classic-luxury', label: 'Classic Luxury', box: '#6e283b', lid: '#823247', ribbon: '#dfbd7c' },
  { id: 'romantic-heart', label: 'Romantic Heart', box: '#b84c65', lid: '#cc5f78', ribbon: '#f6d8dc' },
  { id: 'vintage-parcel', label: 'Vintage Parcel', box: '#c19f7b', lid: '#ad8964', ribbon: '#7c2e38' },
  { id: 'christmas-present', label: 'Christmas Present', box: '#962934', lid: '#21473b', ribbon: '#e5c176' },
  { id: 'floral-box', label: 'Floral Gift Box', box: '#dfbec6', lid: '#ecd2d9', ribbon: '#8e5166' },
  { id: 'minimalist-box', label: 'Minimalist Box', box: '#ece6dc', lid: '#faf6ef', ribbon: '#2f2427' },
];

const PATTERNS: Array<{ id: GiftWrapPattern; label: string }> = [
  { id: 'solid-silk', label: 'Solid Silk' },
  { id: 'pinstripe', label: 'Pinstripe' },
  { id: 'foil-dots', label: 'Foil Dots' },
  { id: 'tartan-plaid', label: 'Tartan Plaid' },
  { id: 'botanical-toile', label: 'Botanical' },
  { id: 'starry-foil', label: 'Starry Foil' },
];

export const GiftBoxStudio: React.FC<GiftBoxStudioProps> = ({ giftBox, onChange }) => {
  const [testOpen, setTestOpen] = useState(false);

  const update = (patch: Partial<GiftBoxConfig>) => onChange({ ...giftBox, ...patch });

  const toggleSticker = (motif: StickerMotif) => {
    const exists = giftBox.stickers.includes(motif);
    update({
      stickers: exists
        ? giftBox.stickers.filter((m) => m !== motif)
        : [...giftBox.stickers.slice(-3), motif],
    });
  };

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] overflow-hidden text-[#2d1f23]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#632638]/10 bg-[#faf4ed]/80">
        <h3 className="font-display text-xl font-semibold">Gift Box Atelier</h3>
        <button
          type="button"
          onClick={() => setTestOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg bg-[#632638] text-white hover:bg-[#4d1c2b] transition-colors"
        >
          <Gift className="w-3.5 h-3.5" />
          {testOpen ? 'Close Lid' : 'Test Open Animation'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
        {/* 3D Preview Stage */}
        <div className="min-h-[430px] flex flex-col items-center justify-center p-8 bg-[radial-gradient(circle_at_50%_40%,#fffdf9_0%,#f2e5d8_100%)]">
          <GiftBox3D config={giftBox} isOpen={testOpen} onClick={() => setTestOpen((o) => !o)} size="lg" />
          <p className="text-xs text-[#632638]/70 mt-4">
            Click the gift box to preview how the ribbon and lid open.
          </p>
        </div>

        {/* Customizer controls */}
        <div className="border-t lg:border-t-0 lg:border-l border-[#632638]/10 bg-[#fdfaf6] p-4 space-y-4 overflow-y-auto max-h-[640px] text-xs">
          <div className="space-y-2">
            <p className="font-semibold text-[#632638]">Box Style</p>
            <div className="grid grid-cols-2 gap-2">
              {BOX_DESIGNS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    update({
                      design: d.id,
                      boxColor: d.box,
                      lidColor: d.lid,
                      ribbonColor: d.ribbon,
                    })
                  }
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    giftBox.design === d.id
                      ? 'border-[#632638] bg-[#f8efe8]'
                      : 'border-[#632638]/14 bg-white'
                  }`}
                >
                  <span className="flex gap-1 mb-1.5">
                    <span className="w-5 h-4 rounded-sm" style={{ backgroundColor: d.box }} />
                    <span className="w-5 h-4 rounded-sm" style={{ backgroundColor: d.lid }} />
                    <span className="w-3 h-4 rounded-sm" style={{ backgroundColor: d.ribbon }} />
                  </span>
                  <span className="text-[11px] font-medium">{d.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Colors</p>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1 text-center">
                <input
                  type="color"
                  value={giftBox.boxColor}
                  onChange={(e) => update({ boxColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer"
                />
                <span className="text-[10px] opacity-70">Base</span>
              </label>
              <label className="space-y-1 text-center">
                <input
                  type="color"
                  value={giftBox.lidColor}
                  onChange={(e) => update({ lidColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer"
                />
                <span className="text-[10px] opacity-70">Lid</span>
              </label>
              <label className="space-y-1 text-center">
                <input
                  type="color"
                  value={giftBox.ribbonColor}
                  onChange={(e) => update({ ribbonColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer"
                />
                <span className="text-[10px] opacity-70">Ribbon</span>
              </label>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Wrapping Pattern</p>
            <div className="grid grid-cols-3 gap-1.5">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => update({ pattern: p.id })}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] ${
                    giftBox.pattern === p.id
                      ? 'bg-[#632638] text-white border-[#632638]'
                      : 'bg-white border-[#632638]/14'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Ribbon & Reveal Style</p>
            <select
              value={giftBox.ribbonStyle}
              onChange={(e) => update({ ribbonStyle: e.target.value as GiftRibbonStyle })}
              className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
            >
              <option value="classic-cross">Classic Satin Cross</option>
              <option value="double-bow">Double Heirloom Bow</option>
              <option value="twine-wax">Twine & Wax Seal</option>
              <option value="sheer-organza">Sheer Organza Ribbon</option>
            </select>
            <select
              value={giftBox.openingStyle}
              onChange={(e) => update({ openingStyle: e.target.value as OpeningAnimationStyle })}
              className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
            >
              <option value="petal-rise">Rising Petals Reveal</option>
              <option value="confetti-burst">Celebration Confetti Burst</option>
              <option value="starlight-float">Floating Starlight Lid</option>
              <option value="classic-lift">Classic Lid Lift</option>
            </select>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Box Tag & Arrival Note</p>
            <input
              type="text"
              maxLength={28}
              value={giftBox.tagHeading}
              onChange={(e) => update({ tagHeading: e.target.value })}
              placeholder="For Claire"
              className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
            />
            <input
              type="text"
              maxLength={40}
              value={giftBox.tagSubtext}
              onChange={(e) => update({ tagSubtext: e.target.value })}
              placeholder="Open gently"
              className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
            />
            <input
              type="text"
              maxLength={90}
              value={giftBox.introLine}
              onChange={(e) => update({ introLine: e.target.value })}
              placeholder="Someone made a little surprise just for you."
              className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
            />
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Decorative Charms (up to 4)</p>
            <div className="grid grid-cols-4 gap-1.5">
              {STICKER_LIST.slice(0, 8).map((s) => {
                const selected = giftBox.stickers.includes(s.motif);
                return (
                  <button
                    key={s.motif}
                    type="button"
                    onClick={() => toggleSticker(s.motif)}
                    className={`flex items-center justify-center p-1.5 rounded-lg border transition-colors ${
                      selected ? 'border-[#632638] bg-[#f4e5e0]' : 'border-[#632638]/12 bg-white'
                    }`}
                    title={s.label}
                  >
                    <StickerGlyph motif={s.motif} color={s.defaultColor} size={22} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
