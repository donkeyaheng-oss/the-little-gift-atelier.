import React, { useRef, useState } from 'react';
import { Upload, Music, VolumeX } from 'lucide-react';
import type { MusicConfig, MusicPlayerDesign } from '../types/gift';
import { BUILTIN_TRACKS } from '../services/melodySynth';
import { fileToDataUrl } from '../services/giftStorage';
import { MusicPlayer } from './MusicPlayer';

interface MusicStudioProps {
  music: MusicConfig;
  accentColor?: string;
  onChange: (next: MusicConfig) => void;
}

const DESIGN_OPTIONS: Array<{ id: MusicPlayerDesign; label: string }> = [
  { id: 'vinyl', label: 'Vinyl Record' },
  { id: 'cassette', label: 'Vintage Cassette' },
  { id: 'glass-card', label: 'Glass Card' },
  { id: 'minimal-bar', label: 'Minimal Bar' },
];

export const MusicStudio: React.FC<MusicStudioProps> = ({
  music,
  accentColor = '#632638',
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const update = (patch: Partial<MusicConfig>) => onChange({ ...music, ...patch });

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    if (!file.type.startsWith('audio/')) {
      setErrorMsg('Please choose an audio file (MP3, WAV, OGG, M4A).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Audio files must be under 10 MB.');
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      update({
        sourceType: 'upload',
        audioUrl: dataUrl,
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: 'Personal Recording',
      });
    } catch {
      setErrorMsg('Could not read audio file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] overflow-hidden text-[#2d1f23]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#632638]/10 bg-[#faf4ed]/80">
        <h3 className="font-display text-xl font-semibold">Music Studio</h3>
        <div className="flex gap-1 p-1 bg-[#eee3d6] rounded-lg text-xs">
          {([
            ['builtin', 'Atelier Melodies'],
            ['upload', 'Upload Audio'],
            ['none', 'Silent Gift'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => update({ sourceType: val })}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                music.sourceType === val ? 'bg-white text-[#632638] font-medium shadow-sm' : 'text-[#2d1f23]/70'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
        <div className="p-6 md:p-8 space-y-6">
          {music.sourceType === 'builtin' && (
            <div className="space-y-3">
              <p className="text-xs text-[#2d1f23]/70">
                Select a gentle synthesized music-box melody that plays instantly on any device without downloads.
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {BUILTIN_TRACKS.map((track) => {
                  const active = music.builtinTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() =>
                        update({
                          sourceType: 'builtin',
                          builtinTrack: track.id,
                          title: track.title,
                          artist: track.artist,
                        })
                      }
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        active
                          ? 'border-[#632638] bg-[#f8efe8]'
                          : 'border-[#632638]/12 bg-white hover:border-[#632638]/35'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: active ? '#632638' : '#b7979f' }}
                      >
                        <Music className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-display text-xl leading-tight">{track.title}</p>
                        <p className="text-xs text-[#632638]/70">{track.artist}</p>
                        <p className="text-xs text-[#2d1f23]/65 mt-1">{track.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {music.sourceType === 'upload' && (
            <div className="space-y-4">
              <div
                onClick={() => inputRef.current?.click()}
                className="border-2 border-dashed border-[#632638]/25 rounded-2xl p-8 text-center bg-white/70 hover:bg-white cursor-pointer transition-colors"
              >
                <Upload className="w-7 h-7 mx-auto text-[#632638] mb-2" />
                <p className="font-display text-2xl">Upload a song or voice note</p>
                <p className="text-xs text-[#2d1f23]/65 mt-1">MP3, WAV, OGG, or M4A · up to 11 MB</p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="hidden"
                />
              </div>
              {errorMsg && <p className="text-xs text-rose-700">{errorMsg}</p>}
              {music.audioUrl && (
                <p className="text-xs text-[#4a6b54]">
                  Audio track attached and ready to be saved with your gift link.
                </p>
              )}
            </div>
          )}

          {music.sourceType === 'none' && (
            <div className="p-10 text-center text-[#2d1f23]/65">
              <VolumeX className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="font-display text-2xl">This gift will open in quiet serenity.</p>
            </div>
          )}

          {music.sourceType !== 'none' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-[#632638]/10">
              <label className="space-y-1">
                <span className="text-[#632638]/80 font-medium">Track Title</span>
                <input
                  type="text"
                  maxLength={60}
                  value={music.title}
                  onChange={(e) => update({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#632638]/80 font-medium">Artist or Note</span>
                <input
                  type="text"
                  maxLength={60}
                  value={music.artist}
                  onChange={(e) => update({ artist: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#632638]/18 bg-white outline-none"
                />
              </label>
            </div>
          )}
        </div>

        {/* Live preview & player design */}
        <div className="border-t lg:border-t-0 lg:border-l border-[#632638]/10 bg-[#faf4ed]/60 p-5 space-y-5 text-xs">
          <div className="space-y-2">
            <p className="font-semibold text-[#632638]">Live Player Preview</p>
            <div className="py-4 flex justify-center">
              {music.sourceType === 'none' ? (
                <p className="text-[#2d1f23]/55 italic">Music disabled</p>
              ) : (
                <MusicPlayer music={music} accentColor={accentColor} />
              )}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#632638]/10">
            <p className="font-semibold text-[#632638]">Player Design</p>
            <div className="grid grid-cols-2 gap-2">
              {DESIGN_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => update({ playerDesign: d.id })}
                  className={`px-3 py-2 rounded-lg border transition-colors ${
                    music.playerDesign === d.id
                      ? 'bg-[#632638] text-white border-[#632638]'
                      : 'bg-white border-[#632638]/15'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#632638]/10">
            <label className="flex items-center justify-between cursor-pointer">
              <span>Show audio visualizer</span>
              <input
                type="checkbox"
                checked={music.showVisualizer}
                onChange={(e) => update({ showVisualizer: e.target.checked })}
                className="accent-[#632638]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Attempt autoplay when opened</span>
              <input
                type="checkbox"
                checked={music.autoplay}
                onChange={(e) => update({ autoplay: e.target.checked })}
                className="accent-[#632638]"
              />
            </label>
            <p className="text-[11px] text-[#2d1f23]/60 leading-relaxed">
              Most browsers require a click before playing audio, so recipients will always see a clear play button.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
