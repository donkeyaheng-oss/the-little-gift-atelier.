import React, { useEffect, useRef } from 'react';
import type { OccasionTheme } from '../data/themes';
import type { ParticleMotif } from '../types/gift';

interface AnimatedBackgroundProps {
  theme: OccasionTheme;
  reducedMotion?: boolean;
  subtle?: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  phase: number;
  motif: ParticleMotif;
  color: string;
}

function pickPalette(theme: OccasionTheme): string[] {
  switch (theme.id) {
    case 'christmas':
      return ['#ffffff', '#f6e7c1', '#dcebf2', '#c83e4d', '#e5c176'];
    case 'valentine':
      return ['#e28b97', '#f7c5cc', '#a43850', '#f0d2a0', '#fff0f3'];
    case 'birthday':
      return ['#e6909e', '#f2cf78', '#9ec5d6', '#d8a7cb', '#f7b28a'];
    case 'anniversary':
      return ['#e8c682', '#d7a1ab', '#f8ebd0', '#8c334a'];
    case 'friendship':
      return ['#f9e08a', '#ffffff', '#b4d6e8', '#f4b5c2', '#e8d7f5'];
    case 'graduation':
      return ['#e8c471', '#f6e3b0', '#7e9bc4', '#ffffff'];
    case 'mothers-day':
      return ['#f0b7c2', '#dccae8', '#f8dde1', '#e5c58c'];
    case 'fathers-day':
      return ['#8da184', '#c9a462', '#bcc5ae', '#e6d8b5'];
    case 'get-well':
      return ['#fff7cc', '#ffffff', '#b7d6c7', '#f3c6b6'];
    case 'im-sorry':
      return ['#f3f0f8', '#d3c5e6', '#ebd6a7', '#ffffff'];
    case 'appreciation':
      return ['#dfb566', '#f4e0b5', '#b9935a', '#fff6e0'];
    default:
      return [theme.secondaryColor, theme.accentColor, '#f8e6ea', '#e8d5e5', '#ffffff'];
  }
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  theme,
  reducedMotion = false,
  subtle = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const densityMap = { soft: 26, lush: 42, abundant: 62 };
    const isMobile = width < 768;
    const baseCount = densityMap[theme.particleDensity] || 30;
    const count = isMobile ? Math.round(baseCount * 0.55) : baseCount;
    const palette = pickPalette(theme);
    const motifs: ParticleMotif[] = theme.particles.length ? theme.particles : ['petals', 'stars'];

    const createParticle = (randomY = true): Particle => {
      const motif = motifs[Math.floor(Math.random() * motifs.length)];
      const isRising = motif === 'balloons' || motif === 'hearts' || motif === 'butterflies';
      const isStatic = motif === 'stars';
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : isRising ? height + 30 : -30,
        vx: (Math.random() - 0.5) * (motif === 'butterflies' ? 1.1 : 0.45),
        vy: isStatic
          ? (Math.random() - 0.5) * 0.08
          : isRising
          ? -(0.35 + Math.random() * 0.55)
          : 0.35 + Math.random() * 0.75,
        size:
          motif === 'balloons'
            ? 14 + Math.random() * 14
            : motif === 'envelopes'
            ? 14 + Math.random() * 10
            : motif === 'butterflies'
            ? 9 + Math.random() * 8
            : motif === 'snow'
            ? 2.2 + Math.random() * 4.2
            : 5 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        opacity: (subtle ? 0.36 : 0.68) * (0.45 + Math.random() * 0.55),
        phase: Math.random() * Math.PI * 2,
        motif,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => createParticle(true));

    const drawMotif = (p: Particle, t: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const twinkle = p.motif === 'stars' ? 0.4 + 0.6 * Math.abs(Math.sin(t * 0.0018 + p.phase)) : 1;
      ctx.globalAlpha = p.opacity * twinkle;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      switch (p.motif) {
        case 'petals': {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.75, p.size * 0.8, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.8, -p.size * 0.85, -p.size * 0.4, 0, -p.size);
          ctx.fill();
          break;
        }
        case 'snow': {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (p.size > 4.2) {
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = p.opacity * 0.55;
            for (let i = 0; i < 6; i++) {
              ctx.rotate(Math.PI / 3);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(0, p.size * 1.45);
              ctx.stroke();
            }
          }
          break;
        }
        case 'hearts': {
          const s = p.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.4);
          ctx.bezierCurveTo(-s, -s * 0.5, -s * 0.9, -s * 1.35, 0, -s * 0.45);
          ctx.bezierCurveTo(s * 0.9, -s * 1.35, s, -s * 0.5, 0, s * 0.4);
          ctx.fill();
          break;
        }
        case 'stars': {
          const r = p.size * 0.65;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            const ang = (i * Math.PI) / 2;
            ctx.lineTo(Math.cos(ang) * r * 1.6, Math.sin(ang) * r * 1.6);
            ctx.lineTo(Math.cos(ang + Math.PI / 4) * r * 0.38, Math.sin(ang + Math.PI / 4) * r * 0.38);
          }
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'confetti': {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
          break;
        }
        case 'daisies': {
          ctx.fillStyle = '#fffdf8';
          for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.ellipse(0, -p.size * 0.62, p.size * 0.28, p.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#efc356';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.32, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'butterflies': {
          const flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.008 + p.phase));
          ctx.beginPath();
          ctx.ellipse(-p.size * 0.55 * flap, -p.size * 0.18, p.size * 0.62 * flap, p.size * 0.42, -0.35, 0, Math.PI * 2);
          ctx.ellipse(p.size * 0.55 * flap, -p.size * 0.18, p.size * 0.62 * flap, p.size * 0.42, 0.35, 0, Math.PI * 2);
          ctx.ellipse(-p.size * 0.38 * flap, p.size * 0.36, p.size * 0.42 * flap, p.size * 0.28, 0.4, 0, Math.PI * 2);
          ctx.ellipse(p.size * 0.38 * flap, p.size * 0.36, p.size * 0.42 * flap, p.size * 0.28, -0.4, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'leaves': {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.42, p.size * 0.95, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.85);
          ctx.lineTo(0, p.size * 0.85);
          ctx.stroke();
          break;
        }
        case 'envelopes': {
          ctx.rotate(-p.rotation * 0.75);
          ctx.fillStyle = 'rgba(255, 249, 242, 0.9)';
          ctx.strokeStyle = theme.secondaryColor;
          ctx.lineWidth = 1;
          const w = p.size * 1.3;
          const h = p.size * 0.88;
          ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.strokeRect(-w / 2, -h / 2, w, h);
          ctx.beginPath();
          ctx.moveTo(-w / 2, -h / 2);
          ctx.lineTo(0, h * 0.08);
          ctx.lineTo(w / 2, -h / 2);
          ctx.stroke();
          ctx.fillStyle = theme.primaryColor;
          ctx.beginPath();
          ctx.arc(0, h * 0.08, p.size * 0.14, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'balloons': {
          ctx.rotate(-p.rotation * 0.9);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.56, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.ellipse(-p.size * 0.18, -p.size * 0.24, p.size * 0.13, p.size * 0.24, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(99, 38, 56, 0.28)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, p.size * 0.72);
          ctx.quadraticCurveTo(Math.sin(t * 0.002 + p.phase) * 6, p.size * 1.15, 0, p.size * 1.6);
          ctx.stroke();
          break;
        }
      }
      ctx.restore();
    };

    const renderFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          const sway = Math.sin(time * 0.0009 + p.phase) * (p.motif === 'butterflies' ? 0.65 : 0.28);
          p.x += p.vx + sway;
          p.y += p.vy;
          if (p.motif !== 'stars') p.rotation += p.rotSpeed;

          if (p.y > height + 40) {
            p.y = -32;
            p.x = Math.random() * width;
          } else if (p.y < -40) {
            p.y = height + 32;
            p.x = Math.random() * width;
          }
          if (p.x > width + 40) p.x = -32;
          if (p.x < -40) p.x = width + 32;
        }
        drawMotif(p, time);
      }
      if (!reducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, reducedMotion, subtle]);

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 transition-all duration-700 ${className}`}
      style={{ background: theme.gradientCss }}
      aria-hidden="true"
    >
      {/* Subtle themed scenic backdrop wash */}
      {theme.heroImage && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{
            backgroundImage: `url(${theme.heroImage})`,
            opacity: theme.isDark ? 0.26 : 0.14,
            filter: 'saturate(0.92) blur(1px)',
          }}
        />
      )}

      {/* Ambient radial lighting */}
      {theme.glowEffect === 'sunlight' && (
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-55"
          style={{
            background: 'radial-gradient(ellipse, rgba(255,244,214,0.75) 0%, rgba(255,244,214,0) 70%)',
          }}
        />
      )}
      {theme.glowEffect === 'candle' && (
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[960px] h-[440px] rounded-full opacity-50"
          style={{
            background: theme.isDark
              ? 'radial-gradient(ellipse, rgba(235,175,92,0.28) 0%, rgba(235,175,92,0) 70%)'
              : 'radial-gradient(ellipse, rgba(255,220,175,0.45) 0%, rgba(255,220,175,0) 70%)',
          }}
        />
      )}
      {theme.glowEffect === 'moonlight' && (
        <div
          className="absolute -top-16 right-[10%] w-[360px] h-[360px] rounded-full opacity-60"
          style={{
            background: 'radial-gradient(circle, rgba(246,232,196,0.34) 0%, rgba(246,232,196,0) 72%)',
          }}
        />
      )}

      {/* Soft floating clouds */}
      {theme.showClouds && (
        <>
          <div
            className={`absolute top-12 -left-24 w-96 h-36 rounded-full blur-3xl ${theme.isDark ? 'bg-purple-200/10' : 'bg-white/55'}`}
          />
          <div
            className={`absolute top-36 -right-20 w-[440px] h-40 rounded-full blur-3xl ${theme.isDark ? 'bg-rose-200/10' : 'bg-rose-100/50'}`}
          />
        </>
      )}

      {/* Twinkling string fairy lights */}
      {theme.showLights && (
        <svg className="absolute top-0 left-0 right-0 w-full h-24 opacity-85" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,12 Q360,72 720,24 T1440,22" fill="none" stroke={theme.isDark ? 'rgba(235,208,145,0.38)' : 'rgba(130,90,60,0.2)'} strokeWidth="1.5" />
          {[90, 200, 310, 420, 535, 650, 765, 880, 995, 1110, 1225, 1340].map((cx, idx) => {
            const cy = idx < 6 ? 18 + Math.sin((cx / 720) * Math.PI) * 32 : 20 + Math.sin(((cx - 720) / 720) * Math.PI) * 26;
            return (
              <g key={cx}>
                <circle cx={cx} cy={cy} r={8} fill={idx % 2 === 0 ? '#f6d88a' : '#f4bfa8'} opacity={theme.isDark ? 0.28 : 0.22} />
                <circle
                  cx={cx}
                  cy={cy}
                  r={3.2}
                  fill={idx % 2 === 0 ? '#fff5d1' : '#ffe2d1'}
                  className={reducedMotion ? '' : 'animate-atelier-twinkle'}
                  style={{ animationDelay: `${idx * 0.27}s` }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Christmas evergreen horizon silhouettes */}
      {theme.id === 'christmas' && (
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-44 opacity-35"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
        >
          <path
            d="M0,200 L0,165 L45,105 L70,135 L105,65 L140,135 L165,112 L210,165 L290,150 L330,95 L370,155 L480,175 L590,172 L720,160 L860,172 L990,155 L1045,88 L1090,145 L1180,152 L1235,70 L1275,130 L1320,90 L1370,150 L1440,140 L1440,200 Z"
            fill="#071319"
          />
        </svg>
      )}

      {/* Subtle delicate grain */}
      <div className="absolute inset-0 atelier-paper-grain opacity-45" />

      {/* GPU Canvas particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
