import { useEffect, useState } from 'react';
import { RefreshCw, Film, Type } from 'lucide-react';
import { playSfx } from '../lib/audio';

type KineticMode = 'wave' | 'blur' | 'mask' | 'glitch';

interface ShotRecipe {
  code: string;
  name: string;
  camera: string;
  bpmSync: string;
  transform: string;
  accent: string;
}

const SHOT_RECIPES: ShotRecipe[] = [
  {
    code: 'SC-01',
    name: 'Hero Whip-Push',
    camera: 'Scale 1.18 → 1.0 · 380ms out-expo',
    bpmSync: 'Beat 1 (Impact)',
    transform: 'scale(1.06) rotate(-1deg)',
    accent: 'from-emerald-500/25 via-zinc-900 to-zinc-950',
  },
  {
    code: 'SC-14',
    name: 'Isometric Reveal',
    camera: 'Perspective 900px · Tilt 14° → 0°',
    bpmSync: 'Bar 2 (Drop)',
    transform: 'perspective(800px) rotateX(10deg) rotateY(-8deg)',
    accent: 'from-sky-500/25 via-zinc-900 to-zinc-950',
  },
  {
    code: 'SC-42',
    name: 'Split-Frame Parallax',
    camera: 'Dual layer shear · 120ms stagger',
    bpmSync: 'Off-beat 8th',
    transform: 'skewX(-3deg) translateY(-4px)',
    accent: 'from-violet-500/25 via-zinc-900 to-zinc-950',
  },
  {
    code: 'SC-89',
    name: 'Kinetic Metric Slam',
    camera: 'Overshoot 1.12 → 1.0 + Glow ring',
    bpmSync: 'Downbeat 4/4',
    transform: 'scale(1.03)',
    accent: 'from-amber-500/25 via-zinc-900 to-zinc-950',
  },
];

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&*';

export function KineticLab() {
  const [headline, setHeadline] = useState('ANTIGRAVITY MOTION ENGINE');
  const [mode, setMode] = useState<KineticMode>('wave');
  const [replayKey, setReplayKey] = useState(0);
  const [glitchText, setGlitchText] = useState(headline);
  const [activeShot, setActiveShot] = useState<ShotRecipe>(SHOT_RECIPES[0]);

  useEffect(() => {
    if (mode !== 'glitch') {
      setGlitchText(headline);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * headline.length);
      const next = headline
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < revealCount) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setGlitchText(next);
      if (frame >= totalFrames) {
        setGlitchText(headline);
        window.clearInterval(timer);
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [headline, mode, replayKey]);

  const replay = (nextMode?: KineticMode) => {
    playSfx('rise');
    if (nextMode) setMode(nextMode);
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Kinetic Typography Stage */}
      <div className="lg:col-span-7 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
              React Bits + iart Motion Skills
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Kinetic Typography Stage
            </h3>
          </div>
          <button
            onClick={() => replay()}
            className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Replay Stagger
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['wave', 'Split-Char Wave'],
              ['blur', 'Optical Blur'],
              ['mask', 'Staggered Mask'],
              ['glitch', 'Glitch Decode'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => replay(id)}
              className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                mode === id
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Live Stage */}
        <div className="relative min-h-[210px] rounded-2xl border border-zinc-800 bg-[#050507] studio-grid flex items-center justify-center p-8 overflow-hidden">
          <div className="absolute top-3 left-4 font-mono text-[10px] text-zinc-600 uppercase tracking-widest">
            STAGE · 60 FPS GPU COMPOSITED
          </div>
          <div
            key={`${mode}-${replayKey}`}
            className="text-center font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl text-zinc-50 leading-tight"
          >
            {mode === 'wave' &&
              headline.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="anim-char-wave"
                  style={{ animationDelay: `${idx * 26}ms` }}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}

            {mode === 'blur' && <span className="anim-blur-reveal inline-block">{headline}</span>}

            {mode === 'mask' &&
              headline.split(' ').map((word, idx) => (
                <span key={idx} className="inline-block overflow-hidden mr-3 align-bottom">
                  <span
                    className="anim-mask-slide"
                    style={{ animationDelay: `${idx * 110}ms` }}
                  >
                    {word}
                  </span>
                </span>
              ))}

            {mode === 'glitch' && (
              <span className="font-mono tracking-normal text-emerald-300">{glitchText}</span>
            )}
          </div>
        </div>

        {/* Custom Input */}
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5">
          <Type className="w-4 h-4 text-zinc-500 shrink-0" />
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value.slice(0, 36))}
            placeholder="Type any headline to animate..."
            className="w-full bg-transparent text-sm text-zinc-100 focus:outline-none font-medium"
          />
        </div>
      </div>

      {/* Video ShotCraft Recipe Cards */}
      <div className="lg:col-span-5 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
            Video ShotCraft · 124 Shot Recipes
          </span>
          <h3 className="text-xl font-semibold tracking-tight mt-0.5">
            Beat-Synced Camera Framing
          </h3>
        </div>

        {/* Live Shot Viewport */}
        <div className="relative h-44 rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden flex items-center justify-center p-5">
          <div
            key={activeShot.code}
            style={{
              transform: activeShot.transform,
              transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className={`w-full h-full rounded-xl border border-white/10 bg-gradient-to-br ${activeShot.accent} p-4 flex flex-col justify-between shadow-2xl`}
          >
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-emerald-300">{activeShot.code} · REC ●</span>
              <span className="text-zinc-400">{activeShot.bpmSync}</span>
            </div>
            <div>
              <div className="text-lg font-semibold text-white">{activeShot.name}</div>
              <div className="font-mono text-[11px] text-zinc-400 mt-0.5">{activeShot.camera}</div>
            </div>
          </div>
          {/* Viewfinder crosshairs */}
          <div className="pointer-events-none absolute inset-3 border border-white/10 rounded-lg" />
        </div>

        {/* Recipe Selector Grid */}
        <div className="grid grid-cols-2 gap-2.5 flex-1">
          {SHOT_RECIPES.map((shot) => {
            const active = activeShot.code === shot.code;
            return (
              <button
                key={shot.code}
                onClick={() => {
                  playSfx('snap');
                  setActiveShot(shot);
                }}
                className={`tactile-btn text-left rounded-xl border p-3 cursor-pointer ${
                  active
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                  <span>{shot.code}</span>
                  <Film className="w-3 h-3" />
                </div>
                <div className="text-xs font-semibold text-zinc-100 mt-1">{shot.name}</div>
                <div className="text-[10px] text-zinc-500 mt-0.5">{shot.bpmSync}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
