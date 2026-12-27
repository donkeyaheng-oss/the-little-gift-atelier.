import React from 'react';
import type { FlowerType, FoliageType, RibbonStyle, WrappingStyle } from '../types/gift';

// Subtle hex shade utility for realistic petal depth without heavy libraries
function shadeHex(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const FlowerStemArtwork: React.FC<{
  type: FlowerType | FoliageType;
  kind: 'flower' | 'foliage';
  color: string;
  showStem?: boolean;
}> = ({ type, kind, color, showStem = true }) => {
  const dark = shadeHex(color, -26);
  const mid = shadeHex(color, -10);
  const light = shadeHex(color, 20);
  const highlight = shadeHex(color, 36);

  if (kind === 'foliage') {
    switch (type as FoliageType) {
      case 'eucalyptus':
        return (
          <g>
            {showStem && <path d="M0,10 C-4,42 -2,92 0,152" stroke={dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />}
            {[
              [-14, -4, -36, 15, 11],
              [14, -14, 34, 15, 11],
              [-15, -28, -42, 16, 12],
              [14, -38, 40, 15, 11],
              [-12, -52, -32, 14, 11],
              [11, -62, 28, 13, 10],
              [0, -76, 0, 13, 10],
            ].map(([cx, cy, rot, rx, ry], i) => (
              <ellipse
                key={i}
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={i % 2 === 0 ? color : light}
                stroke={dark}
                strokeWidth="0.6"
                opacity={0.94}
              />
            ))}
            <path d="M0,14 C-1,-22 0,-52 0,-74" stroke={dark} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'fern':
        return (
          <g>
            {showStem && <path d="M0,18 L0,155" stroke={dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
            <path d="M0,18 C-2,-20 2,-64 0,-96" stroke={dark} strokeWidth="2" fill="none" />
            {Array.from({ length: 8 }).map((_, i) => {
              const y = 6 - i * 12;
              const len = 28 - i * 2.4;
              return (
                <g key={i}>
                  <ellipse cx={-len * 0.55} cy={y} rx={len * 0.6} ry={4.2} transform={`rotate(-18 ${-len * 0.55} ${y})`} fill={i % 2 ? light : color} />
                  <ellipse cx={len * 0.55} cy={y - 2} rx={len * 0.6} ry={4.2} transform={`rotate(18 ${len * 0.55} ${y - 2})`} fill={i % 2 ? color : light} />
                </g>
              );
            })}
            <ellipse cx={0} cy={-96} rx={4.5} ry={9} fill={light} />
          </g>
        );
      case 'olive':
        return (
          <g>
            {showStem && <path d="M0,16 L0,155" stroke="#5f5846" strokeWidth="2.8" fill="none" strokeLinecap="round" />}
            <path d="M0,18 C4,-20 -4,-58 0,-92" stroke="#5f5846" strokeWidth="2.2" fill="none" />
            {[
              [-14, 0, -45],
              [14, -10, 45],
              [-16, -24, -40],
              [16, -34, 42],
              [-14, -48, -36],
              [13, -58, 38],
              [-10, -72, -30],
              [10, -80, 32],
            ].map(([cx, cy, rot], i) => (
              <ellipse
                key={i}
                cx={cx}
                cy={cy}
                rx={5.5}
                ry={18}
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={i % 2 === 0 ? color : light}
                stroke={dark}
                strokeWidth="0.5"
              />
            ))}
            <circle cx={-5} cy={-16} r={3.6} fill="#3f4634" />
            <circle cx={6} cy={-44} r={3.2} fill="#3f4634" />
          </g>
        );
      case 'ruscus':
        return (
          <g>
            {showStem && <path d="M0,14 L0,155" stroke={dark} strokeWidth="2.5" fill="none" strokeLinecap="round" />}
            <path d="M0,14 C3,-22 -2,-56 0,-88" stroke={dark} strokeWidth="2" fill="none" />
            {[
              [-15, 2, -42],
              [16, -8, 42],
              [-17, -26, -38],
              [17, -36, 38],
              [-13, -52, -34],
              [13, -62, 34],
              [0, -82, 0],
            ].map(([cx, cy, rot], i) => (
              <path
                key={i}
                d={`M0,16 C-12,0 -10,-16 0,-26 C10,-16 12,0 0,16 Z`}
                transform={`translate(${cx} ${cy}) rotate(${rot})`}
                fill={i % 2 === 0 ? color : light}
                stroke={dark}
                strokeWidth="0.6"
              />
            ))}
          </g>
        );
      case 'wheat':
        return (
          <g>
            {showStem && <path d="M0,18 L0,155" stroke="#a88446" strokeWidth="2.6" fill="none" strokeLinecap="round" />}
            <path d="M0,18 L0,-92" stroke="#a88446" strokeWidth="2.2" fill="none" />
            {Array.from({ length: 7 }).map((_, i) => {
              const y = -8 - i * 11;
              return (
                <g key={i}>
                  <ellipse cx={-7} cy={y} rx={4.5} ry={10.5} transform={`rotate(-30 -7 ${y})`} fill={color} stroke="#9c7538" strokeWidth="0.5" />
                  <ellipse cx={7} cy={y - 3} rx={4.5} ry={10.5} transform={`rotate(30 7 ${y - 3})`} fill={light} stroke="#9c7538" strokeWidth="0.5" />
                  <line x1={-12} y1={y - 9} x2={-18} y2={y - 24} stroke="#d7b676" strokeWidth="0.8" />
                  <line x1={12} y1={y - 12} x2={18} y2={y - 27} stroke="#d7b676" strokeWidth="0.8" />
                </g>
              );
            })}
          </g>
        );
    }
  }

  // Stem & tiny leaves for flowers
  const stem = showStem ? (
    <g>
      <path d="M0,16 C-2,65 1,105 0,156" stroke="#4f6d52" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M-1,68 C-18,62 -24,48 -20,38 C-9,44 -2,54 -1,68 Z" fill="#5e8061" opacity="0.92" />
      <path d="M1,84 C16,78 24,66 20,56 C9,62 2,72 1,84 Z" fill="#4b6b4f" opacity="0.92" />
    </g>
  ) : null;

  switch (type as FlowerType) {
    case 'rose':
      return (
        <g>
          {stem}
          {/* Outer ruffled petals */}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={0} cy={-16} rx={18} ry={15} transform={`rotate(${a})`} fill={mid} stroke={dark} strokeWidth="0.6" />
          ))}
          {[30, 90, 150, 210, 270, 330].map((a) => (
            <ellipse key={a} cx={0} cy={-12} rx={14} ry={12.5} transform={`rotate(${a})`} fill={color} stroke={dark} strokeWidth="0.5" />
          ))}
          {[15, 87, 159, 231, 303].map((a) => (
            <ellipse key={a} cx={0} cy={-7} rx={10} ry={9.5} transform={`rotate(${a})`} fill={light} stroke={mid} strokeWidth="0.5" />
          ))}
          <circle cx={0} cy={0} r={8.5} fill={mid} />
          <path d="M-5,-2 C-3,-7 5,-6 5,0 C5,5 -2,6 -4,2 C-5,-1 -1,-3 2,-1" stroke={highlight} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx={0} cy={0} r={2.2} fill={dark} />
        </g>
      );

    case 'peony':
      return (
        <g>
          {stem}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx={0} cy={-18} rx={17} ry={14} transform={`rotate(${a})`} fill={mid} stroke={dark} strokeWidth="0.45" opacity="0.96" />
          ))}
          {[22, 67, 112, 157, 202, 247, 292, 337].map((a) => (
            <ellipse key={a} cx={0} cy={-13} rx={14} ry={12} transform={`rotate(${a})`} fill={color} stroke={mid} strokeWidth="0.4" />
          ))}
          {[0, 51, 102, 154, 205, 257, 308].map((a) => (
            <ellipse key={a} cx={0} cy={-8} rx={10} ry={8.5} transform={`rotate(${a})`} fill={light} />
          ))}
          {[30, 102, 174, 246, 318].map((a) => (
            <ellipse key={a} cx={0} cy={-4} rx={6.5} ry={5.5} transform={`rotate(${a})`} fill={highlight} opacity="0.92" />
          ))}
          <circle cx={0} cy={0} r={3.5} fill="#e9b956" opacity="0.7" />
        </g>
      );

    case 'tulip':
      return (
        <g>
          {stem}
          <path d="M-19,-18 C-23,12 -10,22 0,22 C10,22 23,12 19,-18 C13,-8 7,-2 0,-28 C-7,-2 -13,-8 -19,-18 Z" fill={mid} stroke={dark} strokeWidth="0.7" />
          <path d="M-14,-20 C-17,6 -8,18 0,18 C8,18 17,6 14,-20 C7,-28 -7,-28 -14,-20 Z" fill={color} opacity="0.95" />
          <path d="M-7,-24 C-10,2 -4,14 0,16 C4,14 10,2 7,-24 C3,-32 -3,-32 -7,-24 Z" fill={light} opacity="0.9" />
          <path d="M-10,-8 C-4,-2 4,-2 10,-8" stroke={highlight} strokeWidth="1.2" fill="none" opacity="0.65" />
        </g>
      );

    case 'sunflower':
      return (
        <g>
          {stem}
          {Array.from({ length: 16 }).map((_, i) => (
            <ellipse
              key={i}
              cx={0}
              cy={-23}
              rx={5.2}
              ry={14}
              transform={`rotate(${i * 22.5})`}
              fill={i % 2 === 0 ? color : light}
              stroke={dark}
              strokeWidth="0.4"
            />
          ))}
          <circle cx={0} cy={0} r={14} fill="#50321d" />
          <circle cx={0} cy={0} r={11.5} fill="#3d2413" />
          {Array.from({ length: 18 }).map((_, i) => {
            const ang = i * 2.39996;
            const rr = Math.sqrt(i) * 2.2;
            return <circle key={i} cx={Math.cos(ang) * rr} cy={Math.sin(ang) * rr} r={1.1} fill="#8a5c34" />;
          })}
        </g>
      );

    case 'hydrangea':
      return (
        <g>
          {stem}
          {[
            [0, -18, 0.9],
            [-17, -9, 0.95],
            [17, -9, 0.95],
            [-21, 9, 0.9],
            [21, 9, 0.9],
            [0, 14, 0.92],
            [-9, -2, 1.02],
            [10, -1, 1.0],
            [0, -7, 1.05],
          ].map(([fx, fy, sc], i) => (
            <g key={i} transform={`translate(${fx} ${fy}) scale(${sc})`}>
              {[0, 90, 180, 270].map((a) => (
                <ellipse
                  key={a}
                  cx={0}
                  cy={-6}
                  rx={5.4}
                  ry={6.2}
                  transform={`rotate(${a + i * 17})`}
                  fill={i % 3 === 0 ? light : i % 3 === 1 ? color : mid}
                  stroke={dark}
                  strokeWidth="0.4"
                />
              ))}
              <circle cx={0} cy={0} r={1.6} fill="#fff8df" />
            </g>
          ))}
        </g>
      );

    case 'babys-breath':
      return (
        <g>
          {showStem && <path d="M0,18 L0,156" stroke="#6d8a69" strokeWidth="1.8" fill="none" />}
          <path d="M0,18 L-18,-18 M0,18 L0,-34 M0,18 L20,-16 M-8,2 L-28,6 M8,0 L28,4" stroke="#6d8a69" strokeWidth="1.4" fill="none" />
          {[
            [-18, -18, 5.2],
            [-10, -24, 4.4],
            [-25, -8, 4.6],
            [0, -34, 5.5],
            [-6, -12, 4.2],
            [8, -22, 4.6],
            [20, -16, 5.2],
            [26, -4, 4.4],
            [-28, 6, 4.8],
            [28, 4, 4.5],
            [12, 6, 4.2],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={color} stroke={shadeHex(color, -18)} strokeWidth="0.4" />
              <circle cx={cx - 1} cy={cy - 1} r={r * 0.36} fill="#ffffff" opacity="0.85" />
            </g>
          ))}
        </g>
      );

    case 'daisy':
      return (
        <g>
          {stem}
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse key={i} cx={0} cy={-16} rx={4.6} ry={11.5} transform={`rotate(${i * 30})`} fill={color} stroke={shadeHex(color, -16)} strokeWidth="0.45" />
          ))}
          <circle cx={0} cy={0} r={7.5} fill="#ebb738" />
          <circle cx={-1.5} cy={-1.5} r={4.5} fill="#f7d66b" opacity="0.85" />
        </g>
      );

    case 'lily':
      return (
        <g>
          {stem}
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              d="M0,0 C-9,-10 -11,-26 0,-36 C11,-26 9,-10 0,0 Z"
              transform={`rotate(${a})`}
              fill={a % 144 === 0 ? color : light}
              stroke={mid}
              strokeWidth="0.55"
            />
          ))}
          {[0, 72, 144, 216, 288].map((a) => (
            <line key={`s-${a}`} x1={0} y1={0} x2={0} y2={-18} transform={`rotate(${a})`} stroke="#dfb053" strokeWidth="1" />
          ))}
          {[36, 108, 180, 252, 324].map((a) => (
            <circle key={`a-${a}`} cx={Math.sin((a * Math.PI) / 180) * 10} cy={-Math.cos((a * Math.PI) / 180) * 10} r={2} fill="#c47329" />
          ))}
          <circle cx={0} cy={0} r={3.2} fill="#d7c46a" />
        </g>
      );

    case 'carnation':
      return (
        <g>
          {stem}
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
            <path
              key={a}
              d="M-8,-6 L-12,-20 L-7,-17 L-3,-24 L2,-18 L7,-23 L10,-16 L8,-6 Z"
              transform={`rotate(${a})`}
              fill={a % 80 === 0 ? color : mid}
              stroke={dark}
              strokeWidth="0.4"
            />
          ))}
          {[20, 80, 140, 200, 260, 320].map((a) => (
            <path
              key={`i-${a}`}
              d="M-5,-3 L-8,-14 L0,-11 L8,-14 L5,-3 Z"
              transform={`rotate(${a})`}
              fill={light}
            />
          ))}
          <circle cx={0} cy={0} r={4} fill={dark} opacity="0.45" />
        </g>
      );

    case 'cherry-blossom':
      return (
        <g>
          {showStem && <path d="M0,16 C-8,60 -2,102 0,152" stroke="#6c4d49" strokeWidth="2.8" fill="none" strokeLinecap="round" />}
          {[
            [0, -8, 1.05],
            [-18, 6, 0.78],
            [18, 4, 0.75],
          ].map(([bx, by, sc], idx) => (
            <g key={idx} transform={`translate(${bx} ${by}) scale(${sc})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <path
                  key={a}
                  d="M0,0 C-8,-6 -9,-18 -3,-22 L0,-18 L3,-22 C9,-18 8,-6 0,0 Z"
                  transform={`rotate(${a})`}
                  fill={color}
                  stroke={mid}
                  strokeWidth="0.45"
                />
              ))}
              <circle cx={0} cy={0} r={3.6} fill="#c45c7a" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <circle key={`d-${a}`} cx={Math.cos((a * Math.PI) / 180) * 5.8} cy={Math.sin((a * Math.PI) / 180) * 5.8} r={1.1} fill="#f2cf78" />
              ))}
            </g>
          ))}
        </g>
      );

    case 'lavender':
      return (
        <g>
          {showStem && <path d="M0,16 L0,156" stroke="#5a7659" strokeWidth="2.2" fill="none" />}
          <path d="M0,16 L0,-60" stroke="#5a7659" strokeWidth="2" fill="none" />
          {[
            [-6, 4], [6, 2], [-7, -8], [7, -10], [-6, -20], [6, -22],
            [-5, -32], [5, -34], [-4, -44], [4, -46], [0, -56], [0, -64],
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={4.5} ry={6.8} transform={`rotate(${cx < 0 ? -24 : cx > 0 ? 24 : 0} ${cx} ${cy})`} fill={i % 2 === 0 ? color : light} stroke={dark} strokeWidth="0.35" />
          ))}
        </g>
      );

    case 'orchid':
      return (
        <g>
          {stem}
          {/* Back sepals */}
          <ellipse cx={0} cy={-18} rx={9} ry={15} fill={mid} stroke={dark} strokeWidth="0.45" />
          <ellipse cx={-12} cy={12} rx={9} ry={13} transform="rotate(35 -12 12)" fill={mid} stroke={dark} strokeWidth="0.45" />
          <ellipse cx={12} cy={12} rx={9} ry={13} transform="rotate(-35 12 12)" fill={mid} stroke={dark} strokeWidth="0.45" />
          {/* Broad lateral wings */}
          <ellipse cx={-18} cy={-2} rx={15} ry={11} transform="rotate(-10 -18 -2)" fill={color} stroke={dark} strokeWidth="0.45" />
          <ellipse cx={18} cy={-2} rx={15} ry={11} transform="rotate(10 18 -2)" fill={color} stroke={dark} strokeWidth="0.45" />
          {/* Center lip */}
          <path d="M0,-2 C-9,0 -10,12 0,14 C10,12 9,0 0,-2 Z" fill={shadeHex(color, -35)} />
          <circle cx={0} cy={2} r={3.5} fill="#efc562" />
        </g>
      );

    case 'camellia':
      return (
        <g>
          {stem}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={0} cy={-17} rx={12.5} ry={13.5} transform={`rotate(${a})`} fill={mid} stroke={dark} strokeWidth="0.5" />
          ))}
          {[30, 90, 150, 210, 270, 330].map((a) => (
            <ellipse key={a} cx={0} cy={-12} rx={10.5} ry={11} transform={`rotate(${a})`} fill={color} stroke={mid} strokeWidth="0.45" />
          ))}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={0} cy={-7} rx={8} ry={8.2} transform={`rotate(${a})`} fill={light} />
          ))}
          <circle cx={0} cy={0} r={5.5} fill="#f2cf70" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5.2} cy={Math.sin((a * Math.PI) / 180) * 5.2} r={1.2} fill="#cf8a25" />
          ))}
        </g>
      );

    case 'anemone':
      return (
        <g>
          {stem}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={0} cy={-16} rx={12.5} ry={15} transform={`rotate(${a})`} fill={a % 120 === 0 ? color : light} stroke={mid} strokeWidth="0.5" />
          ))}
          <circle cx={0} cy={0} r={8.5} fill="#25212c" />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} r={1.4} fill="#3d3647" />
          ))}
          <circle cx={0} cy={0} r={4.4} fill="#504860" />
        </g>
      );
  }
};

export const WrappingBackLayer: React.FC<{ style: WrappingStyle; color: string }> = ({ style, color }) => {
  const dark = shadeHex(color, -18);
  const light = shadeHex(color, 12);

  return (
    <g>
      <defs>
        <pattern id="wrap-newsprint" width="44" height="30" patternUnits="userSpaceOnUse">
          <rect width="44" height="30" fill={color} />
          <line x1="4" y1="8" x2="36" y2="8" stroke="rgba(75,58,40,0.22)" strokeWidth="1" />
          <line x1="4" y1="14" x2="28" y2="14" stroke="rgba(75,58,40,0.18)" strokeWidth="1" />
          <line x1="4" y1="20" x2="38" y2="20" stroke="rgba(75,58,40,0.16)" strokeWidth="1" />
        </pattern>
        <pattern id="wrap-tartan" width="32" height="32" patternUnits="userSpaceOnUse">
          <rect width="32" height="32" fill={color} />
          <rect x="0" y="10" width="32" height="6" fill="rgba(26,64,46,0.48)" />
          <rect x="10" y="0" width="6" height="32" fill="rgba(26,64,46,0.48)" />
          <line x1="0" y1="13" x2="32" y2="13" stroke="rgba(232,198,118,0.55)" strokeWidth="1" />
          <line x1="13" y1="0" x2="13" y2="32" stroke="rgba(232,198,118,0.55)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Soft paper back silhouette cradling the blooms */}
      <path
        d="M300,610 L118,248 L215,175 L300,210 L385,175 L482,248 Z"
        fill={style === 'french-newsprint' ? 'url(#wrap-newsprint)' : style === 'christmas-tartan' ? 'url(#wrap-tartan)' : light}
        stroke={dark}
        strokeWidth="1.2"
        opacity="0.95"
      />
      <path
        d="M300,610 L92,315 L195,215 L300,295 Z"
        fill={style === 'french-newsprint' ? 'url(#wrap-newsprint)' : style === 'christmas-tartan' ? 'url(#wrap-tartan)' : color}
        stroke={dark}
        strokeWidth="1"
        opacity="0.92"
      />
      <path
        d="M300,610 L508,315 L405,215 L300,295 Z"
        fill={style === 'french-newsprint' ? 'url(#wrap-newsprint)' : style === 'christmas-tartan' ? 'url(#wrap-tartan)' : color}
        stroke={dark}
        strokeWidth="1"
        opacity="0.92"
      />
    </g>
  );
};

export const WrappingFrontLayer: React.FC<{
  style: WrappingStyle;
  color: string;
  ribbonStyle: RibbonStyle;
  ribbonColor: string;
}> = ({ style, color, ribbonStyle, ribbonColor }) => {
  const dark = shadeHex(color, -22);
  const mid = shadeHex(color, -8);
  const ribbonDark = shadeHex(ribbonColor, -22);
  const fillVal = style === 'french-newsprint' ? 'url(#wrap-newsprint)' : style === 'christmas-tartan' ? 'url(#wrap-tartan)' : color;

  return (
    <g>
      {/* Front overlapping paper cone folds */}
      <path
        d="M300,655 L212,642 L135,382 L292,438 L300,485 Z"
        fill={fillVal}
        stroke={dark}
        strokeWidth="1.2"
        opacity="0.97"
      />
      <path
        d="M300,655 L388,642 L465,382 L308,438 L300,485 Z"
        fill={style === 'french-newsprint' ? 'url(#wrap-newsprint)' : style === 'christmas-tartan' ? 'url(#wrap-tartan)' : mid}
        stroke={dark}
        strokeWidth="1.2"
        opacity="0.97"
      />
      {/* Delicate scalloped inner lace edge for lace / organza */}
      {(style === 'lavender-lace' || style === 'ivory-organza') && (
        <path
          d="M145,388 Q210,418 292,442 M308,442 Q390,418 455,388"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="3.5"
          strokeDasharray="6 6"
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* Lower cuff fold */}
      <path d="M236,530 Q300,548 364,530 L356,556 Q300,572 244,556 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.9" />

      {/* Ribbon style artwork */}
      {ribbonStyle === 'satin-bow' && (
        <g transform="translate(300 544)">
          <path d="M-8,8 C-28,36 -40,68 -48,108 L-28,96 L-22,108 C-16,66 -6,34 -2,10 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.8" />
          <path d="M8,8 C28,36 40,68 48,108 L28,96 L22,108 C16,66 6,34 2,10 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.8" />
          <path d="M0,0 C-36,-28 -68,-12 -58,12 C-48,30 -18,16 0,6 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.9" />
          <path d="M0,0 C36,-28 68,-12 58,12 C48,30 18,16 0,6 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.9" />
          <rect x="-11" y="-8" width="22" height="19" rx="5" fill={ribbonColor} stroke={ribbonDark} strokeWidth="1" />
        </g>
      )}
      {ribbonStyle === 'flowing-tails' && (
        <g transform="translate(300 544)">
          <path d="M-4,4 C-38,24 -52,62 -68,122" stroke={ribbonColor} strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M4,4 C42,20 56,58 76,118" stroke={ribbonColor} strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M-12,-4 Q0,-18 12,-4 Q0,18 -12,-4 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="1" />
        </g>
      )}
      {ribbonStyle === 'twine-knot' && (
        <g transform="translate(300 542)">
          <path d="M-64,-6 Q0,10 64,-6" stroke="#7b6149" strokeWidth="3.5" fill="none" />
          <path d="M-62,2 Q0,18 62,2" stroke="#96775c" strokeWidth="3" fill="none" />
          <path d="M0,4 C-26,-16 -40,6 -16,12 Z" stroke="#7b6149" strokeWidth="3" fill="none" />
          <path d="M0,4 C26,-16 40,6 16,12 Z" stroke="#7b6149" strokeWidth="3" fill="none" />
          <path d="M-2,8 C-14,32 -16,58 -22,82 M2,8 C16,30 22,58 28,78" stroke="#7b6149" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
      )}
      {ribbonStyle === 'wax-band' && (
        <g transform="translate(300 544)">
          <path d="M-60,0 Q0,12 60,0" stroke={ribbonColor} strokeWidth="18" fill="none" />
          <circle cx={0} cy={4} r={18} fill="#8c2638" stroke="#5d1522" strokeWidth="1.2" />
          <circle cx={0} cy={4} r={13} fill="none" stroke="rgba(244,218,162,0.7)" strokeWidth="1" />
          <path d="M0,-1 C-4,-6 -8,-1 -5,4 L0,9 L5,4 C8,-1 4,-6 0,-1 Z" fill="#f3d8a0" />
        </g>
      )}
      {ribbonStyle === 'lace-tie' && (
        <g transform="translate(300 544)">
          <path d="M-64,0 Q0,14 64,0" stroke={ribbonColor} strokeWidth="16" strokeDasharray="5 3" fill="none" />
          <path d="M0,0 C-38,-22 -64,-2 -50,16 C-38,28 -14,14 0,4 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.9" opacity="0.9" />
          <path d="M0,0 C38,-22 64,-2 50,16 C38,28 14,14 0,4 Z" fill={ribbonColor} stroke={ribbonDark} strokeWidth="0.9" opacity="0.9" />
          <circle cx={0} cy={3} r={7} fill="#faf4ec" stroke={ribbonDark} strokeWidth="0.8" />
        </g>
      )}
    </g>
  );
};
