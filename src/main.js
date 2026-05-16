import * as THREE from 'three';
import { SceneManager } from './scene/SceneManager.js';
import { ParticleMaterial } from './particles/ParticleMaterial.js';
import { ParticleSystem } from './particles/ParticleSystem.js';
import { StateChaos } from './particles/states/StateChaos.js';

/**
 * Green Tara — Main Entry
 *
 * Phase 1: Chaos state with 10,000 breathing particles,
 * slow Brownian motion, and a custom additive-blend glow shader.
 */

// --------------- Bootstrap ---------------
const sceneManager = new SceneManager();
sceneManager.init();

const particleMaterial = new ParticleMaterial();
particleMaterial.init();

const chaosState = new StateChaos();
const particleSystem = new ParticleSystem();
particleSystem.init(particleMaterial, chaosState);

// Add to world
sceneManager.scene.add(particleSystem.points);

// --------------- Animation Loop ---------------
function animate() {
  requestAnimationFrame(animate);

  const t = sceneManager.getTime();

  // Advance particle state
  particleSystem.update();

  // Update material uniforms (breathing glow)
  particleMaterial.update(t);

  // Subtle orbital camera drift for depth perception
  const cam = sceneManager.camera;
  const radius = CONFIG_CAM_RADIUS;
  const speed = 0.12;
  cam.position.x = Math.sin(t * speed) * radius;
  cam.position.z = Math.cos(t * speed) * radius;
  cam.lookAt(0, 0, 0);

  sceneManager.renderer.render(sceneManager.scene, cam);
}

// Re-bind camera radius constant (avoids circular import from config)
const CONFIG_CAM_RADIUS = 18;

animate();

// --------------- Cleanup ---------------
// In a full SPA this would tie to route unmount;
// for this standalone art piece, no manual cleanup needed.
console.log('%c🌿 Green Tara — Phase I ready %c| %c10,000 particles in Chaos state',
  'color: #2ecc71;', '', 'color: #aaa;');
