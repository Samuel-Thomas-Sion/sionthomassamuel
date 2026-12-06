import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { monogramContours } from '@/data/monogram';
import { containsPoint, damp } from './motion';
import { usePortfolioMotion } from './MotionProvider';
import { Quality } from './Quality';

type Input = { x: number; y: number; yaw: number; pitch: number; velocity: number; dragging: boolean; shock: number; shockX: number; shockY: number };

// CSS's color conversion handles oklch; Three receives the exact computed sRGB color.
function tokenColor(token: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.Color();
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  context.fillRect(0, 0, 1, 1);
  const data = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB((data[0] ?? 0) / 255, (data[1] ?? 0) / 255, (data[2] ?? 0) / 255, THREE.SRGBColorSpace);
}

function useActivity(ref: React.RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState(true);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const update = () => { setReduce(query.matches); setActive(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); update(); });
    if (ref.current) observer.observe(ref.current);
    query.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { observer.disconnect(); query.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); };
  }, [ref]);
  return { active, reduce };
}

function Ready({ root }: { root: React.RefObject<HTMLDivElement | null> }) {
  const drawn = useRef(false);
  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    requestAnimationFrame(() => { if (root.current) root.current.dataset['sceneReady'] = 'true'; });
  });
  return null;
}

const vertexShader = `
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uShock;
varying vec2 vUv;
varying float vHeight;
varying float vDepth;
void main() {
 vUv = uv;
 vec3 p = position;
 float t = uTime * .22;
 float h = sin(p.x * .24 + t) * cos(p.y * .19 - t) * 1.1;
 h += sin(p.x * .52 - p.y * .17 + t * 1.3) * .32;
 float d = distance(p.xy, uPointer);
 h += exp(-d * d * .025) * 1.4;
 float sd = distance(p.xy, uShock.xy);
 float age = uTime - uShock.z;
 h += sin(sd * 2. - age * 7.) * exp(-abs(sd - age * 4.) * .8) * exp(-age * .6) * step(0.,age);
 p.z += h;
 vHeight = h;
 vec4 mv = modelViewMatrix * vec4(p,1.);
 vDepth = -mv.z;
 gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = `
uniform vec3 uGreen;
uniform vec3 uCyan;
varying vec2 vUv;
varying float vHeight;
varying float vDepth;
void main() {
 vec2 coord = vUv * 100.;
 vec2 grid = abs(fract(coord - .5) - .5) / fwidth(coord);
 float line = 1. - min(min(grid.x,grid.y),1.);
 float fade = exp(-vDepth * .035) * smoothstep(0.,.12,vUv.y) * (1. - smoothstep(.7,1.,vUv.y));
 vec3 color = mix(uGreen,uCyan,smoothstep(-1.,1.5,vHeight));
 gl_FragColor = vec4(color, (line * .53 + .016) * fade);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

function Terrain({ input, reduce }: { input: React.RefObject<Input>; reduce: boolean }) {
  const camera = useThree(s => s.camera);
  const material = useRef<THREE.ShaderMaterial>(null);
  const time = useRef(0);
  const target = useMemo(() => new THREE.Vector2(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(0, -5) }, uShock: { value: new THREE.Vector3(0, 0, -100) }, uGreen: { value: tokenColor('--green') }, uCyan: { value: tokenColor('--cyan') } }), []);
  useEffect(() => { camera.lookAt(0, 0, -13); }, [camera]);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!material.current || reduce) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = window.scrollY / max;
    const k = 1 - Math.exp(-Math.min(delta, .05) * 3);
    camera.position.y += (10 - progress * 6.5 - camera.position.y) * k;
    camera.position.z += (18 - progress * 10 - camera.position.z) * k;
    camera.position.x += (Math.sin(progress * Math.PI * 2) * 4 - camera.position.x) * k;
    camera.lookAt(look.set(Math.sin(progress * Math.PI * 2) * 2, -progress * 2, -13 - progress * 6));
    camera.rotation.z += Math.sin(progress * Math.PI * 3) * .04;
    time.current += Math.min(delta, .05);
    uniforms.uTime.value = time.current;
    uniforms.uPointer.value.lerp(target.set(input.current.x * 20, -input.current.y * 15), 1 - Math.exp(-Math.min(delta, .05) * 4));
    if (input.current.shock > 0) {
      uniforms.uShock.value.set(input.current.shockX * 20, -input.current.shockY * 15, time.current);
      input.current.shock = 0;
    }
  });
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -12]}><planeGeometry args={[80, 80, 110, 110]} /><shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>;
}

function Monogram({ input, reduce, paused, root }: { input: React.RefObject<Input>; reduce: boolean; paused: boolean; root: React.RefObject<HTMLDivElement | null> }) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const time = useRef(0);
  const colors = useMemo(() => ({ green: tokenColor('--identity-green'), silver: tokenColor('--identity-silver'), cyan: tokenColor('--cyan') }), []);
  const geometries = useMemo(() => monogramContours.flatMap(part => {
    const contours = part.contours;
    return contours.flatMap((contour, index) => {
      const first = contour[0];
      if (!first || contours.some((other, j) => j !== index && containsPoint(other, first))) return [];
      const shape = new THREE.Shape(contour.map(point => new THREE.Vector2(point[0], point[1])));
      contours.forEach((other, j) => {
        const point = other[0];
        if (j !== index && point && containsPoint(contour, point)) shape.holes.push(new THREE.Path(other.map(p => new THREE.Vector2(p[0], p[1]))));
      });
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: .38, bevelEnabled: true, bevelThickness: .018, bevelSize: .012, bevelSegments: 2, steps: 1, curveSegments: 1 });
      geometry.translate(0, 0, -.19);
      return [{ geometry, tone: part.tone }];
    });
  }), []);
  useEffect(() => () => geometries.forEach(item => item.geometry.dispose()), [geometries]);
  useFrame((_, delta) => {
    if (!group.current || reduce || paused) return;
    const dt = Math.min(delta, .05);
    if (!paused) time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt;
      input.current.velocity *= Math.exp(-dt * 4);
      input.current.yaw = damp(input.current.yaw, input.current.x * .3, dt, 1.4);
      input.current.pitch = damp(input.current.pitch, -input.current.y * .16, dt, 2);
    }
    group.current.rotation.y = damp(group.current.rotation.y, input.current.yaw + Math.sin(time.current * .35) * .13, dt);
    group.current.rotation.x = damp(group.current.rotation.x, input.current.pitch, dt);
    group.current.position.y = Math.sin(time.current * .7) * .07;
    if (rings.current) rings.current.rotation.z = time.current * .065;
    if (import.meta.env.DEV && root.current) root.current.dataset['rotation'] = `${group.current.rotation.x.toFixed(3)},${group.current.rotation.y.toFixed(3)}`;
  });
  return <>
    <ambientLight intensity={.65} />
    <directionalLight position={[3, 4, 5]} intensity={3.5} />
    <pointLight position={[-4, -1, 3]} color={colors.cyan} intensity={12} />
    <Environment resolution={64}><Lightformer intensity={3} position={[0, 4, 3]} scale={[6, 2, 1]} /><Lightformer color={colors.green} intensity={2} position={[-3, 0, 1]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} /></Environment>
    <group ref={group} rotation={[.08, -.22, 0]}>
      {geometries.map((item, i) => <mesh key={i} geometry={item.geometry}><meshStandardMaterial color={colors[item.tone]} metalness={.52} roughness={.24} emissive={colors[item.tone]} emissiveIntensity={item.tone === 'green' ? .25 : .04} /></mesh>)}
      <group ref={rings}>
        {[0, 1, 2].map(i => <mesh key={i} rotation={[.8 + i * .35, i * .6, i * .4]}><torusGeometry args={[2.12 + i * .19, .009, 5, 100]} /><meshBasicMaterial color={i === 1 ? colors.cyan : colors.green} transparent opacity={i === 1 ? .5 : .28} /></mesh>)}
      </group>
      {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[Math.cos(i / 24 * Math.PI * 2) * 2.53, Math.sin(i / 24 * Math.PI * 2) * 2.53, 0]} rotation={[0, 0, i / 24 * Math.PI * 2]}><boxGeometry args={[i % 6 === 0 ? .13 : .055, .012, .015]} /><meshBasicMaterial color={colors.silver} transparent opacity={.4} /></mesh>)}
    </group>
  </>;
}


const labels: Record<Exclude<Mode, 'terrain'>, string> = { monogram: 'Interactive three-dimensional Sion monogram', king: 'Interactive three-dimensional chess king, drag to spin', medals: 'Three-dimensional Olympiad medals for the selected grade' };
export type Mode = 'terrain' | 'monogram' | 'king' | 'medals';

function King({ input, paused, colors }: { input: React.RefObject<Input>; paused: boolean; colors: Record<'green' | 'silver' | 'cyan' | 'orange', THREE.Color> }) {
  const group = useRef<THREE.Group>(null);
  const glint = useRef<THREE.PointLight>(null);
  const time = useRef(0);
  const profile = useMemo(() => [[0, -1.9], [1.05, -1.9], [1.05, -1.7], [.85, -1.6], [.82, -1.45], [.55, -1.3], [.42, -.4], [.36, .5], [.62, .62], [.62, .74], [.38, .82], [.5, 1.25], [.58, 1.45], [.3, 1.55], [0, 1.58]].map(([x, y]) => new THREE.Vector2(x ?? 0, y ?? 0)), []);
  useFrame((_, delta) => {
    if (!group.current || paused) return;
    const dt = Math.min(delta, .05);
    time.current += dt;
    if (!input.current.dragging) {
      input.current.yaw += input.current.velocity * dt + dt * .35;
      input.current.velocity *= Math.exp(-dt * 3);
      input.current.pitch = damp(input.current.pitch, -input.current.y * .2, dt, 2);
    }
    group.current.rotation.y = damp(group.current.rotation.y, input.current.yaw, dt, 6);
    group.current.rotation.x = damp(group.current.rotation.x, input.current.pitch, dt, 4);
    group.current.position.y = Math.sin(time.current * .8) * .08;
    if (glint.current) glint.current.position.set(Math.cos(time.current * 1.3) * 3, 1.5, Math.sin(time.current * 1.3) * 3);
  });
  return <>
    <ambientLight intensity={.4} />
    <directionalLight position={[3, 5, 4]} intensity={2.6} />
    <pointLight ref={glint} color={colors.orange} intensity={18} distance={8} />
    <pointLight position={[-3, -1, 2]} color={colors.green} intensity={10} />
    <group ref={group}>
      <mesh><latheGeometry args={[profile, 48]} /><meshStandardMaterial color={colors.silver} metalness={.75} roughness={.22} emissive={colors.orange} emissiveIntensity={.05} /></mesh>
      <mesh><latheGeometry args={[profile, 12]} /><meshBasicMaterial color={colors.orange} wireframe transparent opacity={.18} /></mesh>
      <mesh position={[0, 1.88, 0]}><boxGeometry args={[.13, .62, .13]} /><meshStandardMaterial color={colors.orange} metalness={.6} roughness={.25} emissive={colors.orange} emissiveIntensity={.45} /></mesh>
      <mesh position={[0, 1.94, 0]}><boxGeometry args={[.42, .13, .13]} /><meshStandardMaterial color={colors.orange} metalness={.6} roughness={.25} emissive={colors.orange} emissiveIntensity={.45} /></mesh>
    </group>
    <group position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); return <mesh key={i} position={[(x - 3.5) * .55, (y - 3.5) * .55, 0]}><planeGeometry args={[.53, .53]} /><meshBasicMaterial color={(x + y) % 2 ? colors.orange : colors.silver} transparent opacity={(x + y) % 2 ? .1 : .04} /></mesh>; })}
      <mesh><ringGeometry args={[2.6, 2.63, 96]} /><meshBasicMaterial color={colors.orange} transparent opacity={.5} /></mesh>
    </group>
  </>;
}

function Medals({ input, paused, colors, focus }: { input: React.RefObject<Input>; paused: boolean; colors: Record<'green' | 'silver' | 'cyan' | 'orange', THREE.Color>; focus: number }) {
  const items = useRef<(THREE.Group | null)[]>([]);
  const time = useRef(0);
  const tones = [colors.green, colors.orange, colors.silver];
  useFrame((_, delta) => {
    if (paused) return;
    const dt = Math.min(delta, .05);
    time.current += dt;
    if (!input.current.dragging) { input.current.yaw += input.current.velocity * dt; input.current.velocity *= Math.exp(-dt * 3); }
    items.current.forEach((g, i) => {
      if (!g) return;
      const on = i === focus;
      const s = damp(g.scale.x, on ? 1.25 : .72, dt, 5);
      g.scale.setScalar(s);
      g.position.x = damp(g.position.x, (i - focus) * 2.3, dt, 4);
      g.position.z = damp(g.position.z, on ? .6 : -.8, dt, 4);
      g.position.y = Math.sin(time.current * 1.1 + i) * .12;
      g.rotation.y = (on ? input.current.yaw : 0) + time.current * (on ? .9 : .3) + i;
      g.rotation.x = -input.current.y * .25;
    });
  });
  return <>
    <ambientLight intensity={.5} />
    <directionalLight position={[2, 4, 5]} intensity={3} />
    <pointLight position={[-3, 1, 3]} color={colors.cyan} intensity={14} />
    <Environment resolution={32}><Lightformer intensity={3} position={[0, 3, 3]} scale={[6, 2, 1]} /></Environment>
    {tones.map((tone, i) => <group key={i} ref={el => { items.current[i] = el; }} position={[(i - focus) * 2.3, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.85, .85, .14, 64]} /><meshStandardMaterial color={tone} metalness={.85} roughness={.2} emissive={tone} emissiveIntensity={i === focus ? .25 : .06} /></mesh>
      <mesh><torusGeometry args={[.86, .06, 12, 64]} /><meshStandardMaterial color={tone} metalness={.9} roughness={.15} /></mesh>
      <mesh position={[0, 0, .08]}><torusGeometry args={[.5, .025, 8, 48]} /><meshBasicMaterial color={colors.silver} transparent opacity={.6} /></mesh>
      <mesh rotation={[1.2, .3, 0]}><torusGeometry args={[1.25, .008, 4, 96]} /><meshBasicMaterial color={tone} transparent opacity={.45} /></mesh>
      <mesh rotation={[-.6, 1, 0]}><torusGeometry args={[1.4, .006, 4, 96]} /><meshBasicMaterial color={colors.cyan} transparent opacity={.3} /></mesh>
    </group>)}
  </>;
}

export default function World({ mode, focus = 0 }: { mode: Mode; focus?: number }) {
  const interactive = mode !== 'terrain';
  const artifactColors = useMemo(() => ({ green: tokenColor('--green'), silver: tokenColor('--identity-silver'), cyan: tokenColor('--cyan'), orange: tokenColor('--orange') }), []);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<Input>({ x: 0, y: 0, yaw: -.22, pitch: .08, velocity: 0, dragging: false, shock: 0, shockX: 0, shockY: 0 });
  const last = useRef({ x: 0, y: 0 });
  const { active, reduce } = useActivity(root);
  const [paused, setPaused] = useState(false);
  const motion = usePortfolioMotion();
  const stopped = paused || motion.paused || reduce;
  const animated = active && !stopped;
  useEffect(() => {
    if (mode !== 'terrain' || stopped) return;
    const move = (e: PointerEvent) => { input.current.x = e.clientX / window.innerWidth * 2 - 1; input.current.y = e.clientY / window.innerHeight * 2 - 1; };
    const down = (e: PointerEvent) => { move(e); input.current.shock = 1; input.current.shockX = input.current.x; input.current.shockY = input.current.y; if (import.meta.env.DEV && root.current) root.current.dataset['shock'] = String(Number(root.current.dataset['shock'] ?? 0) + 1); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); };
  }, [mode, stopped]);
  return <div ref={root} data-rendering={animated ? 'animated' : 'idle'} className={mode === 'terrain' ? 'terrain-surface' : mode === 'monogram' ? 'monogram-surface' : `artifact-surface artifact-${mode}`} role={interactive ? 'group' : undefined} tabIndex={interactive ? 0 : undefined} aria-label={interactive ? labels[mode] : undefined}
    onKeyDown={e => { if (!interactive || stopped || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return; e.preventDefault(); if (e.key === 'Home') { input.current.yaw = -.22; input.current.pitch = .08; } else { input.current.yaw += e.key === 'ArrowLeft' ? -.25 : e.key === 'ArrowRight' ? .25 : 0; input.current.pitch = THREE.MathUtils.clamp(input.current.pitch + (e.key === 'ArrowUp' ? -.15 : e.key === 'ArrowDown' ? .15 : 0), -.6, .6); } }}
    onPointerDown={e => { if (!interactive || stopped || (e.target as HTMLElement).closest('button')) return; input.current.dragging = true; last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={e => { if (!interactive || stopped) return; const r = e.currentTarget.getBoundingClientRect(); input.current.x = (e.clientX - r.left) / r.width * 2 - 1; input.current.y = (e.clientY - r.top) / r.height * 2 - 1; if (input.current.dragging) { const dx = e.clientX - last.current.x; input.current.yaw += dx * .012; input.current.pitch = THREE.MathUtils.clamp(input.current.pitch + (e.clientY - last.current.y) * .008, -.6, .6); input.current.velocity = dx * .18; last.current = { x: e.clientX, y: e.clientY }; } }}
    onPointerLeave={() => { if (!input.current.dragging) { input.current.x = 0; input.current.y = 0; } }}
    onPointerUp={() => { input.current.dragging = false; }} onPointerCancel={() => { input.current.dragging = false; }}>
    <Canvas dpr={1.25} frameloop={animated ? 'always' : 'demand'} camera={mode === 'terrain' ? { position: [0, 10, 18], fov: 55 } : mode === 'king' ? { position: [0, .6, 7], fov: 40 } : { position: [0, 0, 6.5], fov: 42 }} gl={{ alpha: true, antialias: interactive, powerPreference: 'low-power' }}>
      <Ready root={root} />
      <Quality animated={animated} root={root} />
      {mode === 'terrain' ? <Terrain input={input} reduce={stopped} /> : mode === 'monogram' ? <Monogram input={input} reduce={reduce} paused={stopped} root={root} /> : mode === 'king' ? <King input={input} paused={stopped} colors={artifactColors} /> : <Medals input={input} paused={stopped} colors={artifactColors} focus={focus} />}
    </Canvas>
    {interactive && <div className="monogram-controls"><Button variant="ghost" size="icon" title="Reset monogram" aria-label="Reset monogram" onClick={() => { input.current.yaw = -.22; input.current.pitch = .08; input.current.velocity = 0; }}><RotateCcw /></Button><Button variant="ghost" size="icon" title={paused ? 'Resume motion' : 'Pause motion'} aria-label={paused ? 'Resume motion' : 'Pause motion'} onClick={() => setPaused(value => !value)}>{paused ? <Play /> : <Pause />}</Button></div>}
  </div>;
}