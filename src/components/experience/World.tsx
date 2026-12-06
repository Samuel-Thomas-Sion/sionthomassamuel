import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { monogramContours } from '@/data/monogram';
import { containsPoint, damp } from './motion';
import { usePortfolioMotion } from './MotionProvider';
import { Quality } from './Quality';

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
};

export type Mode = 'terrain' | 'monogram' | 'king' | 'medals';

let cachedSoftwareGl: boolean | null = null;
function isSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

function getCappedDpr() {
  if (typeof window === 'undefined') return 1;
  if (isSoftwareWebGL()) return 1;
  return Math.min(window.devicePixelRatio || 1, 1.75);
}

// CSS color conversion handles modern color spaces; Three receives the exact computed sRGB color.
function tokenColor(token: string, fallbackHex = '#E5C17B') {
  if (typeof document === 'undefined') return new THREE.Color(fallbackHex);
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!raw) return new THREE.Color(fallbackHex);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.Color(fallbackHex);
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
      ? new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          update();
        })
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

// Instant (<0.15ms) procedural studio equirectangular reflection texture:
// Obsidian floor, alabaster ceiling softbox, and warm champagne/bronze side rim panels.
// Eliminates @react-three/drei bundle weight and synchronous PMREM virtual-scene baking stalls.
const STUDIO_ENV_W = 64;
const STUDIO_ENV_H = 32;
let cachedStudioPixels: Uint8Array | null = null;

function getStudioEnvPixels(): Uint8Array {
  if (cachedStudioPixels) return cachedStudioPixels;
  const w = STUDIO_ENV_W;
  const h = STUDIO_ENV_H;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1); // 0 = bottom, 1 = top
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      // Base dark obsidian studio
      let r = 10;
      let g = 10;
      let b = 15;

      // Overhead crisp alabaster key softbox
      const topMask = Math.max(0, (v - 0.62) / 0.38);
      const topGlow = topMask * topMask * 215;
      r += topGlow;
      g += topGlow * 0.98;
      b += topGlow * 0.94;

      // Left brushed champagne-gold rim panel
      const leftDist = Math.abs(u - 0.22);
      const leftPanel = Math.exp(-leftDist * leftDist * 38) * Math.exp(-Math.pow(v - 0.56, 2) * 14);
      r += leftPanel * 238;
      g += leftPanel * 196;
      b += leftPanel * 116;

      // Right smoked-bronze / antique-gold counter rim panel
      const rightDist = Math.abs(u - 0.78);
      const rightPanel = Math.exp(-rightDist * rightDist * 34) * Math.exp(-Math.pow(v - 0.44, 2) * 14);
      r += rightPanel * 214;
      g += rightPanel * 170;
      b += rightPanel * 88;

      // Front warm sheen strip for prism facet highlights
      const frontDist = Math.abs(u - 0.5);
      const frontStrip = Math.exp(-frontDist * frontDist * 50) * Math.exp(-Math.pow(v - 0.68, 2) * 24);
      r += frontStrip * 180;
      g += frontStrip * 165;
      b += frontStrip * 135;

      const idx = (y * w + x) * 4;
      data[idx] = Math.min(255, r);
      data[idx + 1] = Math.min(255, g);
      data[idx + 2] = Math.min(255, b);
      data[idx + 3] = 255;
    }
  }
  cachedStudioPixels = data;
  return data;
}

function StudioEnv() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const tex = new THREE.DataTexture(getStudioEnvPixels(), STUDIO_ENV_W, STUDIO_ENV_H, THREE.RGBAFormat);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    const prev = scene.environment;
    scene.environment = tex;
    return () => {
      scene.environment = prev;
      tex.dispose();
    };
  }, [scene]);
  return null;
}

/* ============================================================================
   GLSL SHADER — Dramatic 8-Page Mouse-Reactive Champagne & Bronze Particles
   ============================================================================ */

const depthDustVertexShader = `
uniform float uTime;
uniform float uScroll;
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

  // Continuous infinite Z-space flight synchronized across all 8 sections (01-08)
  float scrollTravel = uScroll * 40.0 + uTime * (0.28 + aLayer * 0.14);
  p.z = mod(p.z + scrollTravel, 46.0) - 38.0;

  // Organic luxury floating drift
  float t = uTime * 0.34 + aPhase;
  p.x += sin(t * 0.85 + p.y * 0.25) * 0.55;
  p.y += cos(t * 0.72 + p.x * 0.22) * 0.45;

  // Project cursor accurately into this particle's depth plane for dramatic 8-page mouse reactivity
  float viewDepth = max(8.0 - p.z, 3.0);
  float planeHalfH = viewDepth * 0.466;
  float planeHalfW = planeHalfH * max(uAspect, 0.6);
  vec2 pointerWorld = vec2(uPointer.x * planeHalfW, -uPointer.y * planeHalfH);

  vec2 toParticle = p.xy - pointerWorld;
  float invRadius = 1.0 / max(planeHalfH * 0.62, 1.8);
  vec2 scaledDist = toParticle * invRadius;
  float dist2 = dot(scaledDist, scaledDist);
  float influence = exp(-dist2 * 1.15);

  // Dramatic vortex swirl + magnetic wake + forward Z-surge near cursor
  vec2 dir = normalize(toParticle + vec2(0.0001));
  vec2 tangent = vec2(-dir.y, dir.x);
  float swirlStrength = (0.82 + uSpeed * 2.2) * (0.65 + aLayer * 0.7);
  p.xy += tangent * (influence * swirlStrength * 1.48);
  p.xy += dir * (influence * (0.68 + uSpeed * 1.15));
  p.xy += uPointerVel * (influence * 3.8);
  p.z += influence * (2.65 + uSpeed * 2.4);

  // Expanding golden click shockwave ripple across all 8 pages
  vec2 shockWorld = vec2(uShockPos.x * planeHalfW, -uShockPos.y * planeHalfH);
  vec2 toShock = p.xy - shockWorld;
  float shockDist = length(toShock) / max(planeHalfH * 0.52, 1.5);
  float shockDelta = (shockDist - (1.0 - uShock) * 3.8) * 3.2;
  float shockRing = exp(-shockDelta * shockDelta) * uShock;
  vec2 shockDir = normalize(toShock + vec2(0.0001));
  p.xy += shockDir * (shockRing * 1.75);
  p.z += shockRing * 3.1;

  // Global subtle parallax shift
  p.x += uPointer.x * (1.25 + aLayer * 0.9);
  p.y -= uPointer.y * (0.95 + aLayer * 0.65);

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depth = -mvPosition.z;
  float energy = clamp(influence * (0.85 + uSpeed * 0.9) + shockRing * 1.25, 0.0, 1.5);
  float sizeBase = (30.0 * aScale * uPixelRatio) / max(depth, 1.4);
  gl_PointSize = clamp(sizeBase * (1.0 + energy * 1.18), 1.4, 20.0);

  float nearFade = smoothstep(1.2, 5.5, depth);
  float farFade = 1.0 - smoothstep(26.0, 44.0, depth);
  float shimmer = 0.6 + 0.4 * sin(uTime * 1.45 + aPhase * 3.4);
  vTone = aTone;
  vEnergy = energy;
  vAlpha = nearFade * farFade * shimmer * clamp(0.5 + aLayer * 0.18 + energy * 0.62, 0.0, 1.0);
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
  float core = smoothstep(0.5, 0.04, d);
  float halo = core * core;
  float hotCore = smoothstep(0.22, 0.0, d);
  vec3 base = mix(uBronze, uChampagne, vTone);
  vec3 energized = mix(base, uAlabaster, clamp(vEnergy * 0.55 + hotCore * 0.38, 0.0, 0.92));
  gl_FragColor = vec4(energized, halo * vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
   1. HIGH-PERFORMANCE 8-PAGE MOUSE-REACTIVE 3D ATMOSPHERE & SCULPTED PRISMS
      Shared geometries & materials, cached scrollHeight (zero per-frame reflow),
      velocity-swirling golden vortex particles + click shockwave + cursor light
   ============================================================================ */

function AmbientDepthLayer({ input, reduce }: { input: React.RefObject<Input>; reduce: boolean }) {
  const camera = useThree((s) => s.camera);
  const prismsGroupRef = useRef<THREE.Group>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const timeRef = useRef(0);
  const scrollRef = useRef(0);
  const maxScrollRef = useRef(1);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const smoothVel = useRef(new THREE.Vector2(0, 0));
  const smoothSpeed = useRef(0);

  const colors = useMemo(
    () => ({
      champagne: tokenColor('--champagne', '#E5C17B'),
      bronze: tokenColor('--smoked-bronze', '#B89867'),
      alabaster: tokenColor('--foreground', '#F8F8FA'),
    }),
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

  // 850 layered champagne-gold & smoked-bronze particles spanning all 8 pages
  const dustGeometry = useMemo(() => {
    const count = 850;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const tones = new Float32Array(count);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const rx = ((i * 0.754877666) % 1) * 2 - 1;
      const ry = ((i * 0.569840291) % 1) * 2 - 1;
      const rz = (i * 0.430159709) % 1;
      const isForeground = i % 3 === 0 ? 1 : 0;
      positions[i * 3] = rx * (isForeground ? 17 : 26);
      positions[i * 3 + 1] = ry * (isForeground ? 11.5 : 17);
      positions[i * 3 + 2] = -rz * 46 + 4;
      scales[i] = (isForeground ? 0.7 : 0.48) + ((i * 5.17) % 1) * 1.45;
      phases[i] = ((i * 2.93) % 1) * Math.PI * 2;
      tones[i] = (i * 13.37) % 1;
      layers[i] = isForeground ? 1.0 : 0.25;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aTone', new THREE.BufferAttribute(tones, 1));
    geom.setAttribute('aLayer', new THREE.BufferAttribute(layers, 1));
    return geom;
  }, []);

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uSpeed: { value: 0 },
      uShock: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: typeof window !== 'undefined' ? window.innerWidth / Math.max(window.innerHeight, 1) : 1.6 },
      uPixelRatio: { value: getCappedDpr() },
      uChampagne: { value: colors.champagne.clone() },
      uBronze: { value: colors.bronze.clone() },
      uAlabaster: { value: colors.alabaster.clone() },
    }),
    [colors],
  );

  // Shared geometries & materials for all composite obsidian-and-gold prisms (cuts GPU state switches ~10x)
  const prismAssets = useMemo(() => {
    const octaGeo = new THREE.OctahedronGeometry(1, 0);
    const collarGeo = new THREE.TorusGeometry(1.18, 0.017, 8, 44);
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: '#111017',
      metalness: 0.94,
      roughness: 0.12,
      envMapIntensity: 2.25,
    });
    const wireChampagneMat = new THREE.MeshBasicMaterial({
      color: colors.champagne,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const wireBronzeMat = new THREE.MeshBasicMaterial({
      color: colors.bronze,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const collarChampagneMat = new THREE.MeshStandardMaterial({
      color: colors.champagne,
      metalness: 0.95,
      roughness: 0.14,
      envMapIntensity: 2.0,
    });
    const collarBronzeMat = new THREE.MeshStandardMaterial({
      color: colors.bronze,
      metalness: 0.94,
      roughness: 0.16,
      envMapIntensity: 1.85,
    });
    const finialMat = new THREE.MeshStandardMaterial({
      color: colors.alabaster,
      metalness: 0.92,
      roughness: 0.12,
      emissive: colors.champagne,
      emissiveIntensity: 0.55,
    });
    return {
      octaGeo,
      collarGeo,
      obsidianMat,
      wireChampagneMat,
      wireBronzeMat,
      collarChampagneMat,
      collarBronzeMat,
      finialMat,
    };
  }, [colors]);

  // 8 sculpted composite architectural prisms flanking all 8 chapters in Z-space
  const floatingPrisms = useMemo(
    () => [
      { x: -6.9, y: 2.4, z: -6.8, scale: 1.08, rotX: 0.34, rotY: 0.24, speedX: 0.16, speedY: 0.25, bobAmp: 0.34, bobSpeed: 0.56, phase: 0.3, tone: 'champagne' as const },
      { x: 7.4, y: -1.6, z: -12.0, scale: 1.28, rotX: -0.26, rotY: 0.48, speedX: -0.12, speedY: 0.2, bobAmp: 0.38, bobSpeed: 0.49, phase: 1.4, tone: 'bronze' as const },
      { x: -7.8, y: -2.4, z: -17.4, scale: 1.16, rotX: 0.45, rotY: -0.35, speedX: 0.18, speedY: -0.22, bobAmp: 0.36, bobSpeed: 0.54, phase: 2.5, tone: 'champagne' as const },
      { x: 6.8, y: 2.7, z: -22.8, scale: 1.04, rotX: -0.38, rotY: 0.62, speedX: -0.15, speedY: 0.28, bobAmp: 0.3, bobSpeed: 0.62, phase: 3.7, tone: 'champagne' as const },
      { x: -6.5, y: 1.8, z: -28.4, scale: 1.3, rotX: 0.22, rotY: -0.5, speedX: 0.14, speedY: 0.21, bobAmp: 0.4, bobSpeed: 0.45, phase: 4.8, tone: 'bronze' as const },
      { x: 7.6, y: -2.1, z: -33.8, scale: 1.15, rotX: -0.44, rotY: 0.3, speedX: -0.14, speedY: -0.26, bobAmp: 0.34, bobSpeed: 0.58, phase: 0.8, tone: 'champagne' as const },
      { x: -7.3, y: -1.1, z: -39.4, scale: 1.24, rotX: 0.3, rotY: 0.7, speedX: 0.16, speedY: 0.23, bobAmp: 0.36, bobSpeed: 0.51, phase: 2.1, tone: 'bronze' as const },
      { x: 6.9, y: 2.1, z: -44.8, scale: 1.18, rotX: -0.28, rotY: -0.42, speedX: -0.17, speedY: 0.24, bobAmp: 0.32, bobSpeed: 0.55, phase: 3.3, tone: 'champagne' as const },
    ],
    [],
  );

  useEffect(() => {
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, -18);
    return () => {
      dustGeometry.dispose();
      prismAssets.octaGeo.dispose();
      prismAssets.collarGeo.dispose();
      prismAssets.obsidianMat.dispose();
      prismAssets.wireChampagneMat.dispose();
      prismAssets.wireBronzeMat.dispose();
      prismAssets.collarChampagneMat.dispose();
      prismAssets.collarBronzeMat.dispose();
      prismAssets.finialMat.dispose();
    };
  }, [camera, dustGeometry, prismAssets]);

  useFrame(({ gl, size }, delta) => {
    if (reduce) return;
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    // Zero forced layout reflow: uses cached maxScrollRef
    const targetScroll = THREE.MathUtils.clamp(window.scrollY / maxScrollRef.current, 0, 1);
    scrollRef.current = damp(scrollRef.current, targetScroll, dt, 4.2);

    // Responsive damped pointer + velocity tracking across all 8 pages
    smoothPointer.current.x = damp(smoothPointer.current.x, input.current.x, dt, 5.2);
    smoothPointer.current.y = damp(smoothPointer.current.y, input.current.y, dt, 5.2);
    smoothVel.current.x = damp(smoothVel.current.x, input.current.vx, dt, 7.0);
    smoothVel.current.y = damp(smoothVel.current.y, input.current.vy, dt, 7.0);
    const velDecay = Math.exp(-dt * 8.0);
    input.current.vx *= velDecay;
    input.current.vy *= velDecay;

    const instantSpeed = Math.min(Math.hypot(smoothVel.current.x, smoothVel.current.y) * 1.4, 2.2);
    smoothSpeed.current = damp(smoothSpeed.current, instantSpeed, dt, 5.5);

    // Smooth decay of interactive click shockwave
    input.current.shock = Math.max(0, input.current.shock - dt * 1.05);
    const shock = input.current.shock;

    dustUniforms.uTime.value = timeRef.current;
    dustUniforms.uScroll.value = scrollRef.current;
    dustUniforms.uPointer.value.copy(smoothPointer.current);
    dustUniforms.uPointerVel.value.copy(smoothVel.current);
    dustUniforms.uSpeed.value = smoothSpeed.current;
    dustUniforms.uShock.value = shock;
    dustUniforms.uShockPos.value.set(input.current.shockX, input.current.shockY);
    dustUniforms.uAspect.value = size.width / Math.max(size.height, 1);
    dustUniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.75);

    // Dramatic, silky parallax camera glide + subtle horizon roll across all 8 pages
    camera.position.x = damp(camera.position.x, smoothPointer.current.x * 1.85, dt, 3.4);
    camera.position.y = damp(camera.position.y, -smoothPointer.current.y * 1.15, dt, 3.4);
    camera.rotation.z = damp(camera.rotation.z, -smoothPointer.current.x * 0.032, dt, 3.2);

    // Live cursor-tracking 3D golden spotlight (also surges on click shockwave)
    if (cursorLightRef.current) {
      cursorLightRef.current.position.set(
        smoothPointer.current.x * 10.5,
        -smoothPointer.current.y * 6.5,
        3.5 - scrollRef.current * 4.0,
      );
      cursorLightRef.current.intensity = 24 + smoothSpeed.current * 24 + shock * 52;
    }

    if (prismsGroupRef.current) {
      prismsGroupRef.current.position.z = damp(prismsGroupRef.current.position.z, scrollRef.current * 35, dt, 3.8);
      const px = smoothPointer.current.x;
      const py = smoothPointer.current.y;
      const speedBoost = smoothSpeed.current;

      prismsGroupRef.current.children.forEach((child, i) => {
        const cfg = floatingPrisms[i];
        if (!cfg) return;
        const sideSign = cfg.x < 0 ? -1 : 1;
        child.rotation.x = cfg.rotX + timeRef.current * cfg.speedX + scrollRef.current * 1.1 + py * 0.62 + shock * 0.5;
        child.rotation.y =
          cfg.rotY +
          timeRef.current * cfg.speedY +
          scrollRef.current * (i % 2 === 0 ? 1.55 : -1.35) +
          px * 0.88 +
          speedBoost * 0.35 * sideSign;
        child.rotation.z = Math.sin(timeRef.current * 0.35 + cfg.phase) * 0.22 - px * 0.22;

        child.position.x = damp(child.position.x, cfg.x + px * 0.65 * sideSign, dt, 3.2);
        child.position.y = cfg.y + Math.sin(timeRef.current * cfg.bobSpeed + cfg.phase) * cfg.bobAmp - py * 0.55;

        const collar = child.children[2];
        if (collar) {
          collar.rotation.z = -timeRef.current * (0.42 + (i % 3) * 0.14) - px * 0.9;
          collar.rotation.x = Math.PI * 0.38 + Math.sin(timeRef.current * 0.5 + cfg.phase) * 0.25 + py * 0.45;
        }
      });
    }
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.68]} />
      <directionalLight position={[5, 6, 8]} intensity={2.8} color="#F8F8FA" />
      <pointLight ref={cursorLightRef} position={[0, 0, 3.5]} color={colors.champagne} intensity={26} distance={32} />
      <pointLight position={[6, -3, -18]} color={colors.bronze} intensity={16} distance={38} />
      <StudioEnv />

      {/* Dramatic Mouse-Reactive Champagne & Bronze Particle Vortex Field (All 8 Pages) */}
      <points geometry={dustGeometry} frustumCulled={false}>
        <shaderMaterial
          uniforms={dustUniforms}
          vertexShader={depthDustVertexShader}
          fragmentShader={depthDustFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 8 Composite Sculpted Obsidian & Brushed-Gold Architectural Prisms (Shared Geo & Materials) */}
      <group ref={prismsGroupRef}>
        {floatingPrisms.map((prism, idx) => {
          const isChampagne = prism.tone === 'champagne';
          const wireMat = isChampagne ? prismAssets.wireChampagneMat : prismAssets.wireBronzeMat;
          const collarMat = isChampagne ? prismAssets.collarChampagneMat : prismAssets.collarBronzeMat;
          return (
            <group
              key={idx}
              position={[prism.x, prism.y, prism.z]}
              rotation={[prism.rotX, prism.rotY, 0]}
              scale={prism.scale}
            >
              {/* Part 1: Faceted Obsidian-Titanium Outer Crystal */}
              <mesh geometry={prismAssets.octaGeo} material={prismAssets.obsidianMat} scale={[0.76, 1.34, 0.76]} />
              {/* Part 2: Brushed Champagne-Gold Wireframe Edge Filigree */}
              <mesh geometry={prismAssets.octaGeo} material={wireMat} scale={[0.81, 1.39, 0.81]} />
              {/* Part 3: Counter-Rotating Brushed-Gold Equatorial Collar */}
              <mesh geometry={prismAssets.collarGeo} material={collarMat} rotation={[Math.PI * 0.38, 0, 0]} />
              {/* Part 4 & 5: Dual Polar Diamond Finial Tips */}
              <mesh geometry={prismAssets.octaGeo} material={prismAssets.finialMat} position={[0, 1.62, 0]} scale={[0.14, 0.22, 0.14]} />
              <mesh geometry={prismAssets.octaGeo} material={prismAssets.finialMat} position={[0, -1.62, 0]} scale={[0.14, 0.22, 0.14]} />
            </group>
          );
        })}
      </group>
    </>
  );
}

/* ============================================================================
   2. OFFICIAL 3D MONOGRAM (Preserved Identity)
   ============================================================================ */

function Monogram({
  input,
  reduce,
  paused,
  root,
}: {
  input: React.RefObject<Input>;
  reduce: boolean;
  paused: boolean;
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const glintLight = useRef<THREE.PointLight>(null);
  const time = useRef(0);
  const colors = useMemo(
    () => ({
      green: tokenColor('--identity-green', '#E5C17B'),
      silver: tokenColor('--identity-silver', '#F8F8FA'),
      cyan: tokenColor('--smoked-bronze', '#B89867'),
    }),
    [],
  );
  const geometries = useMemo(
    () =>
      monogramContours.flatMap((part) => {
        const contours = part.contours;
        return contours.flatMap((contour, index) => {
          const first = contour[0];
          if (!first || contours.some((other, j) => j !== index && containsPoint(other, first))) return [];
          const shape = new THREE.Shape(contour.map((point) => new THREE.Vector2(point[0], point[1])));
          contours.forEach((other, j) => {
            const point = other[0];
            if (j !== index && point && containsPoint(contour, point)) {
              shape.holes.push(new THREE.Path(other.map((p) => new THREE.Vector2(p[0], p[1]))));
            }
          });
          const geometry = new THREE.ExtrudeGeometry(shape, {
            depth: 0.42,
            bevelEnabled: true,
            bevelThickness: 0.026,
            bevelSize: 0.018,
            bevelSegments: 3,
            steps: 1,
            curveSegments: 1,
          });
          geometry.translate(0, 0, -0.21);
          return [{ geometry, tone: part.tone }];
        });
      }),
    [],
  );

  const sparkGeometry = useMemo(() => {
    const count = 120;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 7) * 0.14;
      const r = 1.95 + ((i * 13.7) % 1) * 1.15;
      const tilt = ((i * 5.3) % 1) * 2 - 1;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.sin(a) * r * 0.85 + tilt * 0.45;
      positions[i * 3 + 2] = Math.sin(a * 2) * 0.55 + tilt * 0.4;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  useEffect(
    () => () => {
      geometries.forEach((item) => item.geometry.dispose());
      sparkGeometry.dispose();
    },
    [geometries, sparkGeometry],
  );

  useFrame((_, delta) => {
    if (!group.current || reduce || paused) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt;
      input.current.velocity *= Math.exp(-dt * 3.4);
      input.current.yaw = damp(input.current.yaw, input.current.x * 0.36, dt, 2.0);
      input.current.pitch = damp(input.current.pitch, -input.current.y * 0.22, dt, 2.4);
    }
    group.current.rotation.y = damp(group.current.rotation.y, input.current.yaw + Math.sin(time.current * 0.42) * 0.16, dt, 5.0);
    group.current.rotation.x = damp(group.current.rotation.x, input.current.pitch + Math.cos(time.current * 0.31) * 0.05, dt, 5.0);
    group.current.position.y = Math.sin(time.current * 0.78) * 0.085;
    if (rings.current) {
      rings.current.rotation.z = time.current * 0.095;
      rings.current.rotation.x = Math.sin(time.current * 0.24) * 0.14;
    }
    if (sparksRef.current) {
      sparksRef.current.rotation.z = -time.current * 0.06;
      sparksRef.current.rotation.y = time.current * 0.08;
    }
    if (glintLight.current) {
      glintLight.current.position.set(Math.cos(time.current * 0.85) * 3.8, Math.sin(time.current * 0.65) * 2.4, 3.2);
    }
    if (import.meta.env.DEV && root.current) {
      root.current.dataset['rotation'] = `${group.current.rotation.x.toFixed(3)},${group.current.rotation.y.toFixed(3)}`;
    }
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.68]} />
      <directionalLight position={[3, 4, 5]} intensity={3.2} color="#F8F8FA" />
      <pointLight ref={glintLight} position={[3.2, 1.8, 3.2]} color="#F3DFB3" intensity={22} distance={12} />
      <StudioEnv />
      <group ref={group} rotation={[0.08, -0.22, 0]}>
        {geometries.map((item, i) => (
          <mesh key={i} geometry={item.geometry}>
            <meshStandardMaterial
              color={colors[item.tone]}
              metalness={0.94}
              roughness={0.14}
              envMapIntensity={1.85}
              emissive={colors[item.tone]}
              emissiveIntensity={item.tone === 'green' ? 0.18 : 0.04}
            />
          </mesh>
        ))}
        <group ref={rings}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0.8 + i * 0.35, i * 0.6, i * 0.4]}>
              <torusGeometry args={[2.12 + i * 0.2, 0.0085, 8, 72]} />
              <meshBasicMaterial color={i === 1 ? colors.cyan : colors.green} transparent opacity={i === 1 ? 0.44 : 0.26} />
            </mesh>
          ))}
        </group>
        <points ref={sparksRef} geometry={sparkGeometry}>
          <pointsMaterial color={colors.green} size={0.032} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
        </points>
      </group>
    </>
  );
}

/* ============================================================================
   3. OLYMPIAD MEDALS & CHESS KING ARTIFACTS (Optimized Shared Geometries)
   ============================================================================ */

const labels: Record<Exclude<Mode, 'terrain'>, string> = {
  monogram: 'Interactive three-dimensional Sion monogram',
  king: 'Interactive three-dimensional chess king, drag to spin',
  medals: 'Three-dimensional Olympiad medals for the selected grade',
};

function King({
  input,
  paused,
  colors,
}: {
  input: React.RefObject<Input>;
  paused: boolean;
  colors: Record<'green' | 'silver' | 'cyan' | 'orange', THREE.Color>;
}) {
  const group = useRef<THREE.Group>(null);
  const glint = useRef<THREE.PointLight>(null);
  const time = useRef(0);
  const profile = useMemo(
    () =>
      [
        [0, -1.9],
        [1.05, -1.9],
        [1.05, -1.7],
        [0.85, -1.6],
        [0.82, -1.45],
        [0.55, -1.3],
        [0.42, -0.4],
        [0.36, 0.5],
        [0.62, 0.62],
        [0.62, 0.74],
        [0.38, 0.82],
        [0.5, 1.25],
        [0.58, 1.45],
        [0.3, 1.55],
        [0, 1.58],
      ].map(([x, y]) => new THREE.Vector2(x ?? 0, y ?? 0)),
    [],
  );
  useFrame((_, delta) => {
    if (!group.current || paused) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt + dt * 0.35;
      input.current.velocity *= Math.exp(-dt * 3);
      input.current.pitch = damp(input.current.pitch, -input.current.y * 0.2, dt, 2);
    }
    group.current.rotation.y = damp(group.current.rotation.y, input.current.yaw, dt, 6);
    group.current.rotation.x = damp(group.current.rotation.x, input.current.pitch, dt, 4);
    group.current.position.y = Math.sin(time.current * 0.8) * 0.08;
    if (glint.current) glint.current.position.set(Math.cos(time.current * 1.3) * 3, 1.5, Math.sin(time.current * 1.3) * 3);
  });
  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.55]} />
      <directionalLight position={[3, 5, 4]} intensity={2.6} />
      <pointLight ref={glint} color={colors.orange} intensity={18} distance={8} />
      <group ref={group}>
        <mesh>
          <latheGeometry args={[profile, 36]} />
          <meshStandardMaterial color={colors.silver} metalness={0.88} roughness={0.18} emissive={colors.orange} emissiveIntensity={0.05} />
        </mesh>
        <mesh>
          <latheGeometry args={[profile, 12]} />
          <meshBasicMaterial color={colors.orange} wireframe transparent opacity={0.18} />
        </mesh>
        <mesh position={[0, 1.88, 0]}>
          <boxGeometry args={[0.13, 0.62, 0.13]} />
          <meshStandardMaterial color={colors.orange} metalness={0.9} roughness={0.18} emissive={colors.orange} emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 1.94, 0]}>
          <boxGeometry args={[0.42, 0.13, 0.13]} />
          <meshStandardMaterial color={colors.orange} metalness={0.9} roughness={0.18} emissive={colors.orange} emissiveIntensity={0.35} />
        </mesh>
      </group>
    </>
  );
}

function Medals({
  input,
  paused,
  colors,
  focus,
}: {
  input: React.RefObject<Input>;
  paused: boolean;
  colors: Record<'green' | 'silver' | 'cyan' | 'orange', THREE.Color>;
  focus: number;
}) {
  const items = useRef<(THREE.Group | null)[]>([]);
  const orbitGlint = useRef<THREE.PointLight>(null);
  const dustRef = useRef<THREE.Points>(null);
  const time = useRef(0);
  const tones = useMemo(() => [colors.green, colors.orange, colors.silver], [colors]);

  const sharedGeo = useMemo(
    () => ({
      coin: new THREE.CylinderGeometry(0.86, 0.86, 0.14, 48),
      bezel: new THREE.TorusGeometry(0.87, 0.068, 12, 48),
      relief: new THREE.TorusGeometry(0.64, 0.018, 8, 44),
      emblem: new THREE.OctahedronGeometry(0.24, 0),
      haloA: new THREE.TorusGeometry(1.28, 0.008, 6, 64),
      haloB: new THREE.TorusGeometry(1.44, 0.006, 6, 64),
    }),
    [],
  );

  const reliefMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.silver, metalness: 0.92, roughness: 0.16, envMapIntensity: 1.7 }),
    [colors],
  );

  const haloGeometry = useMemo(() => {
    const count = 72;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = ((i * 0.6180339) % 1) * 9.5 - 4.75;
      pos[i * 3 + 1] = ((i * 0.381966) % 1) * 2.8 - 1.4;
      pos[i * 3 + 2] = ((i * 0.754877) % 1) * 3.0 - 1.8;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geom;
  }, []);

  useEffect(
    () => () => {
      haloGeometry.dispose();
      sharedGeo.coin.dispose();
      sharedGeo.bezel.dispose();
      sharedGeo.relief.dispose();
      sharedGeo.emblem.dispose();
      sharedGeo.haloA.dispose();
      sharedGeo.haloB.dispose();
      reliefMat.dispose();
    },
    [haloGeometry, sharedGeo, reliefMat],
  );

  useFrame((_, delta) => {
    if (paused) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt;
      input.current.velocity *= Math.exp(-dt * 3.2);
    }
    if (orbitGlint.current) {
      orbitGlint.current.position.set(
        Math.sin(time.current * 1.1) * 3.6 + input.current.x * 1.8,
        1.4 + Math.cos(time.current * 0.7) * 0.6 - input.current.y * 1.1,
        3.2,
      );
    }
    if (dustRef.current) {
      dustRef.current.rotation.y = Math.sin(time.current * 0.12) * 0.15;
    }
    items.current.forEach((g, i) => {
      if (!g) return;
      const on = i === focus;
      const offset = i - focus;
      const s = damp(g.scale.x, on ? 1.32 : 0.74, dt, 5.5);
      g.scale.setScalar(s);
      g.position.x = damp(g.position.x, offset * 2.45, dt, 4.8);
      g.position.z = damp(g.position.z, on ? 0.75 : -0.95 - Math.abs(offset) * 0.35, dt, 4.8);
      g.position.y = damp(
        g.position.y,
        (on ? 0.08 : -0.1) + Math.sin(time.current * 1.25 + i * 1.4) * (on ? 0.11 : 0.07),
        dt,
        5,
      );
      const targetRotY = (on ? input.current.yaw : offset * -0.45) + time.current * (on ? 0.72 : 0.24) + i * 0.8;
      g.rotation.y = damp(g.rotation.y, targetRotY, dt, 5.5);
      g.rotation.x = damp(g.rotation.x, (on ? -input.current.y * 0.28 : 0.08) + Math.sin(time.current * 0.6 + i) * 0.05, dt, 5);
    });
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.68]} />
      <directionalLight position={[2, 4, 5]} intensity={3.1} color="#F8F8FA" />
      <pointLight ref={orbitGlint} position={[0, 1.5, 3.2]} color="#F3DFB3" intensity={24} distance={10} />
      <StudioEnv />

      <points ref={dustRef} geometry={haloGeometry}>
        <pointsMaterial
          color={colors.green}
          size={0.036}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {tones.map((tone, i) => (
        <group
          key={i}
          ref={(el) => {
            items.current[i] = el;
          }}
          position={[(i - focus) * 2.45, 0, 0]}
        >
          <mesh geometry={sharedGeo.coin} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              color={tone}
              metalness={0.94}
              roughness={0.14}
              envMapIntensity={1.85}
              emissive={tone}
              emissiveIntensity={i === focus ? 0.2 : 0.04}
            />
          </mesh>
          <mesh geometry={sharedGeo.bezel}>
            <meshStandardMaterial color={tone} metalness={0.95} roughness={0.12} envMapIntensity={1.9} />
          </mesh>
          <mesh geometry={sharedGeo.relief} material={reliefMat} position={[0, 0, 0.076]} />
          <mesh geometry={sharedGeo.relief} material={reliefMat} position={[0, 0, -0.076]} />
          <mesh geometry={sharedGeo.emblem} position={[0, 0, 0.082]} rotation={[0, 0, Math.PI / 4]}>
            <meshStandardMaterial
              color={colors.silver}
              metalness={0.94}
              roughness={0.12}
              emissive={tone}
              emissiveIntensity={i === focus ? 0.35 : 0.08}
            />
          </mesh>
          <mesh geometry={sharedGeo.haloA} rotation={[1.18, 0.32, 0]}>
            <meshBasicMaterial color={tone} transparent opacity={i === focus ? 0.5 : 0.22} />
          </mesh>
          <mesh geometry={sharedGeo.haloB} rotation={[-0.64, 1.05, 0]}>
            <meshBasicMaterial color={colors.cyan} transparent opacity={i === focus ? 0.34 : 0.14} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/* ============================================================================
   MAIN WORLD CANVAS ORCHESTRATOR
   ============================================================================ */

export default function World({ mode, focus = 0 }: { mode: Mode; focus?: number }) {
  const isBackground = mode === 'terrain';
  const interactive = !isBackground;
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);
  const artifactColors = useMemo(
    () => ({
      green: tokenColor('--green', '#E5C17B'),
      silver: tokenColor('--identity-silver', '#F8F8FA'),
      cyan: tokenColor('--cyan', '#BFC6CE'),
      orange: tokenColor('--orange', '#D4AF37'),
    }),
    [],
  );
  const root = useRef<HTMLDivElement>(null);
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
    shockY: 0,
  });
  const last = useRef({ x: 0, y: 0 });
  const { active, reduce } = useActivity(root, mode === 'terrain');
  const motion = usePortfolioMotion();
  const stopped = motion.paused || reduce;
  const animated = active && !stopped;
  const initialDpr = useMemo(() => (softwareGl ? 1 : Math.min(getCappedDpr(), 1.5)), [softwareGl]);

  useEffect(() => {
    if (!isBackground || stopped) return;
    const move = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      const dx = nx - input.current.x;
      const dy = ny - input.current.y;
      input.current.vx = THREE.MathUtils.clamp(input.current.vx * 0.45 + dx * 12, -2.5, 2.5);
      input.current.vy = THREE.MathUtils.clamp(input.current.vy * 0.45 - dy * 12, -2.5, 2.5);
      input.current.x = nx;
      input.current.y = ny;
    };
    const down = (e: PointerEvent) => {
      move(e);
      input.current.shock = 1;
      input.current.shockX = input.current.x;
      input.current.shockY = input.current.y;
      if (import.meta.env.DEV && root.current) {
        root.current.dataset['shock'] = String(Number(root.current.dataset['shock'] ?? 0) + 1);
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
    };
  }, [isBackground, stopped]);

  const surfaceClass =
    mode === 'terrain'
      ? 'terrain-surface pointer-events-none'
      : mode === 'monogram'
        ? 'monogram-surface'
        : `artifact-surface artifact-${mode}`;

  const cameraConfig =
    mode === 'terrain'
      ? { position: [0, 0, 8] as [number, number, number], fov: 50 }
      : mode === 'king'
        ? { position: [0, 0.6, 7] as [number, number, number], fov: 40 }
        : { position: [0, 0, 6.5] as [number, number, number], fov: 42 };

  return (
    <div
      ref={root}
      data-rendering={animated ? 'animated' : 'idle'}
      className={surfaceClass}
      role={interactive ? 'group' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? labels[mode] : undefined}
      aria-hidden={isBackground ? true : undefined}
      onKeyDown={(e) => {
        if (!interactive || stopped || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
        e.preventDefault();
        if (e.key === 'Home') {
          input.current.yaw = -0.22;
          input.current.pitch = 0.08;
        } else {
          input.current.yaw += e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0;
          input.current.pitch = THREE.MathUtils.clamp(
            input.current.pitch + (e.key === 'ArrowUp' ? -0.15 : e.key === 'ArrowDown' ? 0.15 : 0),
            -0.6,
            0.6,
          );
        }
      }}
      onPointerDown={(e) => {
        if (!interactive || stopped || (e.target as HTMLElement).closest('button')) return;
        input.current.dragging = true;
        input.current.shock = 1;
        last.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!interactive || stopped) return;
        const r = e.currentTarget.getBoundingClientRect();
        input.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        input.current.y = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (input.current.dragging) {
          const dx = e.clientX - last.current.x;
          input.current.yaw += dx * 0.012;
          input.current.pitch = THREE.MathUtils.clamp(input.current.pitch + (e.clientY - last.current.y) * 0.008, -0.6, 0.6);
          input.current.velocity = dx * 0.18;
          last.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerLeave={() => {
        if (!input.current.dragging) {
          input.current.x = 0;
          input.current.y = 0;
        }
      }}
      onPointerUp={() => {
        input.current.dragging = false;
      }}
      onPointerCancel={() => {
        input.current.dragging = false;
      }}
    >
      <Canvas
        dpr={[1, getCappedDpr()]}
        frameloop={animated ? 'always' : 'demand'}
        camera={cameraConfig}
        gl={{
          alpha: true,
          antialias: !softwareGl,
          depth: true,
          stencil: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          gl.setPixelRatio(initialDpr);
        }}
      >
        <Ready root={root} />
        <Quality animated={animated} root={root} />
        {mode === 'terrain' ? (
          <AmbientDepthLayer input={input} reduce={stopped} />
        ) : mode === 'monogram' ? (
          <Monogram input={input} reduce={reduce} paused={stopped} root={root} />
        ) : mode === 'king' ? (
          <King input={input} paused={stopped} colors={artifactColors} />
        ) : (
          <Medals input={input} paused={stopped} colors={artifactColors} focus={focus} />
        )}
      </Canvas>
    </div>
  );
}