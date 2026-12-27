import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera } from 'lucide-react';
import type { PhotoFilterPreset, PhotoFrameStyle, PhotoGalleryConfig, PhotoItem } from '../types/gift';
import { StickerGlyph } from './StickerGlyph';

interface PhotoGalleryViewProps {
  gallery: PhotoGalleryConfig;
  isDark?: boolean;
}

export function computePhotoFilterCss(photo: PhotoItem): string {
  let base = `brightness(${photo.brightness}%) contrast(${photo.contrast}%) saturate(${photo.saturation}%)`;
  const presets: Record<PhotoFilterPreset, string> = {
    original: '',
    'warm-film': ' sepia(22%) hue-rotate(-6deg)',
    'soft-rose': ' sepia(14%) hue-rotate(-14deg) brightness(104%)',
    'bw-classic': ' grayscale(100%) contrast(112%)',
    'golden-hour': ' sepia(28%) saturate(128%) brightness(104%)',
    'vintage-fade': ' sepia(26%) contrast(90%) brightness(106%)',
  };
  return base + (presets[photo.filterPreset] || '');
}

export function getFrameClasses(frame: PhotoFrameStyle): string {
  switch (frame) {
    case 'polaroid':
      return 'bg-[#fcfaf5] p-3 pb-10 shadow-[0_14px_34px_-12px_rgba(35,20,25,0.28)] border border-[#e5d8c8]';
    case 'vintage-film':
      return 'bg-[#1c191a] p-3 pb-8 text-[#f4ede3] shadow-xl border border-[#3f383a]';
    case 'floral':
      return 'bg-[#fdf7f8] p-3.5 pb-9 border-2 border-[#dbb3bc] rounded-xl shadow-lg';
    case 'romantic':
      return 'bg-[#5c2032] p-3 pb-9 text-[#f8e7e9] border border-[#d8b174]/55 rounded-lg shadow-xl';
    case 'christmas':
      return 'bg-[#1b3a31] p-3 pb-9 text-[#f7ebd2] border-2 border-[#c9a15a] rounded-lg shadow-xl';
    case 'scrapbook':
      return 'bg-[#f4ead8] p-3.5 pb-9 border border-dashed border-[#a68663] shadow-md';
    case 'film-camera':
      return 'bg-[#141416] px-2.5 py-5 pb-8 text-[#f0ede8] rounded-sm shadow-xl';
    default:
      return 'bg-white p-2 pb-7 border border-[#2d1f23]/12 shadow-md rounded-sm';
  }
}

export const PhotoGalleryView: React.FC<PhotoGalleryViewProps> = ({ gallery, isDark = false }) => {
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoItem | null>(null);

  if (gallery.photos.length === 0) {
    return (
      <div
        className={`max-w-lg mx-auto text-center p-10 rounded-2xl border ${
          isDark ? 'border-white/15 bg-white/5 text-white/80' : 'border-[#632638]/12 bg-white/75 text-[#2d1f23]/70'
        }`}
      >
        <Camera className="w-8 h-8 mx-auto mb-3 opacity-50" />
        <p className="font-display text-2xl">No photographs added yet</p>
        <p className="text-xs mt-1">Uploaded moments will be framed right here for your recipient.</p>
      </div>
    );
  }

  const renderCard = (photo: PhotoItem, index: number) => {
    const frameClass = getFrameClasses(photo.frame);
    const tilt =
      gallery.layout === 'polaroid-collage' || gallery.layout === 'floating-photos' || gallery.layout === 'scrapbook-album'
        ? photo.tilt || (index % 2 === 0 ? -2.4 : 2.2)
        : 0;

    return (
      <motion.figure
        key={photo.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35) }}
        whileHover={{ scale: 1.03, rotate: 0, zIndex: 20 }}
        onClick={() => setLightboxPhoto(photo)}
        className={`relative cursor-pointer transition-shadow ${frameClass} ${
          gallery.layout === 'film-strip' ? 'w-64 shrink-0' : 'w-full'
        }`}
        style={{ transform: `rotate(${tilt}deg)` }}
      >
        {/* Washi tape accent for scrapbook */}
        {photo.frame === 'scrapbook' && (
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#e6c9c2]/85 rotate-[-2deg] shadow-sm pointer-events-none" />
        )}

        {/* Sprocket dots for film camera */}
        {(photo.frame === 'vintage-film' || photo.frame === 'film-camera') && (
          <div className="flex justify-between mb-1.5 px-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className="w-2.5 h-1.5 rounded-[2px] bg-[#faf6f1]/25" />
            ))}
          </div>
        )}

        <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/10 rounded-[2px]">
          <img
            src={photo.url}
            alt={photo.caption || 'Shared memory'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover select-none"
            style={{
              filter: computePhotoFilterCss(photo),
              transform: `scale(${photo.zoom}) translate(${photo.panX}%, ${photo.panY}%) rotate(${photo.rotation}deg)`,
            }}
          />
          {photo.stickers.map((s) => (
            <div
              key={s.id}
              className="absolute pointer-events-none"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                transform: `translate(-50%, -50%) scale(${s.scale}) rotate(${s.rotation}deg)`,
              }}
            >
              <StickerGlyph motif={s.motif} color={s.color} size={28} />
            </div>
          ))}
        </div>

        {(photo.caption || photo.date || photo.note) && (
          <figcaption className="mt-3 text-center px-1">
            {photo.caption && (
              <p className="font-dancing text-xl leading-tight">{photo.caption}</p>
            )}
            {photo.date && (
              <p className="text-[10px] tracking-[0.14em] uppercase opacity-60 mt-1">
                {photo.date}
              </p>
            )}
            {photo.note && (
              <p className="font-caveat text-base opacity-80 mt-1 leading-snug">{photo.note}</p>
            )}
          </figcaption>
        )}
      </motion.figure>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {gallery.heading && (
        <h3
          className={`font-display text-3xl md:text-4xl text-center mb-8 ${
            isDark ? 'text-[#f8f1e4]' : 'text-[#2d1f23]'
          }`}
        >
          {gallery.heading}
        </h3>
      )}

      {gallery.layout === 'film-strip' && (
        <div className="flex gap-6 overflow-x-auto pb-6 px-2 snap-x">
          {gallery.photos.map((p, i) => renderCard(p, i))}
        </div>
      )}

      {gallery.layout === 'memory-timeline' && (
        <div className="relative max-w-3xl mx-auto space-y-10 before:content-[''] before:absolute before:top-0 before:bottom-0 before:left-1/2 before:-translate-x-1/2 before:w-px before:bg-[#c59b4e]/35">
          {gallery.photos.map((p, i) => (
            <div
              key={p.id}
              className={`relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center ${
                i % 2 === 1 ? 'md:direction-rtl' : ''
              }`}
            >
              <div className={i % 2 === 1 ? 'md:order-2' : ''}>{renderCard(p, i)}</div>
              <div className={`px-4 text-center md:text-left ${i % 2 === 1 ? 'md:order-1 md:text-right' : ''}`}>
                <span className="text-xs tracking-[0.16em] uppercase text-[#c59b4e]">
                  {p.date || `Memory ${i + 1}`}
                </span>
                <p className={`font-display text-2xl mt-1 ${isDark ? 'text-[#f8f1e4]' : 'text-[#2d1f23]'}`}>
                  {p.caption || 'A cherished moment'}
                </p>
                {p.note && (
                  <p className={`text-sm mt-2 leading-relaxed ${isDark ? 'text-white/75' : 'text-[#2d1f23]/75'}`}>
                    {p.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {gallery.layout !== 'film-strip' && gallery.layout !== 'memory-timeline' && (
        <div
          className={`grid gap-7 items-start ${
            gallery.layout === 'floating-photos'
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 pt-4'
              : gallery.layout === 'scrapbook-album'
              ? 'grid-cols-1 sm:grid-cols-2 gap-9'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {gallery.photos.map((p, i) => renderCard(p, i))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25"
              aria-label="Close photo"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`max-w-2xl w-full rounded-lg overflow-hidden ${getFrameClasses(lightboxPhoto.frame)}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-black/15">
                <img
                  src={lightboxPhoto.url}
                  alt={lightboxPhoto.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  style={{
                    filter: computePhotoFilterCss(lightboxPhoto),
                    transform: `scale(${lightboxPhoto.zoom}) translate(${lightboxPhoto.panX}%, ${lightboxPhoto.panY}%) rotate(${lightboxPhoto.rotation}deg)`,
                  }}
                />
              </div>
              <div className="mt-4 text-center">
                {lightboxPhoto.caption && (
                  <p className="font-dancing text-3xl">{lightboxPhoto.caption}</p>
                )}
                {lightboxPhoto.date && (
                  <p className="text-xs tracking-[0.14em] uppercase opacity-65 mt-1">{lightboxPhoto.date}</p>
                )}
                {lightboxPhoto.note && (
                  <p className="font-caveat text-xl opacity-85 mt-2">{lightboxPhoto.note}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
