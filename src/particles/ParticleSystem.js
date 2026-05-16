import * as THREE from 'three';
import { CONFIG } from '../config.js';

/**
 * Manages a THREE.Points instance with ~10k particles.
 * Owns BufferGeometry, attributes, and delegates state logic to state modules.
 */
export class ParticleSystem {
  constructor() {
    this.points = null;
    this.geometry = null;
    this.material = null;
    this.currentState = null;
  }

  /**
   * Initialize geometry, apply material, and set initial chaotic state.
   * @param {ParticleMaterial} particleMaterial — shared material wrapper
   * @param {StateChaos} initialState — the chaos state generator
   */
  init(particleMaterial, initialState) {
    this.material = particleMaterial;
    const count = CONFIG.particles.count;

    this.geometry = new THREE.BufferGeometry();

    // Generate initial chaos data
    const { positions, colors, sizes } = initialState.generate(count);
    this.currentState = initialState;

    // Set attributes
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    );
    this.geometry.setAttribute(
      'customColor',
      new THREE.BufferAttribute(colors, 3),
    );
    this.geometry.setAttribute(
      'size',
      new THREE.BufferAttribute(sizes, 1),
    );

    this.points = new THREE.Points(this.geometry, particleMaterial.material);
    this.points.frustumCulled = false; // always render for art piece
  }

  /**
   * Called each frame. Advances Brownian motion and updates GPU buffers.
   */
  update() {
    if (this.currentState && this.currentState.update) {
      this.currentState.update();
    }
    // Flag attribute as needing GPU upload
    this.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Transition to a new state (to be implemented in Phase 2+).
   */
  transitionTo(newState) {
    this.currentState = newState;
    // Future: morph positions via GSAP / lerp
  }

  dispose() {
    this.geometry.dispose();
    if (this.currentState && this.currentState.dispose) {
      this.currentState.dispose();
    }
  }
}
