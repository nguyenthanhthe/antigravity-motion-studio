# Antigravity Motion Studio

An interactive web workbench & showcase demonstrating the **20-tool Antigravity + Gemini 4 Neon Video & Motion Graphics stack**.

## Interactive Labs Included

1. **20-Tool Stack Matrix** — Filterable directory of all 20 official Gemini, Motion, 3D, Audio, and GPU Render repositories with copyable setup commands.
2. **Easing & UI Transitions Lab** *(Emil Kowalski Skills + Transitions.dev)* — Interactive SVG cubic-bezier curve inspector, live duration race comparator, shared-indicator tabs, and blur-unfold card morphs.
3. **Kinetic Typography & Shot Recipes Lab** *(React Bits + Video ShotCraft + iart Motion Skills)* — Live editable headline with Split-Char Wave, Optical Blur, Staggered Mask, and Matrix Glitch Decode engines, plus beat-synced ShotCraft framing presets.
4. **3D WebGL & Exploded Anatomy Lab** *(Three.js / img2threejs + Anatomy)* — Real interactive procedural Three.js gyro core (drag to orbit, PBR/wireframe switch, velocity control) paired with an interactive isometric exploded hardware stack (`0–100%` explode slider).
5. **Procedural Audio & Beat-Sync Lab** *(Tone.js)* — Live browser Web Audio 8-step synthesizer sequencer (Sub Kick, Hi-Hat, Synth Arp + BPM slider) and zero-asset procedural UI foley pad.
6. **HTML-to-MP4 Cinema Reel** *(Bang Motion + HeyGen HyperFrames)* — Standalone deterministic single-file motion scene (`public/hyperframes-scene.html`) with live scrubber, act jumps, and 60fps MP4 CLI render recipes.

## Quick Start

```bash
npm install
npm run dev
```

## Build & Export MP4

```bash
# Production web build
npm run build

# Render public/hyperframes-scene.html to 60fps MP4 via HyperFrames
npm run render:mp4
```

## Tech Stack

- **React 19 + TypeScript + Vite + Tailwind CSS v4**
- **Three.js** (interactive WebGL 3D procedural scene)
- **Tone.js** (Web Audio procedural music & UI foley synthesis)
- **HyperFrames / Bang Motion** (standalone deterministic HTML motion scene)
