import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { GpuProfile } from './gpuTier';

/**
 * Cinematic post-processing for the ambient depth scene.
 * UnrealBloom makes the champagne dust and gold prisms genuinely emit light,
 * a radial vignette focuses the eye, and a subtle film-grain pass keeps the
 * dark obsidian background from banding on OLED panels.
 */

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.05 },
    uTime: { value: 0 },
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
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      float dist = distance(vUv, vec2(0.5));
      float vig = 1.0 - smoothstep(0.42, 0.98, dist) * uVignette;
      color.rgb *= vig;

      // Animated fine grain, luminance-weighted so shadows get texture but
      // bright gold highlights stay clean.
      float grain = (hash(vUv + fract(uTime)) - 0.5) * uGrain;
      float lum = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
      color.rgb += grain * mix(0.35, 1.0, 1.0 - clamp(lum * 2.2, 0.0, 1.0));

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
  const composer = useMemo(() => {
    const composer = new EffectComposer(gl);
    if (profile.tier !== 'low' && !profile.isSoftware) {
      composer.renderTarget1.samples = 4;
      composer.renderTarget2.samples = 4;
    }
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      profile.tier === 'high' ? 0.85 : 0.6, // strength
      0.55, // radius
      0.62, // threshold — only bright gold/emissive pixels bloom
    );
    composer.addPass(bloom);
    composer.addPass(new ShaderPass(gradeShader));
    composer.addPass(new OutputPass());
    return composer;
    // Composer is built once per canvas; resolution changes are handled via setSize below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(gl.getPixelRatio(), profile.maxDpr));
  }, [composer, size.width, size.height, gl, profile.maxDpr]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((state, delta) => {
    if (!active) return;
    const grade = composer.passes.find((p) => p instanceof ShaderPass) as ShaderPass | undefined;
    const gradeUniforms = grade?.uniforms;
    if (gradeUniforms) {
      const uTime = gradeUniforms['uTime'];
      if (uTime) uTime.value += delta;
    }
    composer.render();
  });
  return null;
}
