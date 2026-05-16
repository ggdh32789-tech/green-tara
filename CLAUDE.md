# Green Tara (绿度母) — WebGL 3D Interactive Art

## Project Overview
- **Phase 1 (current)**: Chaos state — 10,000 particles with Brownian motion and breathing glow
- **Phase 2+ (planned)**: MediaPipe hand gesture interaction for particle morphing
- Uses Three.js 0.170, GSAP 3.12, MediaPipe Hands

## Architecture

```
src/
  main.js          — Entry point, bootstrap, animation loop
  config.js         — All tunable parameters centralized here
  scene/
    SceneManager.js — Three.js scene, camera, renderer, clock
  particles/
    ParticleMaterial.js — Custom ShaderMaterial (additive blend, radial sprite)
    ParticleSystem.js    — THREE.Points with BufferGeometry, ~10k particles
    states/
      StateChaos.js — Random sphere distribution + Brownian motion
  interaction/      — (empty, placeholder for MediaPipe gesture detection)
  utils/            — (empty, placeholder)
shaders/
  particle.vert     — Vertex shader (breath scale, depth fade)
  particle.frag     — Fragment shader (radial glow, additive blend)
public/mediapipe/   — Copied from node_modules via postinstall
```

## Conventions
- ES modules (`"type": "module"`)
- Centralized config via `CONFIG` object in `src/config.js`
- State pattern for particle behaviors (each state has `generate()` and `update()`)
- No TypeScript — plain JavaScript with JSDoc comments
- Shaders embedded in HTML via `<script>` tags, accessed by ID

## Commands
- `npm run dev` / `npm start` — Start dev server on port 3000
- `npm run postinstall` / `npm run copy-mediapipe` — Copy MediaPipe assets to public/

## Notes
- `pomodoro.py` is a standalone Python tkinter Pomodoro timer — unrelated to the main project
- `copy-libs.js` copies MediaPipe WASM/model files from node_modules to public/
- Camera orbits at radius 18 with slow sinusoidal drift
