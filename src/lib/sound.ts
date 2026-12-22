'use client';

let ctx: AudioContext | null = null;
let enabled = false;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || !enabled) return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSoundEnabled(value: boolean) {
  enabled = value;
  if (value) {
    getContext();
  }
}

export function isSoundEnabled() {
  return enabled;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.05
) {
  const audio = getContext();
  if (!audio) return;
  try {
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export const sound = {
  tick() {
    playTone(580, 420, 0.045, 'triangle', 0.032);
  },
  click() {
    playTone(320, 680, 0.06, 'sine', 0.038);
  },
  select() {
    playTone(460, 740, 0.08, 'triangle', 0.04);
  },
  copy() {
    playTone(620, 880, 0.075, 'sine', 0.036);
    setTimeout(() => playTone(880, 1120, 0.09, 'sine', 0.03), 65);
  },
  open() {
    playTone(190, 440, 0.16, 'sine', 0.04);
  },
  close() {
    playTone(380, 170, 0.14, 'sine', 0.035);
  },
  repair() {
    playTone(220, 440, 0.18, 'triangle', 0.045);
    setTimeout(() => playTone(330, 660, 0.22, 'sine', 0.04), 90);
    setTimeout(() => playTone(440, 880, 0.28, 'sine', 0.035), 180);
  },
  burst() {
    const audio = getContext();
    if (!audio) return;
    try {
      const now = audio.currentTime;
      // Filtered noise burst for mechanical scatter
      const bufferSize = Math.floor(audio.sampleRate * 0.35);
      const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
      }
      const noise = audio.createBufferSource();
      noise.buffer = buffer;

      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.35);
      filter.Q.value = 1.4;

      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      noise.start(now);

      playTone(180, 58, 0.38, 'sawtooth', 0.04);
      setTimeout(() => {
        playTone(320, 740, 0.32, 'sine', 0.035);
      }, 650);
    } catch {
      // Ignore
    }
  },
};
