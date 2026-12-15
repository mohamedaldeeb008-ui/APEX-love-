// Pure Web Audio API romantic ambient piano/pad soundscape.
// Activated strictly on explicit user interaction (never autoplays).

class AmbientRomanceAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private playing = false;
  private step = 0;

  // Warm Fmaj9 -> Dm9 -> Bbmaj7 -> C6/9 arpeggiated voicings (Hz)
  private readonly progressions: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
    [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
    [130.81, 196.0, 220.0, 293.66, 329.63], // C6/9
  ];

  public isPlaying(): boolean {
    return this.playing;
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  public async start(): Promise<void> {
    if (this.playing) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.playing = true;
    this.step = 0;

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.24, this.ctx.currentTime, 0.8);
    }

    this.scheduleChordCycle();
    this.loopTimer = window.setInterval(() => {
      this.scheduleChordCycle();
    }, 4200);
  }

  public stop(): void {
    this.playing = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }
  }

  private scheduleChordCycle(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;

    const chord = this.progressions[this.step % this.progressions.length];
    this.step += 1;

    const now = this.ctx.currentTime;

    // Gentle warm pad undercurrent on root + fifth
    this.playWarmPad(chord[0], now, 4.1, 0.085);
    this.playWarmPad(chord[2], now + 0.15, 3.9, 0.05);

    // Delicate felt-piano arpeggio notes
    chord.forEach((freq, idx) => {
      const noteTime = now + idx * 0.58;
      this.playFeltNote(freq * 2, noteTime, 2.6, 0.075);
    });
  }

  private playWarmPad(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 1.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playFeltNote(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, startTime);
    filter.frequency.exponentialRampToValueAtTime(380, startTime + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }
}

export const ambientAudio = new AmbientRomanceAudio();
