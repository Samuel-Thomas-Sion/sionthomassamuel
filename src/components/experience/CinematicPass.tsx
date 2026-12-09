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
    uVignette: { value: 0.22 },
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
    uniform float uVelocity;
    varying vec2 vUv;

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle radial optical dispersion proportional to scroll-wheel flight speed (0 at rest)
      float chroma = clamp(uVelocity, 0.0, 1.2) * 0.0022 * smoothstep(0.22, 0.78, dist);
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

      // Soft highlight shoulder prevents specular peaks from ever flashing or blinding the viewer
      vec3 excess = max(vec3(0.0), color.rgb - vec3(0.95));
      color.rgb = min(color.rgb, vec3(0.95)) + excess / (1.0 + excess * 0.85);

      // Subtle vignette for architectural depth without darkening the obsidian canvas
      float vigStrength = uVignette + clamp(uVelocity * 0.05, 0.0, 0.08);
      float vig = 1.0 - smoothstep(0.45, 1.02, dist) * vigStrength;
      color.rgb *= vig;

      // Preserve canvas transparency over ambient obsidian-gold CSS gradients (premultiplied-alpha safe after sRGB)
      float peak = max(color.r, max(color.g, color.b));
      color.a = clamp(smoothstep(0.001, 0.025, peak) * 0.65 + sqrt(max(peak, 0.0)), 0.0, 1.0);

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
  // Restrained optical halo: illuminates only true specular/gold peaks, never blinding prism faces
  const baseBloom = profile.tier === 'high' ? 0.22 : 0.16;

  const { composer, renderTarget, bloomPass, gradePass } = useMemo(() => {
    const pixelRatio = profile.isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const rt = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(size.width * pixelRatio)),
      Math.max(1, Math.round(size.height * pixelRatio)),
      {
        type: THREE.HalfFloatType,
        samples: !profile.isSoftware ? 4 : 0,
      },
    );
    const comp = new EffectComposer(gl, rt);
    const renderPass = new RenderPass(scene, camera);
    renderPass.clearColor = new THREE.Color(0x000000);
    renderPass.clearAlpha = 0;
    comp.addPass(renderPass);

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.round(size.width / 2)), Math.max(1, Math.round(size.height / 2))),
      baseBloom,
      0.34,
      0.94,
    );
    const grade = new ShaderPass(gradeShader);
    comp.addPass(bloom);
    comp.addPass(grade);
    comp.addPass(new OutputPass());
    return { composer: comp, renderTarget: rt, bloomPass: bloom, gradePass: grade };
    // Composer is built once per canvas; resolution changes are handled via setSize below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);

  useEffect(() => {
    const targetDpr = profile.isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    composer.setPixelRatio(targetDpr);
    composer.setSize(size.width, size.height);
    bloomPass.resolution.set(Math.max(1, Math.round(size.width / 2)), Math.max(1, Math.round(size.height / 2)));
  }, [composer, bloomPass, size.width, size.height, profile.isSoftware]);

  useEffect(() => {
    return () => {
      composer.dispose();
      renderTarget.dispose();
    };
  }, [composer, renderTarget]);

  useFrame((_, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.05);
    smoothVelRef.current = damp(smoothVelRef.current, scrollPhysics.absSpeed, dt, 6.5);
    const speed = smoothVelRef.current;

    bloomPass.strength = baseBloom + Math.min(speed * 0.09, 0.11);
    const uVelocity = gradePass.uniforms['uVelocity'];
    if (uVelocity) uVelocity.value = speed;

    composer.render();
  }, 1);
  return null;
}
