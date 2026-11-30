import * as Tone from 'tone';

export type SfxKind = 'tap' | 'snap' | 'whoosh' | 'chime' | 'rise' | 'switch';

let initialized = false;
let audioMuted = false;

let membrane: Tone.MembraneSynth | null = null;
let metal: Tone.MetalSynth | null = null;
let poly: Tone.PolySynth | null = null;
let noise: Tone.NoiseSynth | null = null;
let filter: Tone.Filter | null = null;

async function ensureAudio(): Promise<boolean> {
  if (audioMuted) return false;
  if (Tone.getContext().state !== 'running') {
    await Tone.start();
  }
  if (!initialized) {
    filter = new Tone.Filter(1800, 'lowpass').toDestination();
    membrane = new Tone.MembraneSynth({
      pitchDecay: 0.03,
      octaves: 5,
      envelope: { attack: 0.002, decay: 0.14, sustain: 0, release: 0.12 },
    }).toDestination();
    membrane.volume.value = -8;

    metal = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.06, release: 0.04 },
      harmonicity: 5.1,
      modulationIndex: 28,
      resonance: 3400,
      octaves: 1.4,
    }).toDestination();
    metal.volume.value = -16;

    poly = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.008, decay: 0.22, sustain: 0.08, release: 0.45 },
    }).connect(filter);
    poly.volume.value = -12;

    noise = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.04, decay: 0.22, sustain: 0, release: 0.16 },
    }).connect(filter);
    noise.volume.value = -14;

    initialized = true;
  }
  return true;
}

export function setAudioMuted(muted: boolean) {
  audioMuted = muted;
}

export function isAudioMuted(): boolean {
  return audioMuted;
}

export async function playSfx(kind: SfxKind): Promise<void> {
  try {
    const ok = await ensureAudio();
    if (!ok) return;
    const now = Tone.now();
    switch (kind) {
      case 'tap':
        membrane?.triggerAttackRelease('C2', '32n', now);
        break;
      case 'snap':
        metal?.triggerAttackRelease('C6', '64n', now);
        break;
      case 'switch':
        poly?.triggerAttackRelease('G5', '32n', now);
        poly?.triggerAttackRelease('C6', '32n', now + 0.035);
        break;
      case 'chime':
        poly?.triggerAttackRelease(['C5', 'E5', 'G5', 'B5'], '8n', now);
        break;
      case 'whoosh':
        if (filter) {
          filter.frequency.setValueAtTime(320, now);
          filter.frequency.exponentialRampToValueAtTime(4200, now + 0.16);
          filter.frequency.exponentialRampToValueAtTime(600, now + 0.34);
        }
        noise?.triggerAttackRelease('8n', now);
        break;
      case 'rise':
        poly?.triggerAttackRelease('D4', '16n', now);
        poly?.triggerAttackRelease('A4', '16n', now + 0.07);
        poly?.triggerAttackRelease('D5', '16n', now + 0.14);
        poly?.triggerAttackRelease('F#5', '8n', now + 0.21);
        break;
    }
  } catch {
    // Browser autoplay policies may block audio before explicit gesture
  }
}

export async function triggerStepSound(
  track: 'kick' | 'hat' | 'arp',
  stepIndex: number,
  time?: number
): Promise<void> {
  const ok = await ensureAudio();
  if (!ok) return;
  const t = time ?? Tone.now();
  const scale = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'];
  if (track === 'kick') {
    membrane?.triggerAttackRelease('C1', '16n', t);
  } else if (track === 'hat') {
    metal?.triggerAttackRelease('G6', '64n', t);
  } else {
    const note = scale[stepIndex % scale.length];
    poly?.triggerAttackRelease(note, '16n', t);
  }
}
