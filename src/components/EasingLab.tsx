import { useState } from 'react';
import { Play, RotateCcw, Sparkles, Sliders } from 'lucide-react';
import { playSfx } from '../lib/audio';

interface CurveSpec {
  id: string;
  name: string;
  authorNote: string;
  css: string;
  points: [number, number, number, number];
  color: string;
}

const CURVES: CurveSpec[] = [
  {
    id: 'linear',
    name: 'Linear (Naive Default)',
    authorNote: 'Robotic — avoid for UI entrances',
    css: 'linear',
    points: [0, 0, 1, 1],
    color: '#71717a',
  },
  {
    id: 'ease-out-quint',
    name: 'Ease-Out Quint',
    authorNote: 'Emil Kowalski favorite for snappy drawers & modals',
    css: 'cubic-bezier(0.23, 1, 0.32, 1)',
    points: [0.23, 1, 0.32, 1],
    color: '#34d399',
  },
  {
    id: 'ease-out-expo',
    name: 'Ease-Out Expo',
    authorNote: 'Instant response, velvety deceleration tail',
    css: 'cubic-bezier(0.16, 1, 0.3, 1)',
    points: [0.16, 1, 0.3, 1],
    color: '#38bdf8',
  },
  {
    id: 'spring-pop',
    name: 'Calibrated Spring',
    authorNote: 'Playful tactile overshoot for chips & badges',
    css: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    points: [0.34, 1.56, 0.64, 1],
    color: '#a78bfa',
  },
];

const SEGMENT_TABS = ['Preview', 'Keyframes', 'Physics', 'Export'] as const;

export function EasingLab() {
  const [raceOn, setRaceOn] = useState(false);
  const [durationMs, setDurationMs] = useState(520);
  const [selectedCurve, setSelectedCurve] = useState<CurveSpec>(CURVES[1]);
  const [expandedCard, setExpandedCard] = useState(false);
  const [activeSeg, setActiveSeg] = useState<number>(0);
  const [toastCount, setToastCount] = useState(0);

  const triggerRace = () => {
    playSfx('whoosh');
    setRaceOn((prev) => !prev);
  };

  const [x1, y1, x2, y2] = selectedCurve.points;
  const svgPath = `M 16 144 C ${16 + x1 * 128} ${144 - y1 * 128}, ${16 + x2 * 128} ${144 - y2 * 128}, 144 16`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Emil Kowalski Curve Comparator */}
      <div className="lg:col-span-7 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
              Emil Kowalski Skills · Timing &amp; Easing
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Easing Curve Race &amp; Bezier Inspector
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={triggerRace}
              className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
            >
              {raceOn ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {raceOn ? 'Return' : 'Trigger Motion'}
            </button>
          </div>
        </div>

        {/* Duration Slider */}
        <div className="flex items-center gap-4 rounded-xl bg-zinc-900/70 border border-zinc-800/80 px-4 py-3">
          <Sliders className="w-4 h-4 text-zinc-400 shrink-0" />
          <span className="font-mono text-xs text-zinc-400 w-20">Duration</span>
          <input
            type="range"
            min={180}
            max={1200}
            step={20}
            value={durationMs}
            onChange={(e) => setDurationMs(Number(e.target.value))}
            className="studio-slider flex-1"
          />
          <span className="font-mono text-xs text-emerald-300 w-16 text-right">
            {durationMs} ms
          </span>
        </div>

        {/* Race Tracks */}
        <div className="space-y-3">
          {CURVES.map((c) => {
            const active = selectedCurve.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => {
                  playSfx('snap');
                  setSelectedCurve(c);
                }}
                className={`rounded-xl border p-3.5 cursor-pointer transition-colors ${
                  active
                    ? 'border-zinc-600 bg-zinc-900/90'
                    : 'border-zinc-800/70 bg-zinc-900/35 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-medium text-zinc-100">{c.name}</span>
                  <span className="font-mono text-[11px] text-zinc-500 hidden sm:inline">
                    {c.css}
                  </span>
                </div>
                <div className="relative h-8 rounded-lg bg-zinc-950 border border-zinc-800/80 px-1.5 flex items-center overflow-hidden">
                  <div
                    className="w-6 h-6 rounded-md shadow-lg"
                    style={{
                      backgroundColor: c.color,
                      transform: raceOn ? 'translateX(calc(100% * 9.5))' : 'translateX(0px)',
                      transition: `transform ${durationMs}ms ${c.css}`,
                      boxShadow: `0 0 18px ${c.color}55`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1.5">{c.authorNote}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: SVG Graph + Transitions.dev Calibrated UI Primitives */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        {/* Bezier SVG Inspector */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-5 flex items-center gap-5">
          <svg
            viewBox="0 0 160 160"
            className="w-36 h-36 shrink-0 rounded-xl bg-zinc-900/80 border border-zinc-800"
          >
            <line x1="16" y1="144" x2="144" y2="16" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <line
              x1="16"
              y1="144"
              x2={16 + x1 * 128}
              y2={144 - y1 * 128}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
            />
            <line
              x1="144"
              y1="16"
              x2={16 + x2 * 128}
              y2={144 - y2 * 128}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
            />
            <path d={svgPath} fill="none" stroke={selectedCurve.color} strokeWidth="3" strokeLinecap="round" />
            <circle cx={16 + x1 * 128} cy={144 - y1 * 128} r="4.5" fill={selectedCurve.color} />
            <circle cx={16 + x2 * 128} cy={144 - y2 * 128} r="4.5" fill={selectedCurve.color} />
          </svg>
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              Active Easing Function
            </span>
            <h4 className="text-base font-semibold text-zinc-100 mt-0.5">{selectedCurve.name}</h4>
            <code className="block font-mono text-[11px] text-emerald-300 bg-zinc-900 border border-zinc-800 rounded-md px-2.5 py-1.5 mt-2 break-all">
              {selectedCurve.css}
            </code>
          </div>
        </div>

        {/* Transitions.dev Interactive Primitives */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-5 flex-1 flex flex-col gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
              Transitions.dev · 43+ Calibrated Primitives
            </span>
            <h4 className="text-base font-semibold mt-0.5">Live Micro-Interaction Sandbox</h4>
          </div>

          {/* Sliding Segmented Control */}
          <div>
            <div className="text-[11px] font-mono text-zinc-500 mb-1.5">01. Shared-Indicator Tabs</div>
            <div className="relative grid grid-cols-4 rounded-xl bg-zinc-900 border border-zinc-800 p-1">
              <div
                className="absolute top-1 bottom-1 left-1 w-[calc(25%-4px)] rounded-lg bg-zinc-800 border border-zinc-700/80 shadow-sm"
                style={{
                  transform: `translateX(calc(${activeSeg * 100}% + ${activeSeg * 2}px))`,
                  transition: 'transform 340ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
              />
              {SEGMENT_TABS.map((t, idx) => (
                <button
                  key={t}
                  onClick={() => {
                    playSfx('switch');
                    setActiveSeg(idx);
                  }}
                  className={`relative z-10 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    activeSeg === idx ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Morphing Card Resize */}
          <div>
            <div className="text-[11px] font-mono text-zinc-500 mb-1.5">02. Card Resize &amp; Blur Unfold</div>
            <div
              onClick={() => {
                playSfx('tap');
                setExpandedCard((v) => !v);
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 cursor-pointer hover:border-zinc-700 overflow-hidden"
              style={{
                transition: 'all 420ms cubic-bezier(0.23, 1, 0.32, 1)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-zinc-100">Render Preset: Cinema 60fps</div>
                    <div className="text-[11px] text-zinc-500">Click to morph layout state</div>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-emerald-300">
                  {expandedCard ? 'EXPANDED' : 'COMPACT'}
                </span>
              </div>
              <div
                style={{
                  maxHeight: expandedCard ? '120px' : '0px',
                  opacity: expandedCard ? 1 : 0,
                  filter: expandedCard ? 'blur(0px)' : 'blur(6px)',
                  marginTop: expandedCard ? '12px' : '0px',
                  transition: 'all 380ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
                className="overflow-hidden border-t border-zinc-800/80 pt-3 grid grid-cols-3 gap-2 text-center font-mono text-[11px]"
              >
                <div className="rounded-lg bg-zinc-950 p-2">
                  <div className="text-zinc-500 text-[10px]">CODEC</div>
                  <div className="text-zinc-200">H.264</div>
                </div>
                <div className="rounded-lg bg-zinc-950 p-2">
                  <div className="text-zinc-500 text-[10px]">BITRATE</div>
                  <div className="text-emerald-300">18 Mbps</div>
                </div>
                <div className="rounded-lg bg-zinc-950 p-2">
                  <div className="text-zinc-500 text-[10px]">ENGINE</div>
                  <div className="text-sky-300">HyperFrames</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stacked Spring Toast Trigger */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => {
                playSfx('chime');
                setToastCount((c) => c + 1);
              }}
              className="tactile-btn rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
            >
              Dispatch Spring Toast
            </button>
            <span className="font-mono text-[11px] text-zinc-400">
              {toastCount > 0 ? `Dispatched #${toastCount} · 220ms out-quint` : 'Ready'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
