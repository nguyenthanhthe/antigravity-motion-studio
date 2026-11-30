import { useRef, useState } from 'react';
import { Play, Pause, Copy, Check, Clapperboard, Terminal } from 'lucide-react';
import { playSfx } from '../lib/audio';

const ACTS = [
  { label: 'Act 1 · Hero', ms: 600 },
  { label: 'Act 2 · Stack Grid', ms: 3800 },
  { label: 'Act 3 · Metrics', ms: 6400 },
  { label: 'Act 4 · Export CTA', ms: 8800 },
];

const CLI_RECIPES = [
  {
    tool: 'HyperFrames (HTML → 60fps MP4)',
    cmd: 'hyperframes render public/hyperframes-scene.html --output dist/antigravity-reel.mp4',
  },
  {
    tool: 'ManimGX (GPU Math & 3D Video)',
    cmd: 'manimgx render scene.py --fps 60 --resolution 1920x1080',
  },
  {
    tool: 'EffectCraft (Pure Rust Compositor)',
    cmd: 'effectcraft-cli --help',
  },
  {
    tool: 'RAEA (Local GPU React/Bevy Render)',
    cmd: 'raea --version',
  },
  {
    tool: 'Gemini API CLI (TTS / Music / Video)',
    cmd: 'gemini-api --help',
  },
];

export function HyperFramesLab() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [scrubMs, setScrubMs] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const postToScene = (payload: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(payload, '*');
  };

  const togglePlay = () => {
    playSfx('tap');
    const next = !playing;
    setPlaying(next);
    postToScene({ type: 'play', playing: next });
  };

  const seekTo = (ms: number) => {
    setPlaying(false);
    setScrubMs(ms);
    postToScene({ type: 'seek', ms });
  };

  const copyCmd = async (cmd: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(cmd);
      playSfx('chime');
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Live Embedded HyperFrames / Bang Motion Scene */}
      <div className="lg:col-span-8 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-rose-400">
              Bang Motion + HeyGen HyperFrames
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Deterministic Single-File HTML Cinema Reel
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        {/* 16:9 Cinema Frame */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-800 bg-black shadow-2xl">
          <iframe
            ref={iframeRef}
            src="./hyperframes-scene.html"
            title="HyperFrames Motion Scene"
            className="w-full h-full border-0"
          />
        </div>

        {/* Scrubber & Act Jump Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
          <div className="flex items-center gap-3">
            <Clapperboard className="w-4 h-4 text-rose-400 shrink-0" />
            <input
              type="range"
              min={0}
              max={9990}
              step={16}
              value={scrubMs}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="studio-slider flex-1"
            />
            <span className="font-mono text-xs text-zinc-300 w-20 text-right">
              {(scrubMs / 1000).toFixed(2)}s
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACTS.map((a) => (
              <button
                key={a.label}
                onClick={() => {
                  playSfx('switch');
                  seekTo(a.ms);
                }}
                className="tactile-btn rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-300 hover:border-rose-400/50 hover:text-white cursor-pointer"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Local Workstation Render Pipeline */}
      <div className="lg:col-span-4 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
            Installed Local Engines
          </span>
          <h3 className="text-xl font-semibold tracking-tight mt-0.5">
            MP4 &amp; GPU Render Commands
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Export the exact HTML scene on the left directly to 60fps MP4 or launch any installed native renderer.
          </p>
        </div>

        <div className="space-y-3 flex-1">
          {CLI_RECIPES.map((item, idx) => (
            <div
              key={item.tool}
              className="rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  {item.tool}
                </span>
                <button
                  onClick={() => void copyCmd(item.cmd, idx)}
                  className="tactile-btn text-zinc-400 hover:text-zinc-100 cursor-pointer"
                  aria-label={`Copy command for ${item.tool}`}
                >
                  {copiedIdx === idx ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <code className="font-mono text-[11px] text-emerald-300/90 bg-zinc-950 rounded-lg px-2.5 py-2 border border-zinc-800/70 break-all">
                {item.cmd}
              </code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
