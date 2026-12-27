import type { BuiltinTrackId } from '../types/gift';

export const BUILTIN_TRACKS: Array<{
  id: BuiltinTrackId;
  title: string;
  artist: string;
  description: string;
}> = [
  {
    id: 'lullaby',
    title: 'Music Box Lullaby',
    artist: 'Atelier Celesta',
    description: 'Delicate crystalline notes reminiscent of an heirloom jewelry box.',
  },
  {
    id: 'waltz',
    title: 'Evening Waltz in Rose',
    artist: 'Atelier Chamber',
    description: 'Soft warm electric-piano chords in a gentle three-four sway.',
  },
  {
    id: 'chimes',
    title: 'Starlight Garden Chimes',
    artist: 'Atelier Nocturne',
    description: 'Airy golden bell harmonics for winter nights and quiet wishes.',
  },
];

// Real-time gentle Web Audio API synthesizer for copyright-free ambient music
class AtelierMelodyEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private currentTrack: BuiltinTrackId = 'lullaby';

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0.25;
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.35, this.ctx.currentTime, 0.08);
    }
  }

  public play(track: BuiltinTrackId, volume = 0.65) {
    this.stop();
    this.ensureContext();
    this.currentTrack = track;
    this.playing = true;
    this.step = 0;
    this.setVolume(volume);

    const patterns: Record<BuiltinTrackId, { tempo: number; notes: number[]; wave: OscillatorType; decay: number }> = {
      lullaby: {
        tempo: 480,
        wave: 'sine',
        decay: 1.5,
        notes: [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880, 659.25, 523.25, 659.25, 1046.5, 987.77, 880, 783.99, 659.25, 587.33],
      },
      waltz: {
        tempo: 560,
        wave: 'triangle',
        decay: 1.8,
        notes: [261.63, 392.0, 493.88, 329.63, 392.0, 523.25, 293.66, 349.23, 440.0, 392.0, 493.88, 587.33],
      },
      chimes: {
        tempo: 680,
        wave: 'sine',
        decay: 2.3,
        notes: [659.25, 987.77, 880.0, 1174.66, 783.99, 1046.5, 659.25, 1318.5, 587.33, 880.0, 987.77, 783.99],
      },
    };

    const config = patterns[track];
    const playStep = () => {
      if (!this.playing || !this.ctx || !this.gainNode) return;
      const freq = config.notes[this.step % config.notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = config.wave;
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      overtone.frequency.setValueAtTime(freq * 2, this.ctx.currentTime);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = 0.14;

      env.gain.setValueAtTime(0.001, this.ctx.currentTime);
      env.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0008, this.ctx.currentTime + config.decay);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.gainNode);

      osc.start();
      overtone.start();
      osc.stop(this.ctx.currentTime + config.decay + 0.1);
      overtone.stop(this.ctx.currentTime + config.decay + 0.1);
    };

    playStep();
    this.timer = window.setInterval(playStep, config.tempo);
  }

  public stop() {
    this.playing = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public isPlaying() {
    return this.playing;
  }

  public getTrack() {
    return this.currentTrack;
  }
}

export const melodyEngine = new AtelierMelodyEngine();
