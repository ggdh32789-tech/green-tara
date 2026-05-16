// Global configuration for Green Tara project
// All tunable parameters are centralized here for easy adjustment

export const CONFIG = {
  // Particle system
  particles: {
    count: 10000,
    baseSize: 3.0,
    sizeAttenuation: true,
    depthWrite: false,

  },

  // Chaos state
  chaos: {
    radius: 12.0,
    brownianSpeed: 0.015,
    brownianRange: 0.003,
  },

  // Breathing glow
  breath: {
    cycleDuration: 4.0, // seconds per full inhale-exhale cycle
    minOpacity: 0.45,
    maxOpacity: 0.85,
    minScale: 1.0,
    maxScale: 1.35,
  },

  // Colors (RGB normalized)
  colors: {
    primaryGreen: [0.18, 0.80, 0.44], // #2ecc71
    deepGreen: [0.15, 0.62, 0.35],
    paleGreen: [0.58, 0.93, 0.74],
    accentWhite: [0.90, 0.95, 0.92],
  },

  // Gesture detection thresholds (for Phase 2)
  gesture: {
    palmsTogetherDistance: 0.06, // normalized hand distance for "hands together"
    fingerTouchDistance: 0.04,   // thumb-tip to ring-finger-tip distance
  },

  // Camera
  camera: {
    fov: 60,
    near: 0.1,
    far: 100,
    position: [0, 0, 18],
  },

  // Renderer
  renderer: {
    antialias: true,
    alpha: false,
    pixelRatio: Math.min(window.devicePixelRatio, 2), // cap for performance
  },
};
