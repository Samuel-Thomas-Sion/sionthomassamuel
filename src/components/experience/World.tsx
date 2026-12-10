import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollPhysics } from '@/lib/scrollPhysics';
import { damp } from './motion';
import { usePortfolioMotion } from './MotionProvider';
import { getGpuProfile, type GpuProfile } from './gpuTier';

// Pre-allocated module-scope math helpers (zero GC pressure inside useFrame)
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _warpDummy = new THREE.Object3D();

type ChapterMoodKey = 'champagne' | 'platinum' | 'bronze' | 'copper';
const CHAPTER_MOOD_PALETTES: Record<
  ChapterMoodKey,
  { primary: THREE.Color; secondary: THREE.Color; highlight: THREE.Color }
> = {
  champagne: {
    primary: new THREE.Color('#E2C07D'),
    secondary: new THREE.Color('#B59460'),
    highlight: new THREE.Color('#FAFAFA'),
  },
  platinum: {
    primary: new THREE.Color('#D5DCE6'),
    secondary: new THREE.Color('#8D99AE'),
    highlight: new THREE.Color('#FFFFFF'),
  },
  bronze: {
    primary: new THREE.Color('#D4A359'),
    secondary: new THREE.Color('#8E6230'),
    highlight: new THREE.Color('#F7E3B8'),
  },
  copper: {
    primary: new THREE.Color('#DF9D78'),
    secondary: new THREE.Color('#9A5638'),
    highlight: new THREE.Color('#FCE8DC'),
  },
};

type Input = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  yaw: number;
  pitch: number;
  velocity: number;
  dragging: boolean;
  shock: number;
  shockX: number;
  shockY: number;
  activeUntil: number;
};

export type Mode = 'terrain' | 'monogram' | 'king' | 'medals';

let colorProbeCtx: CanvasRenderingContext2D | null | undefined;

// CSS color conversion handles modern color spaces; Three receives the exact computed sRGB color.
function tokenColor(token: string, fallbackHex = '#E2C07D') {
  if (typeof document === 'undefined') return new THREE.Color(fallbackHex);
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!raw) return new THREE.Color(fallbackHex);
  if (colorProbeCtx === undefined) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    colorProbeCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  const context = colorProbeCtx;
  if (!context) return new THREE.Color(fallbackHex);
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = raw;
  context.fillRect(0, 0, 1, 1);
  const data = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(
    (data[0] ?? 0) / 255,
    (data[1] ?? 0) / 255,
    (data[2] ?? 0) / 255,
    THREE.SRGBColorSpace,
  );
}

function useActivity(ref: React.RefObject<HTMLDivElement | null>, alwaysVisible = false) {
  const [active, setActive] = useState(true);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const update = () => {
      setReduce(query.matches);
      setActive((alwaysVisible || visible) && !document.hidden);
    };
    const observer = !alwaysVisible
      ? new IntersectionObserver(
          ([entry]) => {
            visible = Boolean(entry?.isIntersecting);
            update();
          },
          { rootMargin: '120px 0px' },
        )
      : null;
    if (observer && ref.current) observer.observe(ref.current);
    query.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      query.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref, alwaysVisible]);
  return { active, reduce };
}

function Ready({ root }: { root: React.RefObject<HTMLDivElement | null> }) {
  const drawn = useRef(false);
  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    requestAnimationFrame(() => {
      if (root.current) root.current.dataset['sceneReady'] = 'true';
    });
  });
  return null;
}

function InvalidateBridge({
  onBind,
  active,
}: {
  onBind: (fn: () => void) => void;
  active: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    onBind(invalidate);
  }, [invalidate, onBind]);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

/* ============================================================================
   GLSL SHADER 1 — Dense 8-Page Mouse- & Scroll-Reactive Champagne Dust Field
   ============================================================================ */

const depthDustVertexShader = `
uniform float uTime;
uniform float uScroll;
uniform float uScrollVel;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uSpeed;
uniform float uShock;
uniform vec2 uShockPos;
uniform float uAspect;
uniform float uPixelRatio;
attribute float aScale;
attribute float aPhase;
attribute float aTone;
attribute float aLayer;
varying float vTone;
varying float vAlpha;
varying float vEnergy;

void main() {
  vec3 p = position;

  // Continuous infinite Z-space flight synchronized across all 8 chapters (01-08)
  float scrollTravel = uScroll * 52.0 + uTime * (0.36 + aLayer * 0.24);
  p.z = mod(p.z + scrollTravel, 54.0) - 44.0;

  // Organic multi-frequency drift + scroll-velocity spatial stream
  float t = uTime * 0.42 + aPhase;
  p.x += sin(t * 0.92 + p.y * 0.28) * (0.48 + aLayer * 0.24);
  p.y += cos(t * 0.78 + p.x * 0.24) * (0.4 + aLayer * 0.2) + uScrollVel * (1.05 + aLayer * 1.65);
  p.z += abs(uScrollVel) * (1.6 + aLayer * 2.2);

  // Project cursor into each particle's depth plane for dramatic mouse reactivity
  float viewDepth = max(8.0 - p.z, 2.8);
  float planeHalfH = viewDepth * 0.466;
  float planeHalfW = planeHalfH * max(uAspect, 0.6);
  vec2 pointerWorld = vec2(uPointer.x * planeHalfW, -uPointer.y * planeHalfH);

  vec2 toParticle = p.xy - pointerWorld;
  float invRadius = 1.0 / max(planeHalfH * 0.78, 2.2);
  vec2 scaledDist = toParticle * invRadius;
  float dist2 = dot(scaledDist, scaledDist);
  float influence = exp(-dist2 * 0.92);
  float innerCore = exp(-dist2 * 2.6);

  // Orbital vortex swirl + magnetic parting + comet wake + forward Z-surge
  vec2 dir = normalize(toParticle + vec2(0.0001));
  vec2 tangent = vec2(-dir.y, dir.x);
  float swirlStrength = (1.35 + uSpeed * 3.1) * (0.7 + aLayer * 0.85);
  p.xy += tangent * (influence * swirlStrength * 2.15);
  p.xy += dir * (influence * (0.95 + uSpeed * 1.55) - innerCore * 0.42);
  p.xy += uPointerVel * (influence * 5.2);
  p.z += influence * (3.6 + uSpeed * 3.2);

  // Explosive expanding golden click shockwave ripple across all 8 pages
  vec2 shockWorld = vec2(uShockPos.x * planeHalfW, -uShockPos.y * planeHalfH);
  vec2 toShock = p.xy - shockWorld;
  float shockDist = length(toShock) / max(planeHalfH * 0.62, 1.8);
  float shockDelta = (shockDist - (1.0 - uShock) * 4.4) * 2.85;
  float shockRing = exp(-shockDelta * shockDelta) * uShock;
  vec2 shockDir = normalize(toShock + vec2(0.0001));
  p.xy += shockDir * (shockRing * 2.65);
  p.z += shockRing * 4.5;

  // Full-viewport cursor parallax shift across depth layers
  p.x += uPointer.x * (1.85 + aLayer * 1.35);
  p.y -= uPointer.y * (1.35 + aLayer * 0.95);

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depth = -mvPosition.z;
  float energy = clamp(influence * (1.05 + uSpeed * 1.15) + shockRing * 1.65 + abs(uScrollVel) * 0.52, 0.0, 2.0);
  float sizeBase = (27.5 * aScale * uPixelRatio) / max(depth, 1.5);
  gl_PointSize = clamp(sizeBase * (1.0 + energy * 1.1), 1.4, 15.5);

  float nearFade = smoothstep(1.1, 4.8, depth);
  float farFade = 1.0 - smoothstep(28.0, 49.0, depth);
  float shimmer = 0.62 + 0.38 * sin(uTime * 1.65 + aPhase * 3.8);
  vTone = aTone;
  vEnergy = energy;
  vAlpha = nearFade * farFade * shimmer * clamp(0.48 + aLayer * 0.24 + energy * 0.72, 0.0, 1.0);
}
`;

const depthDustFragmentShader = `
uniform vec3 uChampagne;
uniform vec3 uBronze;
uniform vec3 uAlabaster;
varying float vTone;
varying float vAlpha;
varying float vEnergy;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d2 = dot(uv, uv);
  if (d2 > 0.25) discard;
  float d = sqrt(d2);
  float core = smoothstep(0.48, 0.015, d);
  float halo = pow(core, 2.25);
  float hotCore = smoothstep(0.18, 0.0, d);
  float starCross = exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 6.5) + exp(-abs(uv.y) * 24.0) * exp(-abs(uv.x) * 6.5);
  float spark = halo + hotCore * 0.32 + starCross * clamp(vEnergy * 0.36, 0.0, 0.48);
  vec3 base = mix(uBronze, uChampagne, vTone);
  vec3 energized = mix(base, uAlabaster, clamp(vEnergy * 0.64 + hotCore * 0.48, 0.0, 0.98));
  gl_FragColor = vec4(energized, clamp(spark * vAlpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
   GLSL SHADER 2 — Infinite Architectural Gold-Meridian Topography Floor
   Undulating obsidian terrain beneath the spline corridor with razor-sharp
   fwidth anti-aliased champagne coordinate meridians, scroll-velocity wave
   amplification, and expanding click shockwave rings.
   ============================================================================ */

const meridianFloorVertexShader = `
uniform float uTime;
uniform float uScroll;
uniform float uScrollVel;
uniform float uShock;
uniform vec2 uPointer;
varying vec2 vWorldXZ;
varying float vElev;
varying float vDist;
varying float vShockWave;

void main() {
  vec3 pos = position;
  // Plane is rotated -PI/2 around X, so local (x, y) maps to world (x, -z)
  float worldX = pos.x;
  float worldZ = -pos.y - uScroll * 46.0;

  // Sculpted architectural topography: valley corridor down the center, rising terraced ridges on the flanks
  float corridorMask = smoothstep(3.5, 18.0, abs(worldX));
  float ridgeA = sin(worldX * 0.22 + uTime * 0.28) * cos(worldZ * 0.16 + uTime * 0.18);
  float ridgeB = sin((worldX * 0.14 - worldZ * 0.11) + uTime * 0.22) * 0.65;
  float speedBoost = 1.0 + clamp(abs(uScrollVel) * 0.85, 0.0, 1.2);
  float elev = (ridgeA + ridgeB) * (0.42 + corridorMask * 1.85) * speedBoost;

  // Subtle ripple ring when clicking anywhere on the viewport
  vec2 shockOrigin = vec2(uPointer.x * 11.0, -14.0);
  float dShock = length(vec2(pos.x, -pos.y) - shockOrigin);
  float shockRing = exp(-pow((dShock - (1.0 - uShock) * 28.0) * 0.35, 2.0)) * uShock;
  elev += shockRing * 1.15;

  pos.z += elev;
  vWorldXZ = vec2(worldX, worldZ);
  vElev = elev;
  vShockWave = shockRing;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const meridianFloorFragmentShader = `
uniform vec3 uChampagne;
uniform vec3 uBronze;
uniform vec3 uAlabaster;
uniform float uScrollVel;
uniform float uTime;
varying vec2 vWorldXZ;
varying float vElev;
varying float vDist;
varying float vShockWave;

float gridLine(vec2 coord, float spacing, float thickness) {
  vec2 scaled = coord / spacing;
  vec2 g = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), vec2(0.0005));
  float line = min(g.x, g.y);
  return 1.0 - smoothstep(0.0, thickness, line);
}

void main() {
  // Major 6-unit architectural coordinate meridians + delicate 2-unit subdivisions
  float major = gridLine(vWorldXZ, 6.0, 1.35);
  float minor = gridLine(vWorldXZ, 2.0, 1.05);

  // Twin luminous corridor guide rails flanking the spline flight path
  float railDist = min(abs(vWorldXZ.x - 6.0), abs(vWorldXZ.x + 6.0));
  float railGlow = exp(-railDist * 1.65) * (0.55 + clamp(abs(uScrollVel) * 0.75, 0.0, 0.9));

  // Traveling champagne pulse wave gliding forward along Z
  float scanWave = exp(-pow(fract(vWorldXZ.y * 0.045 + uTime * 0.14) - 0.5, 2.0) * 95.0);

  // Smooth distance & lateral horizon attenuation so the floor melts seamlessly into obsidian
  float distFade = (1.0 - smoothstep(14.0, 56.0, vDist)) * smoothstep(3.0, 9.0, vDist);
  float elevGlow = smoothstep(0.35, 2.2, vElev) * 0.42;

  float alpha = (major * 0.34 + minor * 0.1 + railGlow * 0.38 + scanWave * major * 0.32 + vShockWave * 0.45) * distFade;
  if (alpha < 0.004) discard;

  vec3 col = mix(uBronze, uChampagne, clamp(major * 0.75 + elevGlow + railGlow * 0.6, 0.0, 1.0));
  col = mix(col, uAlabaster, clamp(scanWave * major * 0.5 + vShockWave * 0.75 + abs(uScrollVel) * railGlow * 0.45, 0.0, 0.85));

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
   1. AUGMENTED SCROLL-DRIVEN 3D CORRIDOR & ATMOSPHERE ENGINE
      - Sculpted 8-chapter CatmullRomCurve3 spline camera flight + FOV warp
      - Infinite GLSL Architectural Gold-Meridian Topography Floor
      - 6 Scroll-Driven Kinetic Obsidian Portal Gates that smoothly part open
        as your scroll camera dives through each chapter boundary
      - InstancedMesh Hyper-Speed Scroll-Velocity Warp Filaments (zero GC)
      - 8 Composite Multi-Part Floating Obsidian & Glowing-Crystal Monoliths
      - Procedural RoomEnvironment PMREM studio reflections (zero external HDRs)
   ============================================================================ */

type PrismSpec = {
  baseX: number;
  baseY: number;
  baseZ: number;
  scale: number;
  shape: 'octa' | 'ico';
  bronzeCollar: boolean;
  speedX: number;
  speedY: number;
  speedZ: number;
  phase: number;
  collarTiltX: number;
  collarTiltY: number;
  hasOuterFilament: boolean;
};

const PRISM_SPECS: readonly PrismSpec[] = [
  {
    baseX: -8.2,
    baseY: 2.8,
    baseZ: -5.5,
    scale: 1.05,
    shape: 'octa',
    bronzeCollar: false,
    speedX: 0.16,
    speedY: 0.22,
    speedZ: 0.08,
    phase: 0.4,
    collarTiltX: 0.92,
    collarTiltY: 0.35,
    hasOuterFilament: true,
  },
  {
    baseX: 8.6,
    baseY: -3.0,
    baseZ: -4.2,
    scale: 1.3,
    shape: 'octa',
    bronzeCollar: false,
    speedX: -0.14,
    speedY: 0.19,
    speedZ: -0.07,
    phase: 1.7,
    collarTiltX: 1.12,
    collarTiltY: -0.42,
    hasOuterFilament: true,
  },
  {
    baseX: -6.9,
    baseY: -3.4,
    baseZ: -11.8,
    scale: 0.94,
    shape: 'ico',
    bronzeCollar: true,
    speedX: 0.19,
    speedY: -0.15,
    speedZ: 0.11,
    phase: 2.9,
    collarTiltX: 0.78,
    collarTiltY: 0.58,
    hasOuterFilament: false,
  },
  {
    baseX: 9.4,
    baseY: 3.9,
    baseZ: -15.6,
    scale: 1.18,
    shape: 'octa',
    bronzeCollar: false,
    speedX: -0.12,
    speedY: -0.21,
    speedZ: 0.09,
    phase: 4.1,
    collarTiltX: 1.24,
    collarTiltY: 0.22,
    hasOuterFilament: true,
  },
  {
    baseX: -9.8,
    baseY: 0.9,
    baseZ: -21.4,
    scale: 1.24,
    shape: 'octa',
    bronzeCollar: false,
    speedX: 0.13,
    speedY: 0.17,
    speedZ: -0.1,
    phase: 5.2,
    collarTiltX: 0.85,
    collarTiltY: -0.5,
    hasOuterFilament: false,
  },
  {
    baseX: 7.8,
    baseY: -1.4,
    baseZ: -27.5,
    scale: 0.98,
    shape: 'ico',
    bronzeCollar: true,
    speedX: -0.18,
    speedY: 0.14,
    speedZ: 0.12,
    phase: 0.95,
    collarTiltX: 1.05,
    collarTiltY: 0.44,
    hasOuterFilament: false,
  },
  {
    baseX: -8.3,
    baseY: -4.1,
    baseZ: -33.2,
    scale: 1.14,
    shape: 'octa',
    bronzeCollar: false,
    speedX: 0.15,
    speedY: -0.2,
    speedZ: 0.07,
    phase: 3.45,
    collarTiltX: 1.18,
    collarTiltY: -0.32,
    hasOuterFilament: true,
  },
  {
    baseX: 9.0,
    baseY: 3.1,
    baseZ: -38.8,
    scale: 1.08,
    shape: 'ico',
    bronzeCollar: true,
    speedX: -0.16,
    speedY: -0.13,
    speedZ: -0.09,
    phase: 2.15,
    collarTiltX: 0.72,
    collarTiltY: 0.62,
    hasOuterFilament: false,
  },
] as const;

const GATE_COUNT = 6;
const GATE_SPAN = 54;

type WarpStreakSeed = {
  angle: number;
  radius: number;
  zOffset: number;
  speedMul: number;
  baseScale: number;
};

function AmbientDepthLayer({
  input,
  reduce,
  profile,
}: {
  input: React.RefObject<Input>;
  reduce: boolean;
  profile: GpuProfile;
}) {
  const { camera } = useThree();
  const prismRefs = useRef<Array<THREE.Group | null>>([]);
  const coreRefs = useRef<Array<THREE.Group | null>>([]);
  const collarRefs = useRef<Array<THREE.Mesh | null>>([]);
  const gateGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const gateLeftRefs = useRef<Array<THREE.Group | null>>([]);
  const gateRightRefs = useRef<Array<THREE.Group | null>>([]);
  const floorRef = useRef<THREE.Mesh>(null);
  const warpMeshRef = useRef<THREE.InstancedMesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);

  const timeRef = useRef(0);
  const scrollRef = useRef(0);
  const prevScrollYRef = useRef(0);
  const scrollVelRef = useRef(0);
  const maxScrollRef = useRef(1);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const smoothVel = useRef(new THREE.Vector2(0, 0));
  const smoothSpeed = useRef(0);
  const dustPointsRef = useRef<THREE.Points>(null);

  const colors = useMemo(
    () => ({
      champagne: tokenColor('--champagne', '#E2C07D'),
      bronze: tokenColor('--smoked-bronze', '#B59460'),
      alabaster: tokenColor('--foreground', '#FAFAFA'),
    }),
    [],
  );
  const liveMoodPrimary = useRef(colors.champagne.clone());
  const liveMoodSecondary = useRef(colors.bronze.clone());
  const liveMoodHighlight = useRef(colors.alabaster.clone());

  // Sculpted 8-chapter 3D flight spline for silky scroll-wheel navigation
  const cameraPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.0, 0.25, 8.0),
          new THREE.Vector3(1.15, 0.62, 1.5),
          new THREE.Vector3(-1.05, -0.22, -5.0),
          new THREE.Vector3(0.95, 0.45, -11.5),
          new THREE.Vector3(-0.85, -0.18, -18.0),
          new THREE.Vector3(0.75, 0.38, -24.5),
          new THREE.Vector3(-0.55, 0.12, -31.0),
          new THREE.Vector3(0.0, 0.3, -37.5),
        ],
        false,
        'catmullrom',
        0.5,
      ),
    [],
  );

  // Cache max scroll height on resize/DOM size change so useFrame NEVER forces layout reflow
  useEffect(() => {
    const measure = () => {
      maxScrollRef.current = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(document.documentElement);
    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, []);

  // Dramatic high-density atmosphere dust constellation spanning all 8 sections
  const dustGeometry = useMemo(() => {
    const count = profile.particleCount;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const tones = new Float32Array(count);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const rx = ((i * 0.754877666) % 1) * 2 - 1;
      const ry = ((i * 0.569840291) % 1) * 2 - 1;
      const rz = (i * 0.430159709) % 1;
      const bucket = i % 5;
      const layer = bucket === 0 ? 1.0 : bucket <= 2 ? 0.55 : 0.18;
      const spreadX = layer > 0.8 ? 19 : layer > 0.4 ? 26 : 34;
      const spreadY = layer > 0.8 ? 12.5 : layer > 0.4 ? 17.5 : 23;
      positions[i * 3] = rx * spreadX;
      positions[i * 3 + 1] = ry * spreadY;
      positions[i * 3 + 2] = -rz * 54 + 6;
      scales[i] = (layer > 0.8 ? 0.76 : layer > 0.4 ? 0.54 : 0.38) + ((i * 5.17) % 1) * 1.28;
      phases[i] = ((i * 2.93) % 1) * Math.PI * 2;
      tones[i] = (i * 13.37) % 1;
      layers[i] = layer;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aTone', new THREE.BufferAttribute(tones, 1));
    geom.setAttribute('aLayer', new THREE.BufferAttribute(layers, 1));
    return geom;
  }, [profile.particleCount]);

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uScrollVel: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uSpeed: { value: 0 },
      uShock: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: typeof window !== 'undefined' ? window.innerWidth / Math.max(window.innerHeight, 1) : 1.6 },
      uPixelRatio: { value: profile.terrainDpr },
      uChampagne: { value: colors.champagne.clone() },
      uBronze: { value: colors.bronze.clone() },
      uAlabaster: { value: colors.alabaster.clone() },
    }),
    [colors, profile.terrainDpr],
  );

  // Infinite Architectural Gold-Meridian Topography Floor assets
  const floorAssets = useMemo(() => {
    const segs = profile.tier === 'high' ? 44 : profile.tier === 'medium' ? 32 : 24;
    const geometry = new THREE.PlaneGeometry(116, 116, segs, segs);
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uScrollVel: { value: 0 },
      uShock: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uChampagne: { value: colors.champagne.clone() },
      uBronze: { value: colors.bronze.clone() },
      uAlabaster: { value: colors.alabaster.clone() },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: meridianFloorVertexShader,
      fragmentShader: meridianFloorFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    return { geometry, material, uniforms };
  }, [colors, profile.tier]);

  // Hyper-Speed Scroll-Velocity Warp Filaments (InstancedMesh)
  const warpCount = profile.tier === 'high' ? 64 : profile.tier === 'medium' ? 44 : 28;
  const warpSeeds = useMemo<WarpStreakSeed[]>(() => {
    const list: WarpStreakSeed[] = [];
    for (let i = 0; i < warpCount; i++) {
      // Hollow peripheral cylinder so warp streaks frame the viewport without obscuring central reading copy
      const angle = ((i * 2.3999632) % (Math.PI * 2));
      const radius = 6.2 + ((i * 0.6180339) % 1) * 9.8;
      list.push({
        angle,
        radius,
        zOffset: ((i * 0.7548776) % 1) * 52,
        speedMul: 0.75 + ((i * 0.381966) % 1) * 0.75,
        baseScale: 0.75 + ((i * 0.2913) % 1) * 0.75,
      });
    }
    return list;
  }, [warpCount]);

  const warpAssets = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.026, 0.026, 1.0);
    const material = new THREE.MeshBasicMaterial({
      color: colors.champagne,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [colors]);

  // Shared geometries & PBR materials across composite monoliths and parting portal gates
  const prismAssets = useMemo(() => {
    const segs = profile.prismCollarSegments;
    const octaGeo = new THREE.OctahedronGeometry(0.92, 0);
    const icoGeo = new THREE.IcosahedronGeometry(0.84, 0);
    const innerCrystalGeo = new THREE.OctahedronGeometry(0.42, 0);
    const octaEdgesGeo = new THREE.EdgesGeometry(octaGeo);
    const icoEdgesGeo = new THREE.EdgesGeometry(icoGeo);
    const collarGeo = new THREE.TorusGeometry(1.42, 0.018, 10, segs);
    const outerFilamentGeo = new THREE.TorusGeometry(1.74, 0.007, 8, segs);

    // Architectural kinetic portal gate beams (rectangular monolith columns + luminous chamfer trims)
    const gatePillarGeo = new THREE.BoxGeometry(0.36, 9.2, 0.56);
    const gateTrimGeo = new THREE.BoxGeometry(0.032, 9.24, 0.032);
    const gateFinGeo = new THREE.BoxGeometry(1.65, 0.045, 0.24);

    const obsidianFacetMat = new THREE.MeshStandardMaterial({
      color: '#0A0A0F',
      metalness: 0.84,
      roughness: 0.28,
      flatShading: true,
      emissive: '#1b1407',
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.86,
    });

    const innerCrystalMat = new THREE.MeshStandardMaterial({
      color: colors.champagne,
      metalness: 0.78,
      roughness: 0.28,
      emissive: colors.champagne,
      emissiveIntensity: 0.48,
    });

    const gateObsidianMat = new THREE.MeshStandardMaterial({
      color: '#09090D',
      metalness: 0.82,
      roughness: 0.3,
      emissive: '#151006',
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.8,
    });

    const gateGoldTrimMat = new THREE.MeshBasicMaterial({
      color: colors.champagne,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const goldEdgeMat = new THREE.LineBasicMaterial({
      color: colors.champagne,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
    });

    const goldCollarMat = new THREE.MeshStandardMaterial({
      color: colors.champagne,
      metalness: 0.88,
      roughness: 0.26,
      emissive: '#5a4315',
      emissiveIntensity: 0.28,
    });

    const bronzeCollarMat = new THREE.MeshStandardMaterial({
      color: colors.bronze,
      metalness: 0.84,
      roughness: 0.3,
      emissive: '#3c2b0d',
      emissiveIntensity: 0.22,
    });

    const filamentMat = new THREE.MeshBasicMaterial({
      color: colors.champagne,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });

    return {
      octaGeo,
      icoGeo,
      innerCrystalGeo,
      octaEdgesGeo,
      icoEdgesGeo,
      collarGeo,
      outerFilamentGeo,
      gatePillarGeo,
      gateTrimGeo,
      gateFinGeo,
      obsidianFacetMat,
      innerCrystalMat,
      gateObsidianMat,
      gateGoldTrimMat,
      goldEdgeMat,
      goldCollarMat,
      bronzeCollarMat,
      filamentMat,
    };
  }, [colors, profile.prismCollarSegments]);

  useEffect(() => {
    camera.position.set(0, 0.25, 8);
    camera.lookAt(0, 0, -10);
    return () => {
      dustGeometry.dispose();
      floorAssets.geometry.dispose();
      floorAssets.material.dispose();
      warpAssets.geometry.dispose();
      warpAssets.material.dispose();
      prismAssets.octaGeo.dispose();
      prismAssets.icoGeo.dispose();
      prismAssets.innerCrystalGeo.dispose();
      prismAssets.octaEdgesGeo.dispose();
      prismAssets.icoEdgesGeo.dispose();
      prismAssets.collarGeo.dispose();
      prismAssets.outerFilamentGeo.dispose();
      prismAssets.gatePillarGeo.dispose();
      prismAssets.gateTrimGeo.dispose();
      prismAssets.gateFinGeo.dispose();
      prismAssets.obsidianFacetMat.dispose();
      prismAssets.innerCrystalMat.dispose();
      prismAssets.gateObsidianMat.dispose();
      prismAssets.gateGoldTrimMat.dispose();
      prismAssets.goldEdgeMat.dispose();
      prismAssets.goldCollarMat.dispose();
      prismAssets.bronzeCollarMat.dispose();
      prismAssets.filamentMat.dispose();
    };
  }, [camera, dustGeometry, floorAssets, warpAssets, prismAssets]);

  useFrame(({ gl, size, invalidate }, delta) => {
    if (reduce) return;
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    // Combine live inertial scrollPhysics with native fallback (zero forced layout reflow)
    const curScrollY = window.scrollY;
    const rawDeltaY = curScrollY - prevScrollYRef.current;
    prevScrollYRef.current = curScrollY;
    const fallbackVel = THREE.MathUtils.clamp(rawDeltaY / Math.max(dt, 0.008) / 2200, -1.8, 1.8);
    const targetVel =
      Math.abs(scrollPhysics.normVelocity) > 0.005 ? scrollPhysics.normVelocity : fallbackVel;
    scrollVelRef.current = damp(scrollVelRef.current, targetVel, dt, 6.8);
    const absScrollVel = Math.abs(scrollVelRef.current);

    const targetScroll = THREE.MathUtils.clamp(curScrollY / maxScrollRef.current, 0, 1);
    scrollRef.current = damp(scrollRef.current, targetScroll, dt, 4.8);

    // Silky damped lerp inertia for pointer position & velocity
    smoothPointer.current.x = damp(smoothPointer.current.x, input.current.x, dt, 4.6);
    smoothPointer.current.y = damp(smoothPointer.current.y, input.current.y, dt, 4.6);
    smoothVel.current.x = damp(smoothVel.current.x, input.current.vx, dt, 6.4);
    smoothVel.current.y = damp(smoothVel.current.y, input.current.vy, dt, 6.4);
    const velDecay = Math.exp(-dt * 6.8);
    input.current.vx *= velDecay;
    input.current.vy *= velDecay;

    const instantSpeed = Math.min(Math.hypot(smoothVel.current.x, smoothVel.current.y) * 1.45, 2.5);
    smoothSpeed.current = damp(smoothSpeed.current, instantSpeed, dt, 5.2);

    // Smooth decay of click shockwave
    input.current.shock = Math.max(0, input.current.shock - dt * 0.95);
    const shock = input.current.shock;

    const px = smoothPointer.current.x;
    const py = smoothPointer.current.y;
    const scrollProgress = scrollRef.current;
    const t = timeRef.current;

    // 0. Smoothly synchronize WebGL lighting & shader palette with active CSS chapter mood
    const moodAttr =
      typeof document !== 'undefined'
        ? (document.documentElement.dataset['chapterMood'] as ChapterMoodKey | undefined)
        : undefined;
    const targetPalette =
      (moodAttr && CHAPTER_MOOD_PALETTES[moodAttr]) || CHAPTER_MOOD_PALETTES.champagne;
    const moodBlend = 1 - Math.exp(-2.6 * dt);
    liveMoodPrimary.current.lerp(targetPalette.primary, moodBlend);
    liveMoodSecondary.current.lerp(targetPalette.secondary, moodBlend);
    liveMoodHighlight.current.lerp(targetPalette.highlight, moodBlend);

    // 1. Update particle & architectural meridian floor shader uniforms
    dustUniforms.uTime.value = t;
    dustUniforms.uScroll.value = scrollProgress;
    dustUniforms.uScrollVel.value = scrollVelRef.current;
    dustUniforms.uPointer.value.copy(smoothPointer.current);
    dustUniforms.uPointerVel.value.copy(smoothVel.current);
    dustUniforms.uSpeed.value = smoothSpeed.current;
    dustUniforms.uShock.value = shock;
    dustUniforms.uShockPos.value.set(input.current.shockX, input.current.shockY);
    dustUniforms.uAspect.value = size.width / Math.max(size.height, 1);
    dustUniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), profile.maxDpr);
    dustUniforms.uChampagne.value.copy(liveMoodPrimary.current);
    dustUniforms.uBronze.value.copy(liveMoodSecondary.current);
    dustUniforms.uAlabaster.value.copy(liveMoodHighlight.current);

    floorAssets.uniforms.uTime.value = t;
    floorAssets.uniforms.uScroll.value = scrollProgress;
    floorAssets.uniforms.uScrollVel.value = scrollVelRef.current;
    floorAssets.uniforms.uShock.value = shock;
    floorAssets.uniforms.uPointer.value.copy(smoothPointer.current);
    floorAssets.uniforms.uChampagne.value.copy(liveMoodPrimary.current);
    floorAssets.uniforms.uBronze.value.copy(liveMoodSecondary.current);
    floorAssets.uniforms.uAlabaster.value.copy(liveMoodHighlight.current);
    warpAssets.material.color.copy(liveMoodPrimary.current);
    prismAssets.gateGoldTrimMat.color.copy(liveMoodPrimary.current);
    prismAssets.goldEdgeMat.color.copy(liveMoodPrimary.current);
    cursorLightRef.current?.color.copy(liveMoodPrimary.current);

    // 2. Curved 3D Spline Camera Flight + Velocity-Driven FOV Warp & Banking
    const splineT = THREE.MathUtils.clamp(scrollProgress * 0.88, 0, 0.88);
    const lookT = THREE.MathUtils.clamp(splineT + 0.11, 0.05, 0.999);
    cameraPath.getPointAt(splineT, _camPos);
    cameraPath.getPointAt(lookT, _camLook);

    const targetCamX = _camPos.x + px * 1.35;
    const targetCamY = _camPos.y - py * 0.9 - scrollVelRef.current * 0.34;
    const targetCamZ = _camPos.z - absScrollVel * 0.65;

    camera.position.x = damp(camera.position.x, targetCamX, dt, 3.8);
    camera.position.y = damp(camera.position.y, targetCamY, dt, 3.8);
    camera.position.z = damp(camera.position.z, targetCamZ, dt, 3.4);

    // Compute natural forward look along the spline + subtle banking roll on curves & scroll surges
    const turnBias = _camLook.x - _camPos.x;
    const targetPitch = (_camLook.y - _camPos.y) * 0.06 - scrollVelRef.current * 0.022 - py * 0.025;
    const targetYaw = -turnBias * 0.045 - px * 0.032;
    const targetRoll = -turnBias * 0.028 - px * 0.026 - scrollVelRef.current * 0.014;
    camera.rotation.x = damp(camera.rotation.x, targetPitch, dt, 4.0);
    camera.rotation.y = damp(camera.rotation.y, targetYaw, dt, 3.6);
    camera.rotation.z = damp(camera.rotation.z, targetRoll, dt, 3.6);

    const targetFov = 50 + Math.min(absScrollVel * 11.5, 12.5);
    const perspective = camera as THREE.PerspectiveCamera;
    if (perspective.isPerspectiveCamera && Math.abs(perspective.fov - targetFov) > 0.01) {
      perspective.fov = damp(perspective.fov, targetFov, dt, 4.4);
      perspective.updateProjectionMatrix();
    }

    // Keep the infinite architectural meridian floor and particle volume anchored to the diving spline camera
    if (floorRef.current) {
      floorRef.current.position.x = camera.position.x * 0.35;
      floorRef.current.position.y = -5.65 - absScrollVel * 0.25;
      floorRef.current.position.z = camera.position.z - 22;
    }
    if (dustPointsRef.current) {
      dustPointsRef.current.position.set(camera.position.x, camera.position.y, camera.position.z - 8);
    }

    // 3. Cursor-tracking champagne light
    if (cursorLightRef.current) {
      cursorLightRef.current.position.set(
        camera.position.x + px * 9.5 + 1.2,
        camera.position.y - py * 6.2 + 1.0 - scrollVelRef.current * 1.4,
        camera.position.z - 3.8,
      );
      cursorLightRef.current.intensity = 15 + smoothSpeed.current * 6 + shock * 10 + absScrollVel * 5;
    }

    // 4. Scroll-Driven Kinetic Obsidian Portal Gates (parting smoothly open as you pass through)
    const aspectScale = THREE.MathUtils.clamp(size.width / 1280, 0.72, 1.28);
    prismAssets.gateGoldTrimMat.opacity = 0.32 + Math.min(absScrollVel * 0.26, 0.3) + shock * 0.12;
    prismAssets.innerCrystalMat.emissiveIntensity = 0.42 + Math.min(absScrollVel * 0.22, 0.28) + shock * 0.2;

    for (let i = 0; i < GATE_COUNT; i++) {
      const gate = gateGroupRefs.current[i];
      if (!gate) continue;
      const spacing = GATE_SPAN / GATE_COUNT;
      const baseZ = -i * spacing;
      // Wrap portal gates seamlessly in front of the diving camera
      const rawRel = baseZ - camera.position.z + scrollProgress * 10;
      const wrappedRel = ((((rawRel + GATE_SPAN - 4) % GATE_SPAN) + GATE_SPAN) % GATE_SPAN) - GATE_SPAN + 4;
      const worldZ = camera.position.z + wrappedRel;

      // Align gate horizontally to follow the spline slightly
      const gateT = THREE.MathUtils.clamp((8 - worldZ) / 46, 0, 1);
      const swayX = Math.sin(gateT * Math.PI * 3.0) * 0.85;
      gate.position.set(swayX, -0.3 + Math.cos(t * 0.35 + i) * 0.22, worldZ);

      // Proximity opening: as a gate nears the camera, its twin obsidian monoliths glide outward & flare
      const approach = 1 - THREE.MathUtils.smoothstep(Math.abs(wrappedRel + 3.5), 1.5, 18.0);
      const halfSpan = (6.8 + approach * (3.6 + absScrollVel * 1.4)) * aspectScale;
      const flareAngle = approach * 0.28 + scrollVelRef.current * 0.06;

      const leftPillar = gateLeftRefs.current[i];
      const rightPillar = gateRightRefs.current[i];
      if (leftPillar) {
        leftPillar.position.x = -halfSpan;
        leftPillar.rotation.y = flareAngle;
        leftPillar.rotation.z = approach * 0.05;
      }
      if (rightPillar) {
        rightPillar.position.x = halfSpan;
        rightPillar.rotation.y = -flareAngle;
        rightPillar.rotation.z = -approach * 0.05;
      }

      const nearFade = 1 - THREE.MathUtils.smoothstep(wrappedRel, -1.5, 2.2);
      const farFade = THREE.MathUtils.smoothstep(wrappedRel, -GATE_SPAN + 2, -GATE_SPAN + 12);
      const gateScale = Math.max(0.001, nearFade * farFade);
      gate.scale.setScalar(gateScale);
    }

    // 5. Hyper-Speed Scroll-Velocity Warp Filaments (InstancedMesh, zero per-frame allocation)
    const warpMesh = warpMeshRef.current;
    if (warpMesh) {
      const warpSpan = 52;
      const streakLen = 0.28 + Math.min(absScrollVel * 6.8, 8.2) + shock * 2.2;
      warpAssets.material.opacity = 0.16 + Math.min(absScrollVel * 0.44, 0.58) + shock * 0.22;

      for (let i = 0; i < warpSeeds.length; i++) {
        const seed = warpSeeds[i]!;
        const travel = (scrollProgress * 68 + t * (1.2 + absScrollVel * 8.5)) * seed.speedMul;
        const relZ = (((seed.zOffset + travel) % warpSpan) + warpSpan) % warpSpan - warpSpan + 5;
        const r = seed.radius * aspectScale * (1 - Math.min(absScrollVel * 0.06, 0.12));
        const swirlA = seed.angle + scrollProgress * 0.55 + t * 0.04 * seed.speedMul;

        _warpDummy.position.set(
          camera.position.x + Math.cos(swirlA) * r,
          camera.position.y + Math.sin(swirlA) * r * 0.68,
          camera.position.z + relZ,
        );
        _warpDummy.rotation.set(0, 0, swirlA);

        const edgeFade =
          (1 - THREE.MathUtils.smoothstep(relZ, -1.5, 3.0)) *
          THREE.MathUtils.smoothstep(relZ, -warpSpan + 2, -warpSpan + 10);
        const thickness = seed.baseScale * edgeFade * (0.85 + Math.min(absScrollVel * 0.4, 0.6));
        _warpDummy.scale.set(
          Math.max(0.001, thickness),
          Math.max(0.001, thickness),
          Math.max(0.001, streakLen * seed.baseScale * edgeFade),
        );
        _warpDummy.updateMatrix();
        warpMesh.setMatrixAt(i, _warpDummy.matrix);
      }
      warpMesh.instanceMatrix.needsUpdate = true;
    }

    // 6. Animate composite floating obsidian & champagne-crystal monoliths across the corridor
    const zSpan = 46;
    const scrollZ = scrollProgress * 22;

    for (let i = 0; i < PRISM_SPECS.length; i++) {
      const spec = PRISM_SPECS[i]!;
      const group = prismRefs.current[i];
      if (!group) continue;

      const rawRelZ = spec.baseZ + scrollZ + t * 0.16 - camera.position.z;
      const wrappedRelZ = ((((rawRelZ + zSpan - 2) % zSpan) + zSpan) % zSpan) - zSpan + 2;
      const targetZ = camera.position.z + wrappedRelZ + shock * 1.45;
      const depthFactor = THREE.MathUtils.clamp((wrappedRelZ + zSpan) / zSpan, 0.25, 1.15);

      const driftX = Math.sin(t * 0.42 + spec.phase) * 0.65;
      const driftY = Math.cos(t * 0.36 + spec.phase * 1.3) * 0.55;

      const targetX = camera.position.x * 0.4 + spec.baseX * aspectScale + driftX + px * (1.2 + depthFactor * 0.9);
      const targetY =
        camera.position.y * 0.4 +
        spec.baseY +
        driftY -
        py * (0.9 + depthFactor * 0.65) +
        scrollVelRef.current * (1.5 * depthFactor);

      group.position.x = damp(group.position.x, targetX, dt, 3.6);
      group.position.y = damp(group.position.y, targetY, dt, 3.6);
      group.position.z = targetZ;

      const nearClip = 1 - THREE.MathUtils.smoothstep(wrappedRelZ, -2.2, 2.0);
      const farClip = THREE.MathUtils.smoothstep(wrappedRelZ, -zSpan + 2, -zSpan + 10);
      const s = spec.scale * (0.85 + 0.15 * aspectScale) * nearClip * farClip * (1 + shock * 0.1);
      group.scale.setScalar(Math.max(0.001, s));

      const core = coreRefs.current[i];
      if (core) {
        core.rotation.x = t * spec.speedX + spec.phase + py * 0.45 + scrollVelRef.current * 0.28;
        core.rotation.y = t * spec.speedY + spec.phase * 0.7 + px * 0.55 + scrollProgress * 2.8;
        core.rotation.z = t * spec.speedZ;
      }

      const collar = collarRefs.current[i];
      if (collar) {
        collar.rotation.x = spec.collarTiltX + Math.sin(t * 0.32 + spec.phase) * 0.16 - py * 0.35;
        collar.rotation.y = spec.collarTiltY + t * 0.18 + px * 0.42 - scrollProgress * 1.6;
        collar.rotation.z = t * -0.12 + spec.phase;
      }
    }

    // Demand-mode scheduling: keep full frame rate while interacting/settling, then drop to 0 FPS idle
    const now = performance.now();
    const stillActive =
      now < input.current.activeUntil ||
      shock > 0.005 ||
      absScrollVel > 0.008 ||
      smoothSpeed.current > 0.015 ||
      Math.abs(targetScroll - scrollRef.current) > 0.002 ||
      Math.abs(targetCamX - camera.position.x) > 0.005 ||
      Math.abs(targetCamY - camera.position.y) > 0.005;
    if (stillActive) invalidate();
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#050507', 0.022]} />
      <hemisphereLight args={['#F5E5C2', '#0D0C14', 0.88]} />
      <directionalLight position={[5, 6, 8]} intensity={1.55} color="#FFF8EA" />
      <pointLight ref={cursorLightRef} position={[2, 1, 4.2]} color={colors.champagne} intensity={15} distance={36} />

      {/* 1. Infinite Architectural Gold-Meridian Topography Floor */}
      <mesh
        ref={floorRef}
        geometry={floorAssets.geometry}
        material={floorAssets.material}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -5.65, -14]}
        frustumCulled={false}
      />

      {/* 2. Dense 8-Page Mouse- & Scroll-Reactive Atmosphere Dust Constellation */}
      <points ref={dustPointsRef} geometry={dustGeometry} frustumCulled={false}>
        <shaderMaterial
          uniforms={dustUniforms}
          vertexShader={depthDustVertexShader}
          fragmentShader={depthDustFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 3. Hyper-Speed Scroll-Velocity Warp Filaments (InstancedMesh) */}
      <instancedMesh
        ref={warpMeshRef}
        args={[warpAssets.geometry, warpAssets.material, warpCount]}
        frustumCulled={false}
      />

      {/* 4. Scroll-Driven Kinetic Obsidian Portal Gates (Rectangular Monoliths — Parting on Approach) */}
      {Array.from({ length: GATE_COUNT }, (_, idx) => (
        <group
          key={`gate-${idx}`}
          ref={(el) => {
            gateGroupRefs.current[idx] = el;
          }}
        >
          {/* Left Architectural Monolith Column + Gold Inner Trim */}
          <group
            ref={(el) => {
              gateLeftRefs.current[idx] = el;
            }}
            position={[-7.2, 0, 0]}
          >
            <mesh geometry={prismAssets.gatePillarGeo} material={prismAssets.gateObsidianMat} />
            <mesh
              geometry={prismAssets.gateTrimGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[0.19, 0, 0.29]}
            />
            <mesh
              geometry={prismAssets.gateFinGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[0.92, 4.55, 0.14]}
            />
            <mesh
              geometry={prismAssets.gateFinGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[0.92, -4.55, 0.14]}
            />
          </group>

          {/* Right Architectural Monolith Column + Gold Inner Trim */}
          <group
            ref={(el) => {
              gateRightRefs.current[idx] = el;
            }}
            position={[7.2, 0, 0]}
          >
            <mesh geometry={prismAssets.gatePillarGeo} material={prismAssets.gateObsidianMat} />
            <mesh
              geometry={prismAssets.gateTrimGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[-0.19, 0, 0.29]}
            />
            <mesh
              geometry={prismAssets.gateFinGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[-0.92, 4.55, 0.14]}
            />
            <mesh
              geometry={prismAssets.gateFinGeo}
              material={prismAssets.gateGoldTrimMat}
              position={[-0.92, -4.55, 0.14]}
            />
          </group>
        </group>
      ))}

      {/* 5. Composite Multi-Part Floating Obsidian & Glowing-Crystal Monoliths */}
      {PRISM_SPECS.map((spec, idx) => (
        <group
          key={idx}
          ref={(el) => {
            prismRefs.current[idx] = el;
          }}
          position={[spec.baseX, spec.baseY, spec.baseZ]}
        >
          <group
            ref={(el) => {
              coreRefs.current[idx] = el;
            }}
          >
            <mesh
              geometry={spec.shape === 'octa' ? prismAssets.octaGeo : prismAssets.icoGeo}
              material={prismAssets.obsidianFacetMat}
            />
            <mesh geometry={prismAssets.innerCrystalGeo} material={prismAssets.innerCrystalMat} />
            <lineSegments
              geometry={spec.shape === 'octa' ? prismAssets.octaEdgesGeo : prismAssets.icoEdgesGeo}
              material={prismAssets.goldEdgeMat}
            />
          </group>

          <mesh
            ref={(el) => {
              collarRefs.current[idx] = el;
            }}
            geometry={prismAssets.collarGeo}
            material={spec.bronzeCollar ? prismAssets.bronzeCollarMat : prismAssets.goldCollarMat}
            rotation={[spec.collarTiltX, spec.collarTiltY, 0]}
          />

          {spec.hasOuterFilament && (
            <mesh
              geometry={prismAssets.outerFilamentGeo}
              material={prismAssets.filamentMat}
              rotation={[spec.collarTiltX + 0.45, -spec.collarTiltY, 0.3]}
            />
          )}
        </group>
      ))}
    </>
  );
}

/* ============================================================================
   MAIN WORLD CANVAS ORCHESTRATOR
   - Full native Retina DPR preserved, single-pass WebGL rendering (zero MSAA/bloom multi-pass stall)
   - True demand-mode scheduling: smooth 60/120fps on scroll/pointer/click, 0 FPS at idle rest
   - IntersectionObserver + hidden-tab pause
   ============================================================================ */

export default function World({ mode: _mode = 'terrain', focus: _focus = 0 }: { mode: Mode; focus?: number }) {
  const gpuProfile = useMemo(() => getGpuProfile(), []);
  const root = useRef<HTMLDivElement>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const input = useRef<Input>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    yaw: -0.22,
    pitch: 0.08,
    velocity: 0,
    dragging: false,
    shock: 0,
    shockX: 0,
    shockY: -0.06,
    activeUntil: typeof performance !== 'undefined' ? performance.now() + 1600 : 0,
  });
  const { active, reduce } = useActivity(root, true);
  const motion = usePortfolioMotion();
  const stopped = motion.paused || reduce;
  const animated = active && !stopped;

  useEffect(() => {
    if (stopped) return;
    const wake = (ms = 1800) => {
      input.current.activeUntil = performance.now() + ms;
      invalidateRef.current?.();
    };
    const move = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      const dx = nx - input.current.x;
      const dy = ny - input.current.y;
      input.current.vx = THREE.MathUtils.clamp(input.current.vx * 0.48 + dx * 15, -3.2, 3.2);
      input.current.vy = THREE.MathUtils.clamp(input.current.vy * 0.48 - dy * 15, -3.2, 3.2);
      input.current.x = nx;
      input.current.y = ny;
      wake(1800);
    };
    const down = (e: PointerEvent) => {
      move(e);
      input.current.shock = 1;
      input.current.shockX = input.current.x;
      input.current.shockY = input.current.y;
      if (import.meta.env.DEV && root.current) {
        root.current.dataset['shock'] = String(Number(root.current.dataset['shock'] ?? 0) + 1);
      }
      wake(2200);
    };
    const onScroll = () => wake(2000);
    const moodObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => wake(1500))
        : null;
    moodObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-chapter-mood'],
    });
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      moodObserver?.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [stopped]);

  return (
    <div
      ref={root}
      data-rendering={animated ? 'animated' : 'idle'}
      className="terrain-surface pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, gpuProfile.maxDpr]}
        frameloop="demand"
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{
          alpha: true,
          antialias: gpuProfile.antialias,
          depth: true,
          stencil: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl, scene, camera }) => {
          gl.setPixelRatio(
            gpuProfile.isSoftware ? 1 : Math.max(1, window.devicePixelRatio || 1),
          );
          if (!gpuProfile.isSoftware) {
            try {
              gl.compile(scene, camera);
            } catch {
              // Safe fallback if a browser context defers shader compilation
            }
          }
          invalidateRef.current?.();
        }}
      >
        <Ready root={root} />
        <InvalidateBridge
          onBind={(fn) => {
            invalidateRef.current = fn;
          }}
          active={animated}
        />
        <AmbientDepthLayer input={input} reduce={stopped} profile={gpuProfile} />
      </Canvas>
    </div>
  );
}
