import React, { useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  ImagePlus,
} from 'lucide-react';
import { nanoid } from 'nanoid';
import type {
  PhotoFilterPreset,
  PhotoFrameStyle,
  PhotoGalleryConfig,
  PhotoItem,
  PhotoLayoutStyle,
  StickerMotif,
} from '../types/gift';
import { compressImageFile } from '../services/giftStorage';
import { computePhotoFilterCss, getFrameClasses } from './PhotoGalleryView';
import { STICKER_LIST, StickerGlyph } from './StickerGlyph';

interface PhotoStudioProps {
  gallery: PhotoGalleryConfig;
  onChange: (next: PhotoGalleryConfig) => void;
}

const FRAME_OPTIONS: Array<{ id: PhotoFrameStyle; label: string }> = [
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'vintage-film', label: 'Vintage Film' },
  { id: 'floral', label: 'Floral' },
  { id: 'romantic', label: 'Romantic' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'film-camera', label: 'Film Camera' },
];

const LAYOUT_OPTIONS: Array<{ id: PhotoLayoutStyle; label: string }> = [
  { id: 'polaroid-collage', label: 'Polaroid Collage' },
  { id: 'scrapbook-album', label: 'Scrapbook Album' },
  { id: 'film-strip', label: 'Film Strip' },
  { id: 'gallery-grid', label: 'Photo Gallery' },
  { id: 'floating-photos', label: 'Floating Photos' },
  { id: 'memory-timeline', label: 'Memory Timeline' },
];

const FILTER_OPTIONS: Array<{ id: PhotoFilterPreset; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'warm-film', label: 'Warm Film' },
  { id: 'soft-rose', label: 'Soft Rose' },
  { id: 'bw-classic', label: 'Classic B&W' },
  { id: 'golden-hour', label: 'Golden Hour' },
  { id: 'vintage-fade', label: 'Vintage Fade' },
];

export const PhotoStudio: React.FC<PhotoStudioProps> = ({ gallery, onChange }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(gallery.photos[0]?.id || null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activePhoto = gallery.photos.find((p) => p.id === selectedId) || gallery.photos[0] || null;

  const updatePhoto = (id: string, patch: Partial<PhotoItem>) => {
    onChange({
      ...gallery,
      photos: gallery.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const added: PhotoItem[] = [];
      for (const file of files.slice(0, 12)) {
        if (!file.type.startsWith('image/')) {
          setErrorMsg('Please select valid image files (JPG, PNG, WebP).');
          continue;
        }
        if (file.size > 10 * 1024 * 1024) {
          setErrorMsg('Images must be under 10 MB each.');
          continue;
        }
        const compressed = await compressImageFile(file, 1400, 0.84);
        added.push({
          id: nanoid(8),
          url: compressed,
          caption: '',
          date: '',
          note: '',
          frame: 'polaroid',
          filterPreset: 'original',
          brightness: 100,
          contrast: 100,
          saturation: 100,
          zoom: 1,
          panX: 0,
          panY: 0,
          rotation: 0,
          tilt: (gallery.photos.length + added.length) % 2 === 0 ? -2.2 : 2.1,
          stickers: [],
        });
      }
      if (added.length) {
        onChange({ ...gallery, photos: [...gallery.photos, ...added] });
        setSelectedId(added[0].id);
      }
    } catch {
      setErrorMsg('Could not process one of the selected photos.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const movePhoto = (id: string, dir: -1 | 1) => {
    const idx = gallery.photos.findIndex((p) => p.id === id);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= gallery.photos.length) return;
    const arr = [...gallery.photos];
    const tmp = arr[idx];
    arr[idx] = arr[nextIdx];
    arr[nextIdx] = tmp;
    onChange({ ...gallery, photos: arr });
  };

  const removePhoto = (id: string) => {
    const next = gallery.photos.filter((p) => p.id !== id);
    onChange({ ...gallery, photos: next });
    setConfirmDeleteId(null);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const addSticker = (motif: StickerMotif, color: string) => {
    if (!activePhoto) return;
    const i = activePhoto.stickers.length;
    updatePhoto(activePhoto.id, {
      stickers: [
        ...activePhoto.stickers,
        {
          id: nanoid(6),
          motif,
          color,
          x: 16 + ((i * 22) % 70),
          y: 16 + ((i * 18) % 68),
          scale: 1,
          rotation: ((i % 5) - 2) * 8,
        },
      ],
    });
  };

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] overflow-hidden text-[#2d1f23]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-[#632638]/10 bg-[#faf4ed]/80">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-xl font-semibold">Photo Album Studio</h3>
          <span className="text-xs text-[#632638]/65 tabular-nums">
            {gallery.photos.length} photos
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            maxLength={50}
            value={gallery.heading}
            onChange={(e) => onChange({ ...gallery, heading: e.target.value })}
            placeholder="Album heading"
            className="px-3 py-1.5 text-xs rounded-lg border border-[#632638]/20 bg-white outline-none focus:border-[#632638]"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#632638] text-white rounded-lg hover:bg-[#4e1d2c] transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Processing...' : 'Upload Photos'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="px-5 py-2 text-xs bg-rose-50 text-rose-800 border-b border-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Gallery layout selector */}
      <div className="px-4 md:px-6 py-3 border-b border-[#632638]/10 flex items-center gap-2 overflow-x-auto bg-white/60">
        <span className="text-xs text-[#632638]/75 whitespace-nowrap mr-1">Layout:</span>
        {LAYOUT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange({ ...gallery, layout: opt.id })}
            className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap transition-colors ${
              gallery.layout === opt.id
                ? 'bg-[#632638] text-white font-medium'
                : 'bg-[#f4ece3] text-[#2d1f23]/80 hover:bg-[#e8dccd]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {gallery.photos.length === 0 ? (
        <div className="p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#f5ebe0] flex items-center justify-center text-[#632638]">
            <ImagePlus className="w-7 h-7" />
          </div>
          <div>
            <p className="font-display text-3xl text-[#2d1f23]">Frame your favorite memories</p>
            <p className="text-sm text-[#2d1f23]/65 mt-1 max-w-md mx-auto">
              Upload one or more photos to crop, apply vintage filters, add frames, handwritten notes, and stickers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#632638] text-white text-sm font-medium hover:bg-[#4e1d2c] transition-colors"
          >
            <Upload className="w-4 h-4" />
            Choose Photos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          {/* Preview & Filmstrip */}
          <div className="p-5 md:p-8 flex flex-col gap-6 bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f5ece2_100%)]">
            {activePhoto && (
              <div className="flex flex-col items-center justify-center flex-1">
                <div
                  className={`relative max-w-md w-full transition-all ${getFrameClasses(activePhoto.frame)}`}
                  style={{ transform: `rotate(${activePhoto.tilt}deg)` }}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/10 rounded-[2px]">
                    <img
                      src={activePhoto.url}
                      alt={activePhoto.caption || 'Selected memory'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{
                        filter: computePhotoFilterCss(activePhoto),
                        transform: `scale(${activePhoto.zoom}) translate(${activePhoto.panX}%, ${activePhoto.panY}%) rotate(${activePhoto.rotation}deg)`,
                      }}
                    />
                    {activePhoto.stickers.map((s) => (
                      <div
                        key={s.id}
                        className="absolute pointer-events-none"
                        style={{
                          left: `${s.x}%`,
                          top: `${s.y}%`,
                          transform: `translate(-50%, -50%) scale(${s.scale}) rotate(${s.rotation}deg)`,
                        }}
                      >
                        <StickerGlyph motif={s.motif} color={s.color} size={30} />
                      </div>
                    ))}
                  </div>
                  {(activePhoto.caption || activePhoto.date || activePhoto.note) && (
                    <div className="mt-3 text-center">
                      {activePhoto.caption && <p className="font-dancing text-2xl">{activePhoto.caption}</p>}
                      {activePhoto.date && (
                        <p className="text-[10px] tracking-[0.14em] uppercase opacity-65 mt-0.5">{activePhoto.date}</p>
                      )}
                      {activePhoto.note && <p className="font-caveat text-lg opacity-85 mt-1">{activePhoto.note}</p>}
                    </div>
                  )}
                </div>

                {/* Reorder / Delete actions */}
                <div className="flex items-center gap-2 mt-6">
                  <button
                    type="button"
                    onClick={() => movePhoto(activePhoto.id, -1)}
                    className="p-2 rounded-lg bg-white border border-[#632638]/15 hover:bg-[#faf2ea]"
                    title="Move earlier"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePhoto(activePhoto.id, { rotation: (activePhoto.rotation + 90) % 360 })}
                    className="p-2 rounded-lg bg-white border border-[#632638]/15 hover:bg-[#faf2ea]"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePhoto(activePhoto.id, 1)}
                    className="p-2 rounded-lg bg-white border border-[#632638]/15 hover:bg-[#faf2ea]"
                    title="Move later"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {confirmDeleteId === activePhoto.id ? (
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        type="button"
                        onClick={() => removePhoto(activePhoto.id)}
                        className="px-3 py-1.5 text-xs bg-rose-700 text-white rounded-lg"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-xs text-[#2d1f23]/70"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activePhoto.id)}
                      className="p-2 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 ml-2"
                      title="Delete photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Thumbnail strip */}
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`relative w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    activePhoto?.id === p.id ? 'border-[#632638] scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={p.url} alt={p.caption || `Photo ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Per-photo Inspector */}
          {activePhoto && (
            <div className="border-t lg:border-t-0 lg:border-l border-[#632638]/10 bg-[#fdfaf6] p-4 space-y-4 overflow-y-auto max-h-[680px] text-xs">
              <div className="space-y-2">
                <p className="font-semibold text-[#632638]">Caption & Notes</p>
                <input
                  type="text"
                  maxLength={60}
                  value={activePhoto.caption}
                  onChange={(e) => updatePhoto(activePhoto.id, { caption: e.target.value })}
                  placeholder="Caption (e.g. Our coffee morning)"
                  className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
                />
                <input
                  type="text"
                  maxLength={32}
                  value={activePhoto.date}
                  onChange={(e) => updatePhoto(activePhoto.id, { date: e.target.value })}
                  placeholder="Date (e.g. October 2026)"
                  className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  maxLength={140}
                  value={activePhoto.note}
                  onChange={(e) => updatePhoto(activePhoto.id, { note: e.target.value })}
                  placeholder="Handwritten memory note..."
                  className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none resize-none"
                />
              </div>

              <div className="space-y-2 pt-3 border-t border-[#632638]/10">
                <p className="font-semibold text-[#632638]">Frame Style</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {FRAME_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updatePhoto(activePhoto.id, { frame: f.id })}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors ${
                        activePhoto.frame === f.id
                          ? 'bg-[#632638] text-white border-[#632638]'
                          : 'bg-white border-[#632638]/14 hover:border-[#632638]/40'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#632638]/10">
                <p className="font-semibold text-[#632638]">Filter Preset</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {FILTER_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updatePhoto(activePhoto.id, { filterPreset: f.id })}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] ${
                        activePhoto.filterPreset === f.id
                          ? 'bg-[#632638] text-white border-[#632638]'
                          : 'bg-white border-[#632638]/14'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2 pt-2">
                  {[
                    ['Brightness', 'brightness', 60, 140],
                    ['Contrast', 'contrast', 60, 140],
                    ['Saturation', 'saturation', 0, 180],
                  ].map(([label, key, min, max]) => (
                    <label key={key as string} className="block space-y-1">
                      <span className="flex justify-between text-[#2d1f23]/70">
                        <span>{label}</span>
                        <span className="tabular-nums">{activePhoto[key as 'brightness']}%</span>
                      </span>
                      <input
                        type="range"
                        min={min as number}
                        max={max as number}
                        value={activePhoto[key as 'brightness']}
                        onChange={(e) =>
                          updatePhoto(activePhoto.id, { [key as string]: Number(e.target.value) })
                        }
                        className="w-full atelier-slider"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#632638]/10">
                <p className="font-semibold text-[#632638]">Crop, Zoom & Tilt</p>
                <label className="block space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Zoom</span>
                    <span className="tabular-nums">{activePhoto.zoom.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.05}
                    value={activePhoto.zoom}
                    onChange={(e) => updatePhoto(activePhoto.id, { zoom: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-[#2d1f23]/70">Pan X</span>
                    <input
                      type="range"
                      min={-30}
                      max={30}
                      value={activePhoto.panX}
                      onChange={(e) => updatePhoto(activePhoto.id, { panX: Number(e.target.value) })}
                      className="w-full atelier-slider"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[#2d1f23]/70">Pan Y</span>
                    <input
                      type="range"
                      min={-30}
                      max={30}
                      value={activePhoto.panY}
                      onChange={(e) => updatePhoto(activePhoto.id, { panY: Number(e.target.value) })}
                      className="w-full atelier-slider"
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Frame Tilt</span>
                    <span className="tabular-nums">{activePhoto.tilt}°</span>
                  </span>
                  <input
                    type="range"
                    min={-10}
                    max={10}
                    step={0.5}
                    value={activePhoto.tilt}
                    onChange={(e) => updatePhoto(activePhoto.id, { tilt: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#632638]/10">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#632638]">Photo Stickers</p>
                  {activePhoto.stickers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updatePhoto(activePhoto.id, { stickers: [] })}
                      className="text-[11px] text-rose-700"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {STICKER_LIST.slice(0, 8).map((s) => (
                    <button
                      key={s.motif}
                      type="button"
                      onClick={() => addSticker(s.motif, s.defaultColor)}
                      className="flex items-center justify-center p-1.5 rounded-lg border border-[#632638]/12 bg-white hover:border-[#632638]/40"
                      title={`Add ${s.label}`}
                    >
                      <StickerGlyph motif={s.motif} color={s.defaultColor} size={22} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
