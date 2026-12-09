import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { scrollPhysics } from '@/lib/scrollPhysics';
import { damp } from './motion';
import type { GpuProfile } from './gpuTier';

/**
 * Scroll-reactive cinematic post-processing for the augmented 3D world.
 * - UnrealBloom gives champagne gold geometry, meridian grid lines, and warp
 *   streaks real optical luminescence, dynamically intensifying during fast
 *   scroll-wheel flights.
 * - Velocity-reactive radial chromatic dispersion stays strictly 0 at rest
 *   (keeping reading typography and obsidian edges razor-sharp) and opens subtly
 *   during rapid scroll-wheel dives.
 * - Luminance-weighted fine film grain prevents dark-surface banding on OLEDs.
 */

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.34 },
    uGrain: { value: 0.045 },
    uTime: { value: 0 },
    uVelocity: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uTime;
    uniform float uVelocity;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle radial optical dispersion proportional to scroll-wheel flight speed (0 at rest)
      float chroma = clamp(uVelocity, 0.0, 1.4) * 0.0042 * smoothstep(0.18, 0.72, dist);
      vec2 offset = centered * chroma;

      vec4 color;
      if (chroma > 0.0001) {
        float r = texture2D(tDiffuse, vUv + offset).r;
        float g = texture2D(tDiffuse, vUv).g;
        float b = texture2D(tDiffuse, vUv - offset).b;
        float a = texture2D(tDiffuse, vUv).a;
        color = vec4(r, g, b, a);
      } else {
        color = texture2D(tDiffuse, vUv);
      }

      // Dynamic vignette tightens subtly during high-speed dives for cinematic focus
      float vigStrength = uVignette + clamp(uVelocity * 0.08, 0.0, 0.12);
      float vig = 1.0 - smoothstep(0.4, 0.98, dist) * vigStrength;
      color.rgb *= vig;

      // Luminance-weighted fine film grain keeps obsidian gradients smooth without muddying gold highlights
      float grain = (hash(vUv + fract(uTime)) - 0.5) * uGrain;
      float lum = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
      color.rgb += grain * mix(0.32, 1.0, 1.0 - clamp(lum * 2.2, 0.0, 1.0));

      gl_FragColor = color;
    }
  `,
};

export function CinematicPass({
  active,
  profile,
}: {
  active: boolean;
  profile: GpuProfile;
}) {
  const { scene, camera, gl, size } = useThree();
  const smoothVelRef = useRef(0);
  const baseBloom = profile.tier === 'high' ? 0.82 : 0.58;

  const { composer, bloomPass, gradePass } = useMemo(() => {
    const comp = new EffectComposer(gl);
    if (profile.tier === 'high' && !profile.isMobile && !profile.isSoftware) {
      comp.renderTarget1.samples = 4;
      comp.renderTarget2.samples = 4;
    }
    comp.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      baseBloom,
      0.54,
      0.62,
    );
    const grade = new ShaderPass(gradeShader);
    comp.addPass(bloom);
    comp.addPass(grade);
    comp.addPass(new OutputPass());
    return { composer: comp, bloomPass: bloom, gradePass: grade };
    // Composer is built once per canvas; resolution changes are handled via setSize below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(gl.getPixelRatio(), profile.terrainDpr));
  }, [composer, size.width, size.height, gl, profile.terrainDpr]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((_, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.05);
    smoothVelRef.current = damp(smoothVelRef.current, scrollPhysics.absSpeed, dt, 6.5);
    const speed = smoothVelRef.current;

    bloomPass.strength = baseBloom + Math.min(speed * 0.34, 0.42);
    const uTime = gradePass.uniforms['uTime'];
    const uVelocity = gradePass.uniforms['uVelocity'];
    if (uTime) uTime.value += dt;
    if (uVelocity) uVelocity.value = speed;

    composer.render();
  }, 1);
  return null;
}
