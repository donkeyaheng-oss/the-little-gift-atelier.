import React from 'react';
import { motion } from 'framer-motion';
import type { GiftBoxConfig, GiftWrapPattern } from '../types/gift';
import { StickerGlyph } from './StickerGlyph';

interface GiftBox3DProps {
  config: GiftBoxConfig;
  isOpen?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

function getPatternStyle(pattern: GiftWrapPattern, color: string): React.CSSProperties {
  switch (pattern) {
    case 'pinstripe':
      return {
        backgroundColor: color,
        backgroundImage: 'repeating-linear-gradient(90deg, transparent 0, transparent 14px, rgba(255,255,255,0.16) 14px, rgba(255,255,255,0.16) 16px)',
      };
    case 'foil-dots':
      return {
        backgroundColor: color,
        backgroundImage: 'radial-gradient(rgba(244,218,162,0.5) 2px, transparent 2px)',
        backgroundSize: '20px 20px',
      };
    case 'tartan-plaid':
      return {
        backgroundColor: color,
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(20,58,44,0.34) 0 10px, transparent 10px 30px), repeating-linear-gradient(90deg, rgba(20,58,44,0.34) 0 10px, transparent 10px 30px), repeating-linear-gradient(90deg, rgba(232,198,118,0.45) 0 2px, transparent 2px 30px)',
      };
    case 'botanical-toile':
      return {
        backgroundColor: color,
        backgroundImage:
          'radial-gradient(circle at 25% 30%, rgba(255,255,255,0.22) 0 8px, transparent 9px), radial-gradient(circle at 75% 70%, rgba(255,255,255,0.18) 0 7px, transparent 8px)',
        backgroundSize: '36px 36px',
      };
    case 'starry-foil':
      return {
        backgroundColor: color,
        backgroundImage:
          'radial-gradient(rgba(248,225,165,0.65) 1.5px, transparent 1.5px), radial-gradient(rgba(255,255,255,0.42) 1px, transparent 1px)',
        backgroundSize: '26px 26px',
        backgroundPosition: '0 0, 13px 13px',
      };
    default:
      return {
        backgroundColor: color,
        backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.12) 100%)',
      };
  }
}

export const GiftBox3D: React.FC<GiftBox3DProps> = ({
  config,
  isOpen = false,
  onClick,
  size = 'lg',
}) => {
  const dims =
    size === 'sm'
      ? { w: 140, h: 112, lidH: 34 }
      : size === 'md'
      ? { w: 200, h: 158, lidH: 44 }
      : { w: 260, h: 202, lidH: 56 };

  const boxStyle = getPatternStyle(config.pattern, config.boxColor);
  const lidStyle = getPatternStyle(config.pattern, config.lidColor);

  const isHeart = config.design === 'romantic-heart';
  const rounded = config.design === 'floral-box' ? 'rounded-2xl' : config.design === 'minimalist-box' ? 'rounded-md' : 'rounded-lg';

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => onClick && (e.key === 'Enter' || e.key === ' ') && onClick()}
      className={`relative flex flex-col items-center justify-end select-none ${onClick ? 'cursor-pointer group' : ''}`}
      style={{ width: dims.w + 36, height: dims.h + dims.lidH + 64, perspective: '1000px' }}
      aria-label="Interactive gift box"
    >
      {/* Floor contact shadow */}
      <div
        className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full blur-xl opacity-35"
        style={{ width: dims.w * 1.05, height: 24, backgroundColor: '#1f0d14' }}
      />

      {/* Golden radiant glow rising when open */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 rounded-full pointer-events-none blur-2xl"
        style={{
          width: dims.w * 1.35,
          height: dims.w * 0.9,
          bottom: dims.h * 0.45,
          background: 'radial-gradient(circle, rgba(255,232,175,0.85) 0%, rgba(255,196,204,0.35) 50%, rgba(255,232,175,0) 75%)',
        }}
        animate={isOpen ? { opacity: 1, scale: 1.35 } : { opacity: 0.15, scale: 0.8 }}
        transition={{ duration: 0.7 }}
      />

      {/* Box Body */}
      <div
        className={`relative shadow-[0_24px_48px_-14px_rgba(32,14,22,0.45)] overflow-hidden transition-transform duration-300 ${rounded} ${
          onClick && !isOpen ? 'group-hover:scale-[1.03]' : ''
        }`}
        style={{ width: dims.w, height: dims.h, ...boxStyle }}
      >
        {/* Subtle inner depth highlight */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/22 pointer-events-none" />

        {/* Vertical Ribbon */}
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 shadow-md"
          style={{
            width: config.ribbonStyle === 'twine-wax' ? 6 : dims.w * 0.14,
            backgroundColor: config.ribbonColor,
            opacity: config.ribbonStyle === 'sheer-organza' ? 0.72 : 1,
          }}
        />
        {/* Horizontal Ribbon */}
        {(config.ribbonStyle === 'classic-cross' || config.ribbonStyle === 'double-bow' || config.ribbonStyle === 'twine-wax') && (
          <div
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 shadow-sm"
            style={{
              height: config.ribbonStyle === 'twine-wax' ? 5 : dims.h * 0.14,
              backgroundColor: config.ribbonColor,
              opacity: 0.92,
            }}
          />
        )}

        {/* Twine wax seal badge */}
        {config.ribbonStyle === 'twine-wax' && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <StickerGlyph motif="wax-dot" color="#8c2638" size={size === 'sm' ? 28 : 42} />
          </div>
        )}

        {/* Vintage parcel airmail stamps */}
        {config.design === 'vintage-parcel' && (
          <div className="absolute top-4 right-4 px-2 py-1 border border-dashed border-[#faf3e6]/70 text-[9px] tracking-[0.18em] text-[#faf3e6]/90 uppercase rotate-6">
            SPECIAL
          </div>
        )}

        {/* Decorative heart emblem */}
        {isHeart && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 opacity-90">
            <StickerGlyph motif="heart" color={config.ribbonColor} size={size === 'sm' ? 28 : 44} />
          </div>
        )}

        {/* Stickers */}
        {config.stickers.slice(0, 4).map((m, i) => {
          const coords = [
            ['18%', '24%'],
            ['82%', '26%'],
            ['20%', '76%'],
            ['80%', '74%'],
          ][i];
          return (
            <div
              key={`${m}-${i}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-95"
              style={{ left: coords[0], top: coords[1] }}
            >
              <StickerGlyph motif={m} color={config.ribbonColor} size={size === 'sm' ? 18 : 26} />
            </div>
          );
        })}

        {/* Gift Tag */}
        {config.tagHeading && size !== 'sm' && (
          <div
            className="absolute bottom-3 left-3 bg-[#fcf8f0] text-[#3a262c] px-3 py-1.5 rounded-sm shadow-md border border-[#b59469]/35 -rotate-3 max-w-[140px]"
          >
            <p className="font-script text-lg leading-none truncate">{config.tagHeading}</p>
            {config.tagSubtext && (
              <p className="text-[9px] opacity-65 truncate mt-0.5">{config.tagSubtext}</p>
            )}
          </div>
        )}
      </div>

      {/* Animated Lid + Bow */}
      <motion.div
        className={`absolute left-1/2 -translate-x-1/2 shadow-[0_14px_26px_-8px_rgba(32,14,22,0.42)] origin-bottom-left ${rounded}`}
        style={{
          width: dims.w + 18,
          height: dims.lidH,
          bottom: dims.h + 10,
          ...lidStyle,
        }}
        animate={
          isOpen
            ? config.openingStyle === 'starlight-float'
              ? { y: -dims.h * 0.9, rotate: -14, opacity: 0.15 }
              : { y: -dims.h * 0.65, x: -dims.w * 0.28, rotate: -38, opacity: 0.92 }
            : { y: 0, x: 0, rotate: 0, opacity: 1 }
        }
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Lid Ribbon Band */}
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2"
          style={{
            width: config.ribbonStyle === 'twine-wax' ? 6 : dims.w * 0.14,
            backgroundColor: config.ribbonColor,
          }}
        />

        {/* Sculptural Bow on top of the lid */}
        <motion.svg
          viewBox="0 0 180 78"
          className="absolute left-1/2 -translate-x-1/2 overflow-visible pointer-events-none"
          style={{
            width: dims.w * 0.72,
            height: dims.lidH * 1.35,
            top: -dims.lidH * 0.92,
          }}
          animate={isOpen ? { scale: 0.72, y: -12, opacity: 0.35 } : { scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <path
            d="M90 54 C52 10 10 20 26 50 C40 72 72 60 90 56 Z"
            fill={config.ribbonColor}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="1.5"
          />
          <path
            d="M90 54 C128 10 170 20 154 50 C140 72 108 60 90 56 Z"
            fill={config.ribbonColor}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="1.5"
          />
          {config.ribbonStyle === 'double-bow' && (
            <>
              <path d="M90 52 C64 4 38 4 46 36 C54 54 78 52 90 52 Z" fill={config.ribbonColor} opacity="0.92" />
              <path d="M90 52 C116 4 142 4 134 36 C126 54 102 52 90 52 Z" fill={config.ribbonColor} opacity="0.92" />
            </>
          )}
          <rect
            x="76"
            y="40"
            width="28"
            height="24"
            rx="7"
            fill={config.ribbonColor}
            stroke="rgba(0,0,0,0.18)"
            strokeWidth="1.5"
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};
