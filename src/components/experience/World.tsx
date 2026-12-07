import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { monogramContours } from '@/data/monogram';
import { containsPoint, damp } from './motion';
import { usePortfolioMotion } from './MotionProvider';
import { Quality } from './Quality';
import { getGpuProfile, type GpuProfile } from './gpuTier';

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

/** Exposes R3F's invalidate() outside Canvas so demand-mode artifact canvases wake cleanly on user input or focus change. */
function InvalidateBridge({
  onBind,
  focus,
  active,
}: {
  onBind: (fn: () => void) => void;
  focus: number;
  active: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    onBind(invalidate);
  }, [invalidate, onBind]);
  useEffect(() => {
    if (active) invalidate();
  }, [focus, active, invalidate]);
  return null;
}

/* ============================================================================
   GLSL SHADER — Dramatic Dense 8-Page Mouse-Reactive Champagne & Bronze Field
   High-density multi-depth star & ember dust with wide orbital vortex swirl,
   magnetic wake, forward Z-surge, incandescent core ignition, and click shockwaves.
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
  float scrollTravel = uScroll * 44.0 + uTime * (0.34 + aLayer * 0.22);
  p.z = mod(p.z + scrollTravel, 50.0) - 41.0;

  // Organic multi-frequency floating drift
  float t = uTime * 0.42 + aPhase;
  p.x += sin(t * 0.92 + p.y * 0.28) * (0.48 + aLayer * 0.24);
  p.y += cos(t * 0.78 + p.x * 0.24) * (0.4 + aLayer * 0.2);

  // Project cursor into each particle's depth plane for dramatic 8-page mouse reactivity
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

  // Dramatic orbital vortex swirl + magnetic parting + comet velocity wake + forward Z-surge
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

  // Dramatic full-viewport cursor parallax shift across depth layers
  p.x += uPointer.x * (1.85 + aLayer * 1.35);
  p.y -= uPointer.y * (1.35 + aLayer * 0.95);

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depth = -mvPosition.z;
  float energy = clamp(influence * (1.05 + uSpeed * 1.15) + shockRing * 1.65, 0.0, 2.0);
  float sizeBase = (29.0 * aScale * uPixelRatio) / max(depth, 1.5);
  gl_PointSize = clamp(sizeBase * (1.0 + energy * 1.15), 1.6, 17.5);

  float nearFade = smoothstep(1.1, 4.8, depth);
  float farFade = 1.0 - smoothstep(28.0, 47.0, depth);
  float shimmer = 0.58 + 0.42 * sin(uTime * 1.65 + aPhase * 3.8);
  vTone = aTone;
  vEnergy = energy;
  vAlpha = nearFade * farFade * shimmer * clamp(0.46 + aLayer * 0.24 + energy * 0.72, 0.0, 1.0);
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
  float core = smoothstep(0.5, 0.03, d);
  float halo = pow(core, 1.85);
  float hotCore = smoothstep(0.24, 0.0, d);
  // Subtle celestial star cross-glint on energized particles near cursor/shockwave
  float starCross = exp(-abs(uv.x) * 18.0) * exp(-abs(uv.y) * 5.0) + exp(-abs(uv.y) * 18.0) * exp(-abs(uv.x) * 5.0);
  float spark = halo + starCross * clamp(vEnergy * 0.32, 0.0, 0.45);
  vec3 base = mix(uBronze, uChampagne, vTone);
  vec3 energized = mix(base, uAlabaster, clamp(vEnergy * 0.62 + hotCore * 0.44, 0.0, 0.96));
  gl_FragColor = vec4(energized, clamp(spark * vAlpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
   1. DRAMATIC 8-PAGE MOUSE-REACTIVE 3D ATMOSPHERE & 8 SCULPTED 5-PART PRISMS
      - Adaptive dense starfield (1,500 / 1,000 / 550 dots based on GPU tier)
      - All 8 5-part Obsidian & Brushed-Gold Prisms (shared geometries & materials)
      - Cached scrollHeight (zero per-frame layout reflow)
      - Strict GPU resource disposal on unmount
   ============================================================================ */

function AmbientDepthLayer({
  input,
  reduce,
  profile,
}: {
  input: React.RefObject<Input>;
  reduce: boolean;
  profile: GpuProfile;
}) {
  const camera = useThree((s) => s.camera);
  const prismsGroupRef = useRef<THREE.Group>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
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

  // Dense, multi-layered champagne-gold, smoked-bronze & alabaster dot constellation spanning all 8 pages
  const dustGeometry = useMemo(() => {
    const count = profile.particleCount;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const tones = new Float32Array(count);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Quasi-random plastic-constant Halton-like distribution for even lush coverage across wide & tall screens
      const rx = ((i * 0.754877666) % 1) * 2 - 1;
      const ry = ((i * 0.569840291) % 1) * 2 - 1;
      const rz = (i * 0.430159709) % 1;
      const bucket = i % 5;
      const layer = bucket === 0 ? 1.0 : bucket <= 2 ? 0.55 : 0.18;
      const spreadX = layer > 0.8 ? 19 : layer > 0.4 ? 26 : 34;
      const spreadY = layer > 0.8 ? 12.5 : layer > 0.4 ? 17.5 : 23;
      positions[i * 3] = rx * spreadX;
      positions[i * 3 + 1] = ry * spreadY;
      positions[i * 3 + 2] = -rz * 50 + 5;
      scales[i] = (layer > 0.8 ? 0.78 : layer > 0.4 ? 0.56 : 0.4) + ((i * 5.17) % 1) * 1.32;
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

  // Shared high-craft geometries & materials across all 8 5-part architectural prisms (zero PMREM bake)
  const prismAssets = useMemo(() => {
    const octaGeo = new THREE.OctahedronGeometry(1, 0);
    const collarGeo = new THREE.TorusGeometry(1.22, 0.02, 8, profile.prismCollarSegments);
    const finialGeo = new THREE.OctahedronGeometry(0.145, 0);
    const obsidianMat = new THREE.MeshPhongMaterial({
      color: '#1b1824',
      specular: '#FFF1D2',
      emissive: '#1e1608',
      shininess: 185,
      flatShading: true,
    });
    const wireChampagneMat = new THREE.MeshBasicMaterial({
      color: colors.champagne,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const wireBronzeMat = new THREE.MeshBasicMaterial({
      color: colors.bronze,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    const collarChampagneMat = new THREE.MeshPhongMaterial({
      color: colors.champagne,
      specular: '#FFF9E8',
      emissive: '#584115',
      shininess: 165,
    });
    const collarBronzeMat = new THREE.MeshPhongMaterial({
      color: colors.bronze,
      specular: '#F5E4BC',
      emissive: '#3D2B10',
      shininess: 145,
    });
    const finialChampagneMat = new THREE.MeshPhongMaterial({
      color: '#F7E7C4',
      specular: '#FFFFFF',
      emissive: '#9B7526',
      shininess: 210,
      flatShading: true,
    });
    const finialBronzeMat = new THREE.MeshPhongMaterial({
      color: '#E5C17B',
      specular: '#FFF6DE',
      emissive: '#6E5019',
      shininess: 180,
      flatShading: true,
    });
    return {
      octaGeo,
      collarGeo,
      finialGeo,
      obsidianMat,
      wireChampagneMat,
      wireBronzeMat,
      collarChampagneMat,
      collarBronzeMat,
      finialChampagneMat,
      finialBronzeMat,
    };
  }, [colors, profile.prismCollarSegments]);

  // All 8 sculpted 5-part flanking obsidian-and-gold architectural prisms spanning sections 01-08
  const floatingPrisms = useMemo(
    () => [
      { x: -7.0, y: 2.35, z: -6.2, scale: 1.16, rotX: 0.34, rotY: 0.24, speedX: 0.16, speedY: 0.26, bobAmp: 0.36, bobSpeed: 0.56, phase: 0.3, tone: 'champagne' as const },
      { x: 7.45, y: -1.45, z: -11.4, scale: 1.34, rotX: -0.26, rotY: 0.48, speedX: -0.13, speedY: 0.22, bobAmp: 0.4, bobSpeed: 0.49, phase: 1.4, tone: 'bronze' as const },
      { x: -7.75, y: -2.15, z: -16.8, scale: 1.22, rotX: 0.45, rotY: -0.35, speedX: 0.19, speedY: -0.24, bobAmp: 0.38, bobSpeed: 0.54, phase: 2.5, tone: 'champagne' as const },
      { x: 7.05, y: 2.55, z: -22.2, scale: 1.14, rotX: -0.38, rotY: 0.62, speedX: -0.16, speedY: 0.29, bobAmp: 0.34, bobSpeed: 0.62, phase: 3.7, tone: 'champagne' as const },
      { x: -6.95, y: 1.75, z: -27.8, scale: 1.32, rotX: 0.22, rotY: -0.5, speedX: 0.15, speedY: 0.23, bobAmp: 0.4, bobSpeed: 0.45, phase: 4.8, tone: 'bronze' as const },
      { x: 7.4, y: -1.95, z: -33.4, scale: 1.24, rotX: -0.44, rotY: 0.3, speedX: -0.15, speedY: -0.27, bobAmp: 0.36, bobSpeed: 0.58, phase: 0.8, tone: 'champagne' as const },
      { x: -7.5, y: -1.55, z: -39.2, scale: 1.18, rotX: 0.32, rotY: 0.42, speedX: 0.17, speedY: 0.24, bobAmp: 0.35, bobSpeed: 0.52, phase: 2.1, tone: 'bronze' as const },
      { x: 6.85, y: 2.05, z: -45.0, scale: 1.28, rotX: -0.3, rotY: -0.38, speedX: -0.14, speedY: 0.25, bobAmp: 0.38, bobSpeed: 0.48, phase: 4.1, tone: 'champagne' as const },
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
      prismAssets.finialGeo.dispose();
      prismAssets.obsidianMat.dispose();
      prismAssets.wireChampagneMat.dispose();
      prismAssets.wireBronzeMat.dispose();
      prismAssets.collarChampagneMat.dispose();
      prismAssets.collarBronzeMat.dispose();
      prismAssets.finialChampagneMat.dispose();
      prismAssets.finialBronzeMat.dispose();
    };
  }, [camera, dustGeometry, prismAssets]);

  useFrame(({ gl, size }, delta) => {
    if (reduce) return;
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    // Zero forced layout reflow: uses cached maxScrollRef
    const targetScroll = THREE.MathUtils.clamp(window.scrollY / maxScrollRef.current, 0, 1);
    scrollRef.current = damp(scrollRef.current, targetScroll, dt, 4.4);

    // Responsive damped pointer + velocity tracking across all 8 pages
    smoothPointer.current.x = damp(smoothPointer.current.x, input.current.x, dt, 6.2);
    smoothPointer.current.y = damp(smoothPointer.current.y, input.current.y, dt, 6.2);
    smoothVel.current.x = damp(smoothVel.current.x, input.current.vx, dt, 7.6);
    smoothVel.current.y = damp(smoothVel.current.y, input.current.vy, dt, 7.6);
    const velDecay = Math.exp(-dt * 7.2);
    input.current.vx *= velDecay;
    input.current.vy *= velDecay;

    const instantSpeed = Math.min(Math.hypot(smoothVel.current.x, smoothVel.current.y) * 1.65, 2.8);
    smoothSpeed.current = damp(smoothSpeed.current, instantSpeed, dt, 6.0);

    // Smooth decay of interactive click shockwave
    input.current.shock = Math.max(0, input.current.shock - dt * 0.95);
    const shock = input.current.shock;

    dustUniforms.uTime.value = timeRef.current;
    dustUniforms.uScroll.value = scrollRef.current;
    dustUniforms.uPointer.value.copy(smoothPointer.current);
    dustUniforms.uPointerVel.value.copy(smoothVel.current);
    dustUniforms.uSpeed.value = smoothSpeed.current;
    dustUniforms.uShock.value = shock;
    dustUniforms.uShockPos.value.set(input.current.shockX, input.current.shockY);
    dustUniforms.uAspect.value = size.width / Math.max(size.height, 1);
    dustUniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), profile.maxDpr);

    // Dramatic, silky parallax camera glide + horizon roll across all 8 pages
    camera.position.x = damp(camera.position.x, smoothPointer.current.x * 2.45, dt, 3.6);
    camera.position.y = damp(camera.position.y, -smoothPointer.current.y * 1.55, dt, 3.6);
    camera.rotation.z = damp(camera.rotation.z, -smoothPointer.current.x * 0.044, dt, 3.4);

    // Live cursor-tracking 3D golden spotlight (surges dramatically on speed & click shockwave)
    if (cursorLightRef.current) {
      cursorLightRef.current.position.set(
        smoothPointer.current.x * 11.5,
        -smoothPointer.current.y * 7.2,
        3.8 - scrollRef.current * 4.5,
      );
      cursorLightRef.current.intensity = 30 + smoothSpeed.current * 32 + shock * 72;
    }
    if (rimLightRef.current) {
      rimLightRef.current.position.set(
        -smoothPointer.current.x * 8.5,
        smoothPointer.current.y * 5.5,
        -6.0 - scrollRef.current * 6.0,
      );
    }

    if (prismsGroupRef.current) {
      prismsGroupRef.current.position.z = damp(prismsGroupRef.current.position.z, scrollRef.current * 39, dt, 4.0);
      const px = smoothPointer.current.x;
      const py = smoothPointer.current.y;
      const speedBoost = smoothSpeed.current;

      prismsGroupRef.current.children.forEach((child, i) => {
        const cfg = floatingPrisms[i];
        if (!cfg) return;
        const sideSign = cfg.x < 0 ? -1 : 1;
        child.rotation.x = cfg.rotX + timeRef.current * cfg.speedX + scrollRef.current * 1.15 + py * 0.85 + shock * 0.72;
        child.rotation.y =
          cfg.rotY +
          timeRef.current * cfg.speedY +
          scrollRef.current * (i % 2 === 0 ? 1.65 : -1.45) +
          px * 1.15 +
          speedBoost * 0.52 * sideSign;
        child.rotation.z = Math.sin(timeRef.current * 0.35 + cfg.phase) * 0.24 - px * 0.28;

        child.position.x = damp(child.position.x, cfg.x + px * 0.95 * sideSign, dt, 3.4);
        child.position.y = cfg.y + Math.sin(timeRef.current * cfg.bobSpeed + cfg.phase) * cfg.bobAmp - py * 0.78;

        const collar = child.children[2];
        if (collar) {
          collar.rotation.z = -timeRef.current * (0.48 + (i % 3) * 0.15) - px * 1.25 - shock * 0.9;
          collar.rotation.x = Math.PI * 0.38 + Math.sin(timeRef.current * 0.5 + cfg.phase) * 0.28 + py * 0.6;
        }
      });
    }
  });

  return (
    <>
      <hemisphereLight args={['#F7E7C4', '#161420', 0.95]} />
      <directionalLight position={[5, 6, 8]} intensity={2.6} color="#FFF9EC" />
      <directionalLight position={[-7, 2, 2]} intensity={1.9} color="#E5C17B" />
      <pointLight ref={cursorLightRef} position={[0, 0, 3.8]} color={colors.champagne} intensity={30} distance={36} />
      <pointLight ref={rimLightRef} position={[0, 0, -6]} color={colors.bronze} intensity={16} distance={34} />

      {/* Dramatic Dense Mouse-Reactive Champagne & Bronze Particle Vortex Field (All 8 Pages) */}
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

      {/* 8 Sculpted 5-Part Obsidian & Brushed-Gold Architectural Prisms (Shared Geometries & Materials) */}
      <group ref={prismsGroupRef}>
        {floatingPrisms.map((prism, idx) => {
          const isChampagne = prism.tone === 'champagne';
          const wireMat = isChampagne ? prismAssets.wireChampagneMat : prismAssets.wireBronzeMat;
          const collarMat = isChampagne ? prismAssets.collarChampagneMat : prismAssets.collarBronzeMat;
          const finialMat = isChampagne ? prismAssets.finialChampagneMat : prismAssets.finialBronzeMat;
          return (
            <group
              key={idx}
              position={[prism.x, prism.y, prism.z]}
              rotation={[prism.rotX, prism.rotY, 0]}
              scale={prism.scale}
            >
              {/* 1. Faceted Obsidian-Titanium Outer Crystal */}
              <mesh geometry={prismAssets.octaGeo} material={prismAssets.obsidianMat} scale={[0.76, 1.36, 0.76]} />
              {/* 2. Brushed Champagne-Gold Wireframe Edge Filigree */}
              <mesh geometry={prismAssets.octaGeo} material={wireMat} scale={[0.82, 1.42, 0.82]} />
              {/* 3. Counter-Rotating Brushed-Gold Equatorial Collar */}
              <mesh geometry={prismAssets.collarGeo} material={collarMat} rotation={[Math.PI * 0.38, 0, 0]} />
              {/* 4. North Polar Diamond Finial */}
              <mesh geometry={prismAssets.finialGeo} material={finialMat} position={[0, 1.66, 0]} />
              {/* 5. South Polar Diamond Finial */}
              <mesh geometry={prismAssets.finialGeo} material={finialMat} position={[0, -1.66, 0]} />
            </group>
          );
        })}
      </group>
    </>
  );
}

/* ============================================================================
   2. OFFICIAL 3D MONOGRAM (Preserved Identity + Demand-Mode Idle Settling)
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
  const invalidate = useThree((s) => s.invalidate);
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

  const sharedAssets = useMemo(() => {
    const matGreen = new THREE.MeshStandardMaterial({
      color: colors.green,
      metalness: 0.94,
      roughness: 0.14,
      emissive: colors.green,
      emissiveIntensity: 0.18,
    });
    const matSilver = new THREE.MeshStandardMaterial({
      color: colors.silver,
      metalness: 0.94,
      roughness: 0.14,
      emissive: colors.silver,
      emissiveIntensity: 0.04,
    });
    const ringGeos = [0, 1, 2].map((i) => new THREE.TorusGeometry(2.12 + i * 0.2, 0.0085, 8, 64));
    const ringMatGold = new THREE.MeshBasicMaterial({ color: colors.green, transparent: true, opacity: 0.26 });
    const ringMatCyan = new THREE.MeshBasicMaterial({ color: colors.cyan, transparent: true, opacity: 0.44 });
    const sparkMat = new THREE.PointsMaterial({
      color: colors.green,
      size: 0.032,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    return { matGreen, matSilver, ringGeos, ringMatGold, ringMatCyan, sparkMat };
  }, [colors]);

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
      sharedAssets.matGreen.dispose();
      sharedAssets.matSilver.dispose();
      sharedAssets.ringGeos.forEach((g) => g.dispose());
      sharedAssets.ringMatGold.dispose();
      sharedAssets.ringMatCyan.dispose();
      sharedAssets.sparkMat.dispose();
    },
    [geometries, sparkGeometry, sharedAssets],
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
    const targetY = input.current.yaw + Math.sin(time.current * 0.42) * 0.16;
    const targetX = input.current.pitch + Math.cos(time.current * 0.31) * 0.05;
    group.current.rotation.y = damp(group.current.rotation.y, targetY, dt, 5.0);
    group.current.rotation.x = damp(group.current.rotation.x, targetX, dt, 5.0);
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
    const stillMoving =
      input.current.dragging ||
      Math.abs(input.current.velocity) > 0.008 ||
      Math.abs(group.current.rotation.y - targetY) > 0.004 ||
      Math.abs(group.current.rotation.x - targetX) > 0.004 ||
      performance.now() < input.current.activeUntil;
    if (stillMoving) invalidate();
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.85]} />
      <directionalLight position={[3, 4, 5]} intensity={3.0} color="#FFF8E8" />
      <directionalLight position={[-4, 1, 2]} intensity={1.8} color={colors.green} />
      <pointLight ref={glintLight} position={[3.2, 1.8, 3.2]} color="#F3DFB3" intensity={22} distance={12} />
      <group ref={group} rotation={[0.08, -0.22, 0]}>
        {geometries.map((item, i) => (
          <mesh
            key={i}
            geometry={item.geometry}
            material={item.tone === 'green' ? sharedAssets.matGreen : sharedAssets.matSilver}
          />
        ))}
        <group ref={rings}>
          {sharedAssets.ringGeos.map((geo, i) => (
            <mesh
              key={i}
              geometry={geo}
              material={i === 1 ? sharedAssets.ringMatCyan : sharedAssets.ringMatGold}
              rotation={[0.8 + i * 0.35, i * 0.6, i * 0.4]}
            />
          ))}
        </group>
        <points ref={sparksRef} geometry={sparkGeometry} material={sharedAssets.sparkMat} />
      </group>
    </>
  );
}

/* ============================================================================
   3. OLYMPIAD MEDALS & CHESS KING ARTIFACTS (Demand-Mode + Strict Disposal)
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
  latheSegments,
}: {
  input: React.RefObject<Input>;
  paused: boolean;
  colors: Record<'green' | 'silver' | 'cyan' | 'orange', THREE.Color>;
  latheSegments: number;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const glint = useRef<THREE.PointLight>(null);
  const time = useRef(0);

  const assets = useMemo(() => {
    const profile = [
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
    ].map(([x, y]) => new THREE.Vector2(x ?? 0, y ?? 0));

    const bodyGeo = new THREE.LatheGeometry(profile, latheSegments);
    const wireGeo = new THREE.LatheGeometry(profile, 12);
    const crossVGeo = new THREE.BoxGeometry(0.13, 0.62, 0.13);
    const crossHGeo = new THREE.BoxGeometry(0.42, 0.13, 0.13);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: colors.silver,
      metalness: 0.88,
      roughness: 0.18,
      emissive: colors.orange,
      emissiveIntensity: 0.05,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: colors.orange,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const crossMat = new THREE.MeshStandardMaterial({
      color: colors.orange,
      metalness: 0.9,
      roughness: 0.18,
      emissive: colors.orange,
      emissiveIntensity: 0.35,
    });
    return { bodyGeo, wireGeo, crossVGeo, crossHGeo, bodyMat, wireMat, crossMat };
  }, [colors, latheSegments]);

  useEffect(
    () => () => {
      assets.bodyGeo.dispose();
      assets.wireGeo.dispose();
      assets.crossVGeo.dispose();
      assets.crossHGeo.dispose();
      assets.bodyMat.dispose();
      assets.wireMat.dispose();
      assets.crossMat.dispose();
    },
    [assets],
  );

  useFrame((_, delta) => {
    if (!group.current || paused) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt;
      input.current.velocity *= Math.exp(-dt * 3.2);
      input.current.pitch = damp(input.current.pitch, -input.current.y * 0.2, dt, 2.4);
    }
    group.current.rotation.y = damp(group.current.rotation.y, input.current.yaw, dt, 6);
    group.current.rotation.x = damp(group.current.rotation.x, input.current.pitch, dt, 4);
    group.current.position.y = Math.sin(time.current * 0.8) * 0.06;
    if (glint.current) {
      glint.current.position.set(Math.cos(time.current * 1.1) * 3, 1.5, Math.sin(time.current * 1.1) * 3);
    }
    const stillMoving =
      input.current.dragging ||
      Math.abs(input.current.velocity) > 0.008 ||
      Math.abs(group.current.rotation.y - input.current.yaw) > 0.004 ||
      Math.abs(group.current.rotation.x - input.current.pitch) > 0.004 ||
      performance.now() < input.current.activeUntil;
    if (stillMoving) invalidate();
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.55]} />
      <directionalLight position={[3, 5, 4]} intensity={2.6} />
      <pointLight ref={glint} color={colors.orange} intensity={18} distance={8} />
      <group ref={group}>
        <mesh geometry={assets.bodyGeo} material={assets.bodyMat} />
        <mesh geometry={assets.wireGeo} material={assets.wireMat} />
        <mesh geometry={assets.crossVGeo} material={assets.crossMat} position={[0, 1.88, 0]} />
        <mesh geometry={assets.crossHGeo} material={assets.crossMat} position={[0, 1.94, 0]} />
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
  const invalidate = useThree((s) => s.invalidate);
  const items = useRef<(THREE.Group | null)[]>([]);
  const orbitGlint = useRef<THREE.PointLight>(null);
  const dustRef = useRef<THREE.Points>(null);
  const time = useRef(0);
  const focusChangedUntil = useRef(0);
  const tones = useMemo(() => [colors.green, colors.orange, colors.silver], [colors]);

  useEffect(() => {
    focusChangedUntil.current = performance.now() + 1400;
    invalidate();
  }, [focus, invalidate]);

  const sharedGeo = useMemo(
    () => ({
      coin: new THREE.CylinderGeometry(0.86, 0.86, 0.14, 44),
      bezel: new THREE.TorusGeometry(0.87, 0.068, 12, 44),
      relief: new THREE.TorusGeometry(0.64, 0.018, 8, 40),
      emblem: new THREE.OctahedronGeometry(0.24, 0),
      haloA: new THREE.TorusGeometry(1.28, 0.008, 6, 56),
      haloB: new THREE.TorusGeometry(1.44, 0.006, 6, 56),
    }),
    [],
  );

  // Reuse shared materials across all 3 medals and strictly dispose on unmount
  const sharedMats = useMemo(() => {
    const reliefMat = new THREE.MeshStandardMaterial({ color: colors.silver, metalness: 0.92, roughness: 0.16 });
    const coinMats = tones.map(
      (tone) =>
        new THREE.MeshStandardMaterial({
          color: tone,
          metalness: 0.94,
          roughness: 0.14,
          emissive: tone,
          emissiveIntensity: 0.12,
        }),
    );
    const bezelMats = tones.map(
      (tone) => new THREE.MeshStandardMaterial({ color: tone, metalness: 0.95, roughness: 0.12 }),
    );
    const emblemMats = tones.map(
      (tone) =>
        new THREE.MeshStandardMaterial({
          color: colors.silver,
          metalness: 0.94,
          roughness: 0.12,
          emissive: tone,
          emissiveIntensity: 0.2,
        }),
    );
    const haloAMats = tones.map((tone) => new THREE.MeshBasicMaterial({ color: tone, transparent: true, opacity: 0.36 }));
    const haloBMat = new THREE.MeshBasicMaterial({ color: colors.cyan, transparent: true, opacity: 0.24 });
    const dustMat = new THREE.PointsMaterial({
      color: colors.green,
      size: 0.036,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    return { reliefMat, coinMats, bezelMats, emblemMats, haloAMats, haloBMat, dustMat };
  }, [colors, tones]);

  useEffect(() => {
    sharedMats.coinMats.forEach((m, i) => {
      m.emissiveIntensity = i === focus ? 0.22 : 0.04;
    });
    sharedMats.emblemMats.forEach((m, i) => {
      m.emissiveIntensity = i === focus ? 0.35 : 0.08;
    });
    sharedMats.haloAMats.forEach((m, i) => {
      m.opacity = i === focus ? 0.5 : 0.22;
    });
  }, [focus, sharedMats]);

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
      sharedMats.reliefMat.dispose();
      sharedMats.coinMats.forEach((m) => m.dispose());
      sharedMats.bezelMats.forEach((m) => m.dispose());
      sharedMats.emblemMats.forEach((m) => m.dispose());
      sharedMats.haloAMats.forEach((m) => m.dispose());
      sharedMats.haloBMat.dispose();
      sharedMats.dustMat.dispose();
    },
    [haloGeometry, sharedGeo, sharedMats],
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

    let maxDelta = 0;
    items.current.forEach((g, i) => {
      if (!g) return;
      const on = i === focus;
      const offset = i - focus;
      const targetScale = on ? 1.32 : 0.74;
      const targetX = offset * 2.45;
      const targetZ = on ? 0.75 : -0.95 - Math.abs(offset) * 0.35;
      const targetY = (on ? 0.08 : -0.1) + Math.sin(time.current * 1.25 + i * 1.4) * (on ? 0.09 : 0.05);
      const targetRotY = (on ? input.current.yaw : offset * -0.45) + i * 0.65;
      const targetRotX = on ? -input.current.y * 0.28 : 0.08;

      const s = damp(g.scale.x, targetScale, dt, 5.5);
      g.scale.setScalar(s);
      g.position.x = damp(g.position.x, targetX, dt, 5.2);
      g.position.z = damp(g.position.z, targetZ, dt, 5.2);
      g.position.y = damp(g.position.y, targetY, dt, 5.2);
      g.rotation.y = damp(g.rotation.y, targetRotY, dt, 5.8);
      g.rotation.x = damp(g.rotation.x, targetRotX, dt, 5.2);

      maxDelta = Math.max(
        maxDelta,
        Math.abs(g.scale.x - targetScale),
        Math.abs(g.position.x - targetX),
        Math.abs(g.rotation.y - targetRotY),
      );
    });

    const now = performance.now();
    const stillActive =
      input.current.dragging ||
      Math.abs(input.current.velocity) > 0.008 ||
      maxDelta > 0.006 ||
      now < input.current.activeUntil ||
      now < focusChangedUntil.current;
    if (stillActive) invalidate();
  });

  return (
    <>
      <hemisphereLight args={['#F3DFB3', '#121018', 0.9]} />
      <directionalLight position={[2, 4, 5]} intensity={2.9} color="#FFF8E8" />
      <directionalLight position={[-4, 0, 2]} intensity={1.7} color={colors.green} />
      <pointLight ref={orbitGlint} position={[0, 1.5, 3.2]} color="#F3DFB3" intensity={24} distance={10} />

      <points ref={dustRef} geometry={haloGeometry} material={sharedMats.dustMat} />

      {tones.map((_, i) => {
        const coinMat = sharedMats.coinMats[i];
        const bezelMat = sharedMats.bezelMats[i];
        const emblemMat = sharedMats.emblemMats[i];
        const haloAMat = sharedMats.haloAMats[i];
        if (!coinMat || !bezelMat || !emblemMat || !haloAMat) return null;
        return (
          <group
            key={i}
            ref={(el) => {
              items.current[i] = el;
            }}
            position={[(i - focus) * 2.45, 0, 0]}
          >
            <mesh geometry={sharedGeo.coin} material={coinMat} rotation={[Math.PI / 2, 0, 0]} />
            <mesh geometry={sharedGeo.bezel} material={bezelMat} />
            <mesh geometry={sharedGeo.relief} material={sharedMats.reliefMat} position={[0, 0, 0.076]} />
            <mesh geometry={sharedGeo.relief} material={sharedMats.reliefMat} position={[0, 0, -0.076]} />
            <mesh geometry={sharedGeo.emblem} material={emblemMat} position={[0, 0, 0.082]} rotation={[0, 0, Math.PI / 4]} />
            <mesh geometry={sharedGeo.haloA} material={haloAMat} rotation={[1.18, 0.32, 0]} />
            <mesh geometry={sharedGeo.haloB} material={sharedMats.haloBMat} rotation={[-0.64, 1.05, 0]} />
          </group>
        );
      })}
    </>
  );
}

/* ============================================================================
   MAIN WORLD CANVAS ORCHESTRATOR
   - Adaptive GPU tiering (DPR [1, 1.5] mobile / [1, 2] desktop, AA off on HiDPI)
   - Shader pre-compilation (gl.compile) on creation to eliminate first-scroll jank
   - True frameloop="demand" with invalidate() for artifact canvases when idle
   - IntersectionObserver + hidden-tab pause across all canvases
   ============================================================================ */

export default function World({ mode, focus = 0 }: { mode: Mode; focus?: number }) {
  const isBackground = mode === 'terrain';
  const interactive = !isBackground;
  const gpuProfile = useMemo(() => getGpuProfile(), []);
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
    shockY: 0,
    activeUntil: 0,
  });
  const last = useRef({ x: 0, y: 0 });
  const { active, reduce } = useActivity(root, mode === 'terrain');
  const motion = usePortfolioMotion();
  const stopped = motion.paused || reduce;
  const animated = active && !stopped;
  const initialDpr = isBackground ? gpuProfile.terrainDpr : gpuProfile.maxDpr;

  const wakeDemandCanvas = (durationMs = 950) => {
    input.current.activeUntil = performance.now() + durationMs;
    invalidateRef.current?.();
  };

  useEffect(() => {
    if (!isBackground || stopped) return;
    const move = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      const dx = nx - input.current.x;
      const dy = ny - input.current.y;
      input.current.vx = THREE.MathUtils.clamp(input.current.vx * 0.48 + dx * 15, -3.2, 3.2);
      input.current.vy = THREE.MathUtils.clamp(input.current.vy * 0.48 - dy * 15, -3.2, 3.2);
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

  // Background atmosphere runs smoothly while visible (pauses immediately when hidden/reduced);
  // Artifact canvases run in true demand mode (0 FPS when idle, waking smoothly on drag/hover/focus).
  const frameloop: 'always' | 'demand' = isBackground && animated ? 'always' : 'demand';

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
        wakeDemandCanvas(1100);
      }}
      onPointerDown={(e) => {
        if (!interactive || stopped || (e.target as HTMLElement).closest('button')) return;
        input.current.dragging = true;
        input.current.shock = 1;
        last.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
        wakeDemandCanvas(1400);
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
        wakeDemandCanvas(900);
      }}
      onPointerLeave={() => {
        if (!input.current.dragging) {
          input.current.x = 0;
          input.current.y = 0;
          wakeDemandCanvas(900);
        }
      }}
      onPointerUp={() => {
        input.current.dragging = false;
        wakeDemandCanvas(1500);
      }}
      onPointerCancel={() => {
        input.current.dragging = false;
        wakeDemandCanvas(900);
      }}
    >
      <Canvas
        dpr={isBackground ? [1, gpuProfile.terrainDpr] : [1, gpuProfile.maxDpr]}
        frameloop={frameloop}
        camera={cameraConfig}
        gl={{
          alpha: true,
          antialias: isBackground ? gpuProfile.antialias && gpuProfile.tier === 'high' : gpuProfile.antialias,
          depth: true,
          stencil: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
        onCreated={({ gl, scene, camera }) => {
          gl.setPixelRatio(initialDpr);
          // Pre-compile WebGL shaders immediately to eliminate first-scroll / first-interaction stutter
          try {
            gl.compile(scene, camera);
          } catch {
            // Safe fallback if a browser context defers shader compilation
          }
        }}
      >
        <Ready root={root} />
        {interactive && (
          <InvalidateBridge
            onBind={(fn) => {
              invalidateRef.current = fn;
            }}
            focus={focus}
            active={animated}
          />
        )}
        <Quality animated={animated} root={root} />
        {mode === 'terrain' ? (
          <AmbientDepthLayer input={input} reduce={stopped} profile={gpuProfile} />
        ) : mode === 'monogram' ? (
          <Monogram input={input} reduce={reduce} paused={stopped} root={root} />
        ) : mode === 'king' ? (
          <King input={input} paused={stopped} colors={artifactColors} latheSegments={gpuProfile.latheSegments} />
        ) : (
          <Medals input={input} paused={stopped} colors={artifactColors} focus={focus} />
        )}
      </Canvas>
    </div>
  );
}