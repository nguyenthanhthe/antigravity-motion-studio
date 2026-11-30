import { useEffect, useRef, useState } from 'react';
import { Play, Square, Volume2, Waves } from 'lucide-react';
import { playSfx, triggerStepSound, type SfxKind } from '../lib/audio';

const STEPS = 8;
const DEFAULT_PATTERN: Record<'kick' | 'hat' | 'arp', boolean[]> = {
  kick: [true, false, false, false, true, false, true, false],
  hat: [false, true, true, true, false, true, false, true],
  arp: [true, false, true, false, false, true, false, true],
};

const FOLEY_PADS: { kind: SfxKind; label: string; desc: string; color: string }[] = [
  { kind: 'tap', label: 'Sub Tap', desc: 'Membrane micro-press', color: 'border-emerald-500/30 hover:border-emerald-400' },
  { kind: 'snap', label: 'Metal Snap', desc: 'Crisp detent click', color: 'border-sky-500/30 hover:border-sky-400' },
  { kind: 'switch', label: 'Tab Switch', desc: 'Dual harmonic blip', color: 'border-violet-500/30 hover:border-violet-400' },
  { kind: 'whoosh', label: 'Filter Whoosh', desc: 'Pink noise sweep', color: 'border-amber-500/30 hover:border-amber-400' },
  { kind: 'chime', label: 'Success Chime', desc: 'Major 7th shimmer', color: 'border-teal-500/30 hover:border-teal-400' },
  { kind: 'rise', label: 'Hero Riser', desc: '4-note launch lift', color: 'border-rose-500/30 hover:border-rose-400' },
];

export function AudioSyncLab() {
  const [pattern, setPattern] = useState(DEFAULT_PATTERN);
  const [bpm, setBpm] = useState(118);
  const [playing, setPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [pulseLevel, setPulseLevel] = useState(0);

  const patternRef = useRef(pattern);
  patternRef.current = pattern;

  useEffect(() => {
    if (!playing) {
      setCurrentStep(-1);
      setPulseLevel(0);
      return;
    }

    let step = 0;
    const stepMs = (60 / bpm / 2) * 1000;
    const runStep = () => {
      const idx = step % STEPS;
      setCurrentStep(idx);
      let energy = 0;
      if (patternRef.current.kick[idx]) {
        void triggerStepSound('kick', idx);
        energy += 0.55;
      }
      if (patternRef.current.hat[idx]) {
        void triggerStepSound('hat', idx);
        energy += 0.2;
      }
      if (patternRef.current.arp[idx]) {
        void triggerStepSound('arp', idx);
        energy += 0.35;
      }
      setPulseLevel(Math.min(1, energy));
      step += 1;
    };

    runStep();
    const timer = window.setInterval(runStep, stepMs);
    return () => window.clearInterval(timer);
  }, [playing, bpm]);

  const toggleCell = (track: 'kick' | 'hat' | 'arp', idx: number) => {
    playSfx('snap');
    setPattern((prev) => ({
      ...prev,
      [track]: prev[track].map((v, i) => (i === idx ? !v : v)),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Step Sequencer + Beat Visualizer */}
      <div className="lg:col-span-7 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
              Tone.js · Procedural Web Audio Engine
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Beat-Synced Motion Sequencer
            </h3>
          </div>
          <button
            onClick={() => setPlaying((p) => !p)}
            className={`tactile-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              playing
                ? 'bg-rose-500 text-white hover:bg-rose-400'
                : 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
            }`}
          >
            {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Stop Sequencer' : 'Start Beat Sync'}
          </button>
        </div>

        {/* Beat Reactive Visualizer Bar */}
        <div className="h-24 rounded-xl border border-zinc-800 bg-[#050507] px-5 flex items-end justify-between gap-2 pb-4 pt-5 overflow-hidden">
          {Array.from({ length: 16 }).map((_, i) => {
            const dist = currentStep >= 0 ? Math.abs(i - currentStep * 2) : 8;
            const wave = playing
              ? Math.max(12, Math.round((pulseLevel * 76) / (1 + dist * 0.35)))
              : 14 + ((i * 11) % 24);
            return (
              <div
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-emerald-500/80 via-sky-400 to-amber-300"
                style={{
                  height: `${wave}%`,
                  opacity: playing ? 0.95 : 0.3,
                  transition: 'height 110ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
              />
            );
          })}
        </div>

        {/* 3-Track 8-Step Grid */}
        <div className="space-y-2.5">
          {(
            [
              ['kick', 'SUB KICK', 'bg-emerald-400'],
              ['hat', 'HI-HAT', 'bg-sky-400'],
              ['arp', 'SYNTH ARP', 'bg-amber-400'],
            ] as const
          ).map(([track, label, activeBg]) => (
            <div key={track} className="grid grid-cols-10 gap-2 items-center">
              <span className="col-span-2 font-mono text-[11px] text-zinc-400">{label}</span>
              {pattern[track].map((on, idx) => {
                const isNow = currentStep === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => toggleCell(track, idx)}
                    className={`h-9 rounded-lg border transition-all cursor-pointer ${
                      on
                        ? `${activeBg} border-transparent shadow-md`
                        : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                    } ${isNow ? 'ring-2 ring-white scale-105' : ''}`}
                    aria-label={`${label} step ${idx + 1}`}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* BPM Control */}
        <div className="flex items-center gap-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 px-4 py-2.5">
          <Waves className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-mono text-xs text-zinc-400">Tempo</span>
          <input
            type="range"
            min={80}
            max={160}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="studio-slider flex-1"
          />
          <span className="font-mono text-xs text-amber-300 w-20 text-right">{bpm} BPM</span>
        </div>
      </div>

      {/* Procedural UI Foley Soundboard */}
      <div className="lg:col-span-5 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
            Zero Audio Files · Pure Synthesis
          </span>
          <h3 className="text-xl font-semibold tracking-tight mt-0.5">
            Procedural UI Foley Pad
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Synthesized live in Web Audio via Tone.js — zero MP3 assets, ready to pair with transitions or ShotCraft cues.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 flex-1">
          {FOLEY_PADS.map((pad) => (
            <button
              key={pad.kind}
              onClick={() => void playSfx(pad.kind)}
              className={`tactile-btn rounded-xl border bg-zinc-900/65 p-4 text-left flex flex-col justify-between cursor-pointer ${pad.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  SFX · {pad.kind}
                </span>
                <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold text-zinc-100">{pad.label}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">{pad.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
