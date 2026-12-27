import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX, Music } from 'lucide-react';
import type { MusicConfig } from '../types/gift';
import { melodyEngine } from '../services/melodySynth';

interface MusicPlayerProps {
  music: MusicConfig;
  accentColor?: string;
  isDark?: boolean;
  autoAttempt?: boolean;
  compact?: boolean;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  music,
  accentColor = '#632638',
  isDark = false,
  autoAttempt = false,
  compact = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(music.volume ?? 0.65);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setVolume(music.volume ?? 0.65);
  }, [music.volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
    melodyEngine.setVolume(muted ? 0 : volume);
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      melodyEngine.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (autoAttempt && music.autoplay && music.sourceType !== 'none') {
      if (music.sourceType === 'upload' && music.audioUrl && audioRef.current) {
        audioRef.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      }
    }
  }, [autoAttempt, music.autoplay, music.sourceType, music.audioUrl]);

  if (music.sourceType === 'none') return null;

  const togglePlay = () => {
    if (playing) {
      melodyEngine.stop();
      audioRef.current?.pause();
      setPlaying(false);
    } else {
      if (music.sourceType === 'upload' && music.audioUrl) {
        audioRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        melodyEngine.play(music.builtinTrack, muted ? 0 : volume);
        setPlaying(true);
      }
    }
  };

  const surface = isDark
    ? 'bg-[#19121a]/82 text-[#f8f1e6] border-white/15'
    : 'bg-[#fdfaf6]/90 text-[#2d1f23] border-[#632638]/14';

  const bars = [14, 24, 18, 28, 12, 22, 16];

  return (
    <div
      className={`backdrop-blur-md border shadow-[0_14px_34px_-14px_rgba(35,18,24,0.28)] transition-all ${surface} ${
        music.playerDesign === 'cassette'
          ? 'rounded-xl p-3.5 max-w-sm w-full'
          : music.playerDesign === 'glass-card'
          ? 'rounded-2xl p-4 max-w-sm w-full'
          : music.playerDesign === 'vinyl'
          ? 'rounded-2xl p-3.5 max-w-sm w-full'
          : 'rounded-full px-4 py-2 max-w-md w-full'
      }`}
    >
      {music.sourceType === 'upload' && music.audioUrl && (
        <audio
          ref={audioRef}
          src={music.audioUrl}
          loop
          onEnded={() => setPlaying(false)}
          preload="metadata"
        />
      )}

      <div className="flex items-center gap-3">
        {/* Player visual motif */}
        {music.playerDesign === 'vinyl' && !compact ? (
          <div
            className={`w-12 h-12 rounded-full bg-[#1a1517] border-2 border-[#c59b4e]/60 flex items-center justify-center shrink-0 ${
              playing ? 'animate-spin' : ''
            }`}
            style={{ animationDuration: '5s' }}
          >
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: accentColor }} />
          </div>
        ) : music.playerDesign === 'cassette' && !compact ? (
          <div className="w-12 h-9 rounded-md border border-current/25 bg-black/10 flex items-center justify-center gap-1.5 shrink-0">
            <span className={`w-2.5 h-2.5 rounded-full border border-current/60 ${playing ? 'animate-spin' : ''}`} />
            <span className={`w-2.5 h-2.5 rounded-full border border-current/60 ${playing ? 'animate-spin' : ''}`} />
          </div>
        ) : (
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
            style={{ backgroundColor: accentColor }}
          >
            <Music className="w-4 h-4" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="font-display text-base font-semibold leading-tight truncate">
            {music.title || 'Untitled Melody'}
          </p>
          <p className="text-[11px] opacity-65 truncate">
            {music.artist || 'Atelier Soundtrack'}
          </p>
        </div>

        {music.showVisualizer && !compact && (
          <div className="flex items-end gap-[3px] h-6 px-1" aria-hidden="true">
            {bars.map((h, i) => (
              <span
                key={i}
                className="w-[3px] rounded-full transition-all duration-300"
                style={{
                  backgroundColor: accentColor,
                  height: playing ? `${h}px` : '5px',
                  opacity: playing ? 0.9 : 0.35,
                  animation: playing ? `atelierTwinkle ${0.65 + (i % 3) * 0.2}s ease-in-out infinite` : 'none',
                }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={togglePlay}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm hover:scale-105 transition-transform"
          style={{ backgroundColor: accentColor }}
          aria-label={playing ? 'Pause music' : 'Play music'}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      </div>

      {!compact && (
        <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-current/10">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="opacity-70 hover:opacity-100"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="flex-1 atelier-slider"
          />
          <span className="text-[10px] tabular-nums opacity-65 w-8 text-right">
            {Math.round((muted ? 0 : volume) * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};
