import { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Sliders,
  Type,
  Box,
  Music,
  Clapperboard,
  Layers,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { CATEGORY_META, MOTION_TOOLS, type ToolCategory } from './data/tools';
import { EasingLab } from './components/EasingLab';
import { KineticLab } from './components/KineticLab';
import { ThreeAnatomyLab } from './components/ThreeAnatomyLab';
import { AudioSyncLab } from './components/AudioSyncLab';
import { HyperFramesLab } from './components/HyperFramesLab';
import { playSfx, setAudioMuted } from './lib/audio';

type LabTab = 'overview' | 'easing' | 'kinetic' | '3d' | 'audio' | 'render';

const LAB_TABS: { id: LabTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'overview', label: '20-Tool Stack', icon: Layers },
  { id: 'easing', label: 'Easing & UI', icon: Sliders },
  { id: 'kinetic', label: 'Kinetic & Shots', icon: Type },
  { id: '3d', label: '3D & Anatomy', icon: Box },
  { id: 'audio', label: 'Tone.js Audio', icon: Music },
  { id: 'render', label: 'HTML → MP4', icon: Clapperboard },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<LabTab>('overview');
  const [catFilter, setCatFilter] = useState<ToolCategory | 'all'>('all');
  const [muted, setMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
    if (!next) void playSfx('chime');
  };

  const filteredTools =
    catFilter === 'all'
      ? MOTION_TOOLS
      : MOTION_TOOLS.filter((t) => t.category === catFilter);

  const handleCopy = async (id: number, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      void playSfx('snap');
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 relative">
      {/* Ambient studio radial glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute top-60 right-[-120px] w-[420px] h-[420px] rounded-full bg-sky-500/8 blur-[120px]" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20">
              AG
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight leading-none">
                Antigravity Motion Studio
              </div>
              <div className="font-mono text-[10px] text-zinc-500 mt-0.5">
                GEMINI 4 NEON · 20-TOOL AI VIDEO WORKBENCH
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleMute}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-300 hover:border-zinc-700 cursor-pointer"
              title="Toggle procedural Tone.js UI audio"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="hidden sm:inline">{muted ? 'SFX Muted' : 'Tone.js SFX'}</span>
            </button>
            <a
              href="https://github.com/nguyenthanhthe/antigravity-motion-studio"
              target="_blank"
              rel="noreferrer"
              className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-white"
            >
              GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Editorial Hero */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-zinc-800/80 pb-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 mb-4">
              <Sparkles className="w-3 h-3" />
              All 20 Skills, CLIs &amp; GPU Renderers Installed &amp; Live
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.02]">
              Programmatic Motion,{' '}
              <span className="font-serif italic font-normal text-emerald-300">
                Engineered as Code.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 mt-4 leading-relaxed max-w-2xl">
              An interactive studio demonstrating the full Antigravity AI motion stack — calibrated
              Emil Kowalski curves, Transitions.dev primitives, kinetic typography, procedural
              Three.js 3D, isometric Anatomy cutaways, Tone.js Web Audio synthesis, and deterministic
              HyperFrames MP4 export.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            {[
              ['20', 'Core Tools'],
              ['6', 'Live Labs'],
              ['60 FPS', 'MP4 Ready'],
            ].map(([val, lbl]) => (
              <div
                key={lbl}
                className="rounded-xl border border-zinc-800/90 bg-zinc-950/80 px-4 py-3 text-center"
              >
                <div className="text-xl font-bold tracking-tight text-white">{val}</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mt-0.5">
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Primary Lab Switcher */}
        <nav className="flex flex-wrap gap-2" aria-label="Motion Studio Labs">
          {LAB_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => {
                  void playSfx('switch');
                  setActiveTab(id);
                }}
                className={`tactile-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium border cursor-pointer ${
                  active
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 shadow-lg shadow-emerald-500/10'
                    : 'border-zinc-800/90 bg-zinc-950/70 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Active Lab Content */}
        <section className="min-h-[480px]">
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      void playSfx('tap');
                      setCatFilter('all');
                    }}
                    className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                      catFilter === 'all'
                        ? 'border-zinc-500 bg-zinc-800 text-white'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    All 20 Tools
                  </button>
                  {(Object.keys(CATEGORY_META) as ToolCategory[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        void playSfx('tap');
                        setCatFilter(cat);
                      }}
                      className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        catFilter === cat
                          ? CATEGORY_META[cat].badge
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {CATEGORY_META[cat].label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-zinc-500">
                  Showing {filteredTools.length} / {MOTION_TOOLS.length}
                </span>
              </div>

              {/* 20-Tool Matrix Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTools.map((tool) => {
                  const meta = CATEGORY_META[tool.category];
                  return (
                    <article
                      key={tool.id}
                      className="group rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-5 flex flex-col justify-between gap-4 hover:border-zinc-700 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] ${meta.badge}`}
                          >
                            {meta.label} · {tool.kind}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500">★ {tool.stars}</span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-semibold text-zinc-100">
                            <span className="font-mono text-zinc-600 mr-1.5">
                              {String(tool.id).padStart(2, '0')}
                            </span>
                            {tool.name}
                          </h3>
                          <a
                            href={`https://github.com/${tool.repo}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-zinc-500 hover:text-emerald-300 transition-colors"
                            aria-label={`Open ${tool.repo} on GitHub`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed mt-2">
                          {tool.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg bg-zinc-900/80 border border-zinc-800/80 px-2.5 py-2">
                        <code className="font-mono text-[10px] text-zinc-300 truncate">
                          {tool.installCmd}
                        </code>
                        <button
                          onClick={() => void handleCopy(tool.id, tool.installCmd)}
                          className="shrink-0 text-zinc-500 hover:text-zinc-100 cursor-pointer"
                          aria-label={`Copy install command for ${tool.name}`}
                        >
                          {copiedId === tool.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'easing' && <EasingLab />}
          {activeTab === 'kinetic' && <KineticLab />}
          {activeTab === '3d' && <ThreeAnatomyLab />}
          {activeTab === 'audio' && <AudioSyncLab />}
          {activeTab === 'render' && <HyperFramesLab />}
        </section>
      </main>
    </div>
  );
}
