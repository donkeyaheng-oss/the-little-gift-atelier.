import React from 'react';
import type { AtmosphereBackdrop, CustomThemeSettings, ParticleMotif } from '../types/gift';
import { BACKDROP_GRADIENTS } from '../data/themes';

interface AtmosphereStudioProps {
  theme: CustomThemeSettings;
  onChange: (next: CustomThemeSettings) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

const PARTICLE_CHOICES: Array<{ id: ParticleMotif; label: string }> = [
  { id: 'petals', label: 'Flower Petals' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'snow', label: 'Snowflakes' },
  { id: 'butterflies', label: 'Butterflies' },
  { id: 'stars', label: 'Twinkling Stars' },
  { id: 'daisies', label: 'Daisies' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'balloons', label: 'Balloons' },
  { id: 'leaves', label: 'Leaves' },
  { id: 'envelopes', label: 'Floating Envelopes' },
];

export const AtmosphereStudio: React.FC<AtmosphereStudioProps> = ({
  theme,
  onChange,
  reducedMotion,
  onToggleReducedMotion,
}) => {
  const update = (patch: Partial<CustomThemeSettings>) => onChange({ ...theme, ...patch });

  const toggleParticle = (motif: ParticleMotif) => {
    const exists = theme.particles.includes(motif);
    if (exists && theme.particles.length === 1) return;
    update({
      particles: exists
        ? theme.particles.filter((p) => p !== motif)
        : [...theme.particles, motif],
    });
  };

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl p-6 md:p-8 shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] text-[#2d1f23] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold">Customize the Atmosphere</h3>
          <p className="text-xs text-[#2d1f23]/65 mt-0.5">
            Changes appear live behind the studio, preview, and recipient opening experience.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#632638] cursor-pointer">
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={onToggleReducedMotion}
            className="accent-[#632638]"
          />
          Reduce background motion
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="space-y-3">
          <p className="font-semibold text-[#632638]">Backdrop Sky & Wash</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(BACKDROP_GRADIENTS) as AtmosphereBackdrop[]).map((key) => {
              const bg = BACKDROP_GRADIENTS[key];
              const active = theme.backdrop === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => update({ backdrop: key, isDark: bg.isDark })}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    active ? 'border-[#632638] ring-1 ring-[#632638]' : 'border-[#632638]/15 bg-white'
                  }`}
                >
                  <span
                    className="block w-full h-10 rounded-lg mb-1.5"
                    style={{ background: bg.css }}
                  />
                  <span className="text-[11px]">{bg.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <label className="space-y-1">
              <span className="text-[#2d1f23]/70">Primary</span>
              <input
                type="color"
                value={theme.primaryColor}
                onChange={(e) => update({ primaryColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#2d1f23]/70">Secondary</span>
              <input
                type="color"
                value={theme.secondaryColor}
                onChange={(e) => update({ secondaryColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#2d1f23]/70">Accent</span>
              <input
                type="color"
                value={theme.accentColor}
                onChange={(e) => update({ accentColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="font-semibold text-[#632638]">Floating Animations</p>
            <div className="flex flex-wrap gap-2">
              {PARTICLE_CHOICES.map((p) => {
                const active = theme.particles.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleParticle(p.id)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#632638] text-white border-[#632638]'
                        : 'bg-white border-[#632638]/15 hover:border-[#632638]/40'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[#2d1f23]/70">Particle Density</span>
              <select
                value={theme.particleDensity}
                onChange={(e) => update({ particleDensity: e.target.value as CustomThemeSettings['particleDensity'] })}
                className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
              >
                <option value="soft">Soft Drift</option>
                <option value="lush">Lush & Dreamy</option>
                <option value="abundant">Abundant Wonder</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#2d1f23]/70">Ambient Lighting</span>
              <select
                value={theme.glowEffect}
                onChange={(e) => update({ glowEffect: e.target.value as CustomThemeSettings['glowEffect'] })}
                className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white outline-none"
              >
                <option value="sunlight">Golden Sunlight</option>
                <option value="candle">Warm Candlelight</option>
                <option value="moonlight">Soft Moonlight</option>
                <option value="none">None</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={theme.showClouds}
                onChange={(e) => update({ showClouds: e.target.checked })}
                className="accent-[#632638]"
              />
              Dreamy clouds
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={theme.showLights}
                onChange={(e) => update({ showLights: e.target.checked })}
                className="accent-[#632638]"
              />
              String fairy lights
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
