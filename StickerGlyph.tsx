import React from 'react';
import type { StickerMotif } from '../types/gift';

export const STICKER_LIST: Array<{ motif: StickerMotif; label: string; defaultColor: string }> = [
  { motif: 'heart', label: 'Heart', defaultColor: '#c24961' },
  { motif: 'rose', label: 'Rose', defaultColor: '#b9445a' },
  { motif: 'star', label: 'Star', defaultColor: '#d4a64a' },
  { motif: 'butterfly', label: 'Butterfly', defaultColor: '#b18ec4' },
  { motif: 'bow', label: 'Bow', defaultColor: '#d48292' },
  { motif: 'sparkle', label: 'Sparkle', defaultColor: '#e0b860' },
  { motif: 'flower', label: 'Blossom', defaultColor: '#e39aad' },
  { motif: 'wax-dot', label: 'Wax Seal', defaultColor: '#8d2a3a' },
  { motif: 'moon', label: 'Moon', defaultColor: '#c9a65d' },
  { motif: 'pine', label: 'Pine', defaultColor: '#3f634c' },
  { motif: 'note', label: 'Note', defaultColor: '#632638' },
  { motif: 'ribbon', label: 'Ribbon', defaultColor: '#c88a91' },
];

export const StickerGlyph: React.FC<{
  motif: StickerMotif;
  color?: string;
  size?: number;
  className?: string;
}> = ({ motif, color = '#b9445a', size = 28, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
    >
      {motif === 'heart' && (
        <path
          d="M20 34 C12 27 5 21 5 13.5 C5 9 8.5 6 12.8 6 C15.8 6 18.4 7.7 20 10.2 C21.6 7.7 24.2 6 27.2 6 C31.5 6 35 9 35 13.5 C35 21 28 27 20 34 Z"
          fill={color}
        />
      )}
      {motif === 'rose' && (
        <g>
          <path d="M20 24 L20 36" stroke="#537253" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 30 C14 28 12 25 13 22 C17 23 19 26 20 30 Z" fill="#688a68" />
          <circle cx="20" cy="16" r="10" fill={color} />
          <path d="M15 15 C16 10 24 10 25 16 C25 20 18 22 15 18" stroke="rgba(255,255,255,0.65)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      )}
      {motif === 'star' && (
        <path
          d="M20 4 L24.5 14.2 L35.5 15.2 L27.2 22.4 L29.7 33.4 L20 27.6 L10.3 33.4 L12.8 22.4 L4.5 15.2 L15.5 14.2 Z"
          fill={color}
        />
      )}
      {motif === 'butterfly' && (
        <g fill={color}>
          <ellipse cx="13" cy="15" rx="8" ry="6" transform="rotate(-24 13 15)" />
          <ellipse cx="27" cy="15" rx="8" ry="6" transform="rotate(24 27 15)" />
          <ellipse cx="14" cy="25" rx="5.8" ry="4.4" transform="rotate(24 14 25)" opacity="0.85" />
          <ellipse cx="26" cy="25" rx="5.8" ry="4.4" transform="rotate(-24 26 25)" opacity="0.85" />
          <rect x="19" y="10" width="2" height="19" rx="1" fill="#3a262c" />
        </g>
      )}
      {motif === 'bow' && (
        <g fill={color}>
          <path d="M20 19 C10 10 4 14 6 22 C8 28 16 24 20 21 Z" />
          <path d="M20 19 C30 10 36 14 34 22 C32 28 24 24 20 21 Z" />
          <path d="M18 22 L12 34 L16 32 L20 23 Z" opacity="0.85" />
          <path d="M22 22 L28 34 L24 32 L20 23 Z" opacity="0.85" />
          <circle cx="20" cy="20" r="3.6" fill="#fff2f4" stroke={color} strokeWidth="1.5" />
        </g>
      )}
      {motif === 'sparkle' && (
        <path
          d="M20 3 Q21.5 18 37 20 Q21.5 22 20 37 Q18.5 22 3 20 Q18.5 18 20 3 Z"
          fill={color}
        />
      )}
      {motif === 'flower' && (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="20" cy="11" rx="5.6" ry="7.8" transform={`rotate(${a} 20 20)`} fill={color} />
          ))}
          <circle cx="20" cy="20" r="4.8" fill="#f5d16d" />
        </g>
      )}
      {motif === 'wax-dot' && (
        <g>
          <circle cx="20" cy="20" r="14" fill={color} />
          <circle cx="20" cy="20" r="10.2" fill="none" stroke="rgba(250,228,180,0.65)" strokeWidth="1.2" />
          <path d="M20 14 L22 18 L26 18.5 L23 21.3 L23.7 25.5 L20 23.4 L16.3 25.5 L17 21.3 L14 18.5 L18 18 Z" fill="#f6dfb0" />
        </g>
      )}
      {motif === 'moon' && (
        <path d="M24 6 A14 14 0 1 0 34 26 A11 11 0 1 1 24 6 Z" fill={color} />
      )}
      {motif === 'pine' && (
        <g>
          <polygon points="20,4 8,20 32,20" fill={color} />
          <polygon points="20,13 6,29 34,29" fill={color} />
          <rect x="17" y="29" width="6" height="7" fill="#6b4b38" />
        </g>
      )}
      {motif === 'note' && (
        <g fill={color}>
          <ellipse cx="14" cy="28" rx="5" ry="3.8" transform="rotate(-18 14 28)" />
          <ellipse cx="27" cy="25" rx="5" ry="3.8" transform="rotate(-18 27 25)" />
          <path d="M18 27 L18 10 L31 7 L31 24" stroke={color} strokeWidth="2.6" fill="none" />
        </g>
      )}
      {motif === 'ribbon' && (
        <path
          d="M6 18 C12 10 20 26 28 16 C31 12 34 15 35 19 M6 22 C12 14 20 30 28 20 C31 16 34 19 35 23"
          stroke={color}
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {motif === 'cap' && (
        <g fill={color}>
          <polygon points="20,9 4,17 20,25 36,17" />
          <path d="M11 21 V28 Q20 33 29 28 V21" opacity="0.88" />
          <line x1="33" y1="18" x2="33" y2="29" stroke="#e4c271" strokeWidth="2" />
        </g>
      )}
      {motif === 'kiss' && (
        <path d="M6 21 C12 12 18 16 20 18 C22 16 28 12 34 21 C28 29 20 31 6 21 Z" fill={color} />
      )}
    </svg>
  );
};
