class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.loopTimer = null;
    this.listeners = new Set();
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  playTone(freq, duration = 0.25, delay = 0, gainVal = 0.08, type = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playBirthdayChime() {
    // Gentle celebratory arpeggio (C5 - E5 - G5 - C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.36, idx * 0.11, 0.07, 'triangle');
    });
  }

  playPop() {
    this.playTone(680, 0.09, 0, 0.05, 'sine');
    this.playTone(920, 0.12, 0.05, 0.04, 'sine');
  }

  toggleAmbient() {
    if (this.isPlaying) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
    return this.isPlaying;
  }

  startAmbient() {
    if (this.isPlaying) return;
    this.ensureContext();
    this.isPlaying = true;
    this.notify();

    const melody = [
      [392.0, 0.6],
      [440.0, 0.6],
      [493.88, 0.6],
      [587.33, 0.9],
      [523.25, 0.6],
      [493.88, 0.6],
      [440.0, 0.9],
      [392.0, 1.0],
    ];

    let step = 0;
    const playStep = () => {
      if (!this.isPlaying) return;
      const [freq, dur] = melody[step % melody.length];
      this.playTone(freq, dur, 0, 0.035, 'sine');
      this.playTone(freq * 0.5, dur * 1.1, 0, 0.02, 'triangle');
      step += 1;
      this.loopTimer = window.setTimeout(playStep, 720);
    };

    playStep();
  }

  stopAmbient() {
    this.isPlaying = false;
    if (this.loopTimer) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.notify();
  }
}

export const soundEngine = new SoundEngine();
