import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Box, Layers, Orbit } from 'lucide-react';
import { playSfx } from '../lib/audio';

interface AnatomyLayer {
  id: string;
  label: string;
  spec: string;
  baseY: number;
  spread: number;
  fill: string;
  stroke: string;
}

const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'optics',
    label: '01 · Optical & ToF Sensor Dome',
    spec: 'VL53L0X Laser Array · 50Hz SPAD',
    baseY: 58,
    spread: -46,
    fill: 'rgba(56, 189, 248, 0.22)',
    stroke: '#38bdf8',
  },
  {
    id: 'compute',
    label: '02 · Neural Compute & MCU Deck',
    spec: 'STM32F411 / GPU Shader Core · 100MHz',
    baseY: 94,
    spread: -16,
    fill: 'rgba(52, 211, 153, 0.24)',
    stroke: '#34d399',
  },
  {
    id: 'power',
    label: '03 · Star-Ground Power Plane',
    spec: 'MP1584EN 5V Buck + 3.3V Clean LDO',
    baseY: 130,
    spread: 16,
    fill: 'rgba(167, 139, 250, 0.22)',
    stroke: '#a78bfa',
  },
  {
    id: 'chassis',
    label: '04 · CNC Unibody Motion Chassis',
    spec: '6061-T6 Anodized Base · Low-Jz Mount',
    baseY: 166,
    spread: 46,
    fill: 'rgba(251, 191, 36, 0.20)',
    stroke: '#fbbf24',
  },
];

export function ThreeAnatomyLab() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [spinSpeed, setSpinSpeed] = useState(1.0);
  const [explode, setExplode] = useState(48);
  const [hoveredLayer, setHoveredLayer] = useState<string | null>('compute');

  const wireframeRef = useRef(wireframe);
  const speedRef = useRef(spinSpeed);
  wireframeRef.current = wireframe;
  speedRef.current = spinSpeed;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0x34d399, 2.4);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Core Icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.65,
      roughness: 0.22,
      wireframe: wireframeRef.current,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    // Outer Gyro Rings
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.8,
      roughness: 0.18,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.045, 20, 80), ringMat1);
    rig.add(ring1);

    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      metalness: 0.75,
      roughness: 0.2,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.032, 16, 90), ringMat2);
    ring2.rotation.x = Math.PI / 2.6;
    rig.add(ring2);

    // Orbital Particles
    const starCount = 180;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 2.4 + Math.random() * 1.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptsMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.04, transparent: true, opacity: 0.75 });
    const stars = new THREE.Points(ptsGeo, ptsMat);
    scene.add(stars);

    // Pointer Drag Orbit
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = 0.25;
    let targetRotY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.01;
      targetRotX += (e.clientY - lastY) * 0.01;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const sp = speedRef.current;

      coreMat.wireframe = wireframeRef.current;
      coreMesh.rotation.y += dt * 0.65 * sp;
      coreMesh.rotation.x += dt * 0.35 * sp;
      ring1.rotation.z += dt * 0.85 * sp;
      ring1.rotation.x += dt * 0.4 * sp;
      ring2.rotation.y -= dt * 0.55 * sp;
      stars.rotation.y += dt * 0.08 * sp;

      rig.rotation.y += (targetRotY - rig.rotation.y) * 0.08;
      rig.rotation.x += (targetRotX - rig.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      coreGeo.dispose();
      coreMat.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      renderer.dispose();
    };
  }, []);

  const activeInfo = ANATOMY_LAYERS.find((l) => l.id === hoveredLayer) ?? ANATOMY_LAYERS[1];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Three.js Procedural Artifact */}
      <div className="lg:col-span-6 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-violet-400">
              img2threejs + Blender Skills · WebGL 3D
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Procedural Three.js Gyro Core
            </h3>
          </div>
          <button
            onClick={() => {
              playSfx('switch');
              setWireframe((w) => !w);
            }}
            className={`tactile-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              wireframe
                ? 'border-violet-400/50 bg-violet-500/15 text-violet-200'
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            {wireframe ? 'Wireframe ON' : 'Shaded PBR'}
          </button>
        </div>

        <div className="relative h-[320px] rounded-xl border border-zinc-800 bg-[#050508] overflow-hidden cursor-grab active:cursor-grabbing">
          <div ref={mountRef} className="w-full h-full" />
          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-zinc-950/80 border border-zinc-800 px-2.5 py-1 font-mono text-[10px] text-zinc-400">
            <Orbit className="w-3 h-3 text-emerald-400" />
            Drag to orbit · Three.js r175
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 px-4 py-2.5">
          <span className="font-mono text-xs text-zinc-400">Angular Velocity</span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.1}
            value={spinSpeed}
            onChange={(e) => setSpinSpeed(Number(e.target.value))}
            className="studio-slider flex-1"
          />
          <span className="font-mono text-xs text-violet-300 w-12 text-right">
            {spinSpeed.toFixed(1)}×
          </span>
        </div>
      </div>

      {/* Right: Anatomy Isometric Exploded View */}
      <div className="lg:col-span-6 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
              Anatomy Skill · Isometric Technical Cutaway
            </span>
            <h3 className="text-xl font-semibold tracking-tight mt-0.5">
              Exploded Autonomous Module Stack
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-lg px-2.5 py-1">
            <Layers className="w-3.5 h-3.5" />
            {explode}% Exploded
          </span>
        </div>

        {/* Isometric SVG Stage */}
        <div className="relative h-[320px] rounded-xl border border-zinc-800 bg-[#050508] studio-grid flex items-center justify-center overflow-hidden">
          <svg viewBox="0 0 420 290" className="w-full h-full max-w-[440px]">
            {/* Center axis guide */}
            <line
              x1="210"
              y1="26"
              x2="210"
              y2="268"
              stroke="rgba(255,255,255,0.12)"
              strokeDasharray="3 4"
            />
            {[...ANATOMY_LAYERS].reverse().map((layer) => {
              const offsetY = (explode / 100) * layer.spread;
              const y = layer.baseY + offsetY;
              const isSelected = hoveredLayer === layer.id;
              return (
                <g
                  key={layer.id}
                  onMouseEnter={() => {
                    setHoveredLayer(layer.id);
                    playSfx('tap');
                  }}
                  style={{
                    transform: `translateY(${offsetY}px)`,
                    transition: 'transform 320ms cubic-bezier(0.23, 1, 0.32, 1)',
                    cursor: 'pointer',
                  }}
                >
                  {/* Isometric Diamond Plate */}
                  <polygon
                    points={`210,${layer.baseY - 22} 312,${layer.baseY + 12} 210,${layer.baseY + 46} 108,${layer.baseY + 12}`}
                    fill={layer.fill}
                    stroke={layer.stroke}
                    strokeWidth={isSelected ? 2.4 : 1.3}
                  />
                  {/* Thickness bevel */}
                  <polygon
                    points={`108,${layer.baseY + 12} 210,${layer.baseY + 46} 210,${layer.baseY + 56} 108,${layer.baseY + 22}`}
                    fill="rgba(0,0,0,0.45)"
                    stroke={layer.stroke}
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <polygon
                    points={`312,${layer.baseY + 12} 210,${layer.baseY + 46} 210,${layer.baseY + 56} 312,${layer.baseY + 22}`}
                    fill="rgba(0,0,0,0.65)"
                    stroke={layer.stroke}
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  {/* Callout line */}
                  <line
                    x1="312"
                    y1={layer.baseY + 12}
                    x2="342"
                    y2={layer.baseY + 12}
                    stroke={layer.stroke}
                    strokeOpacity={isSelected ? 1 : 0.45}
                    strokeDasharray={isSelected ? '' : '2 2'}
                  />
                  <circle cx="342" cy={layer.baseY + 12} r="3" fill={layer.stroke} />
                  <text
                    x="350"
                    y={layer.baseY + 16}
                    fill={isSelected ? '#ffffff' : '#a1a1aa'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {layer.id.toUpperCase()}
                  </text>
                  <title>{`${layer.label} (y=${Math.round(y)})`}</title>
                </g>
              );
            })}
          </svg>

          {/* Active layer HUD */}
          <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-zinc-950/90 border border-zinc-800 px-3.5 py-2 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-zinc-100">{activeInfo.label}</div>
              <div className="font-mono text-[11px] text-zinc-400">{activeInfo.spec}</div>
            </div>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeInfo.stroke }}
            />
          </div>
        </div>

        {/* Explode Control */}
        <div className="flex items-center gap-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 px-4 py-2.5">
          <span className="font-mono text-xs text-zinc-400">Explode View</span>
          <input
            type="range"
            min={0}
            max={100}
            value={explode}
            onChange={(e) => setExplode(Number(e.target.value))}
            className="studio-slider flex-1"
          />
          <button
            onClick={() => {
              playSfx('whoosh');
              setExplode((v) => (v > 50 ? 0 : 100));
            }}
            className="font-mono text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
          >
            {explode > 50 ? 'Assemble' : 'Explode'}
          </button>
        </div>
      </div>
    </div>
  );
}
