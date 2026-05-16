import * as THREE from 'three';
import { CONFIG } from '../config.js';

/**
 * Custom ShaderMaterial for glowing, breathing particles.
 * Uses a soft radial sprite with inner glow and additive blending.
 */
export class ParticleMaterial {
  constructor() {
    this.material = null;
    this.uniforms = null;
  }

  init() {
    const sprite = this._generateSpriteTexture();

    this.uniforms = {
      uTime: { value: 0 },
      uBreathPhase: { value: 0.5 },
      uMinScale: { value: CONFIG.breath.minScale },
      uMaxScale: { value: CONFIG.breath.maxScale },
      uSprite: { value: sprite },
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: document.getElementById('particle-vert').textContent,
      fragmentShader: document.getElementById('particle-frag').textContent,
      blending: THREE.AdditiveBlending,
      depthWrite: CONFIG.particles.depthWrite,
      depthTest: true,
      transparent: true,
    });

    sprite.dispose(); // GPU copy is held by uniform
  }

  /**
   * Procedurally generates a soft radial gradient sprite (32×32).
   * Avoids external texture dependency.
   */
  _generateSpriteTexture() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2,
    );
    gradient.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    gradient.addColorStop(0.15, 'rgba(255, 255, 255, 0.95)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.55)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.12)');
    gradient.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  update(elapsedTime) {
    const { cycleDuration, minOpacity, maxOpacity } = CONFIG.breath;
    // Sinusoidal breathing: smooth 0..1..0 cycle
    const raw = Math.sin((elapsedTime / cycleDuration) * Math.PI * 2);
    this.uniforms.uBreathPhase.value = (raw + 1) / 2; // remap -1..1 → 0..1
    this.uniforms.uTime.value = elapsedTime;
  }

  dispose() {
    this.material.dispose();
  }
}
