import * as THREE from 'three';
import { CONFIG } from '../../config.js';

/**
 * State_Chaos — random sphere distribution with Brownian motion drift.
 * Each particle has a home position and wanders around it slowly.
 */
export class StateChaos {
  constructor() {
    this.positions = null;       // Float32Array — current positions
    this.homePositions = null;   // Float32Array — anchor points for Brownian motion
    this.colors = null;          // Float32Array — per-vertex color
    this.sizes = null;           // Float32Array — per-vertex size
    this._velocities = null;     // drift direction per particle
  }

  /**
   * Generate initial random positions within a sphere.
   * Returns { positions, colors, sizes } ready for BufferGeometry attributes.
   */
  generate(count) {
    const radius = CONFIG.chaos.radius;
    this.positions = new Float32Array(count * 3);
    this.homePositions = new Float32Array(count * 3);
    this.colors = new Float32Array(count * 3);
    this.sizes = new Float32Array(count);
    this._velocities = new Float32Array(count * 3);

    const [r1, g1, b1] = CONFIG.colors.primaryGreen;
    const [r2, g2, b2] = CONFIG.colors.deepGreen;
    const [r3, g3, b3] = CONFIG.colors.paleGreen;

    for (let i = 0; i < count; i++) {
      // Uniform sphere distribution using rejection sampling variant
      // (cube-root radius for uniform volumetric distribution)
      const u = Math.random();
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius * Math.cbrt(u);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      const i3 = i * 3;
      this.positions[i3] = x;
      this.positions[i3 + 1] = y;
      this.positions[i3 + 2] = z;

      // Home = initial position
      this.homePositions[i3] = x;
      this.homePositions[i3 + 1] = y;
      this.homePositions[i3 + 2] = z;

      // Random initial velocity direction
      const vAngle1 = Math.random() * Math.PI * 2;
      const vAngle2 = Math.random() * Math.PI * 2;
      this._velocities[i3] = Math.cos(vAngle1) * 0.001;
      this._velocities[i3 + 1] = Math.sin(vAngle1) * 0.001;
      this._velocities[i3 + 2] = Math.cos(vAngle2) * 0.001;

      // Color variation — weighted random across three green tones
      const colorChoice = Math.random();
      let cr, cg, cb;
      if (colorChoice < 0.5) {
        [cr, cg, cb] = [r1, g1, b1];
      } else if (colorChoice < 0.8) {
        [cr, cg, cb] = [r2, g2, b2];
      } else {
        [cr, cg, cb] = [r3, g3, b3];
      }
      // Subtle per-particle brightness variation
      const brightness = 0.7 + Math.random() * 0.3;
      this.colors[i3] = cr * brightness;
      this.colors[i3 + 1] = cg * brightness;
      this.colors[i3 + 2] = cb * brightness;

      // Size variation
      this.sizes[i] = CONFIG.particles.baseSize * (0.6 + Math.random() * 0.8);
    }

    return {
      positions: this.positions,
      colors: this.colors,
      sizes: this.sizes,
    };
  }

  /**
   * Apply Brownian motion each frame.
   * Particles drift around their home positions with soft elastic return.
   */
  update() {
    const { brownianSpeed, brownianRange } = CONFIG.chaos;
    const count = this.positions.length / 3;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Random walk — accumulate small random displacements
      this._velocities[i3] += (Math.random() - 0.5) * brownianSpeed * 0.02;
      this._velocities[i3 + 1] += (Math.random() - 0.5) * brownianSpeed * 0.02;
      this._velocities[i3 + 2] += (Math.random() - 0.5) * brownianSpeed * 0.02;

      // Clamp velocity magnitude
      const vx = this._velocities[i3];
      const vy = this._velocities[i3 + 1];
      const vz = this._velocities[i3 + 2];
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const maxSpeed = brownianSpeed;
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        this._velocities[i3] *= scale;
        this._velocities[i3 + 1] *= scale;
        this._velocities[i3 + 2] *= scale;
      }

      // Apply velocity
      this.positions[i3] += this._velocities[i3];
      this.positions[i3 + 1] += this._velocities[i3 + 1];
      this.positions[i3 + 2] += this._velocities[i3 + 2];

      // Soft elastic return toward home position
      const dx = this.homePositions[i3] - this.positions[i3];
      const dy = this.homePositions[i3 + 1] - this.positions[i3 + 1];
      const dz = this.homePositions[i3 + 2] - this.positions[i3 + 2];

      this.positions[i3] += dx * 0.015;
      this.positions[i3 + 1] += dy * 0.015;
      this.positions[i3 + 2] += dz * 0.015;
    }
  }

  dispose() {
    this.positions = null;
    this.homePositions = null;
    this.colors = null;
    this.sizes = null;
    this._velocities = null;
  }
}
