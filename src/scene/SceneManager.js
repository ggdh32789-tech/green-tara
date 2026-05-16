import * as THREE from 'three';
import { CONFIG } from '../config.js';

/**
 * Manages the Three.js scene, camera, and renderer lifecycle.
 * Handles resize events and provides the render loop anchor.
 */
export class SceneManager {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();
    this._onResize = this._onResize.bind(this);
  }

  init() {
    this._createScene();
    this._createCamera();
    this._createRenderer();
    this._setupLights();
    window.addEventListener('resize', this._onResize);
  }

  _createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050508);
    this.scene.fog = new THREE.FogExp2(0x050508, 0.00015);
  }

  _createCamera() {
    const { fov, near, far, position } = CONFIG.camera;
    this.camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / window.innerHeight,
      near,
      far,
    );
    this.camera.position.set(...position);
    this.camera.lookAt(0, 0, 0);
  }

  _createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: CONFIG.renderer.antialias,
      alpha: CONFIG.renderer.alpha,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(CONFIG.renderer.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x050508);
    document.getElementById('app').appendChild(this.renderer.domElement);
  }

  _setupLights() {
    // Minimal ambient — particles are self-illuminated via shaders
    const ambient = new THREE.AmbientLight(0x0a1a0f, 0.3);
    this.scene.add(ambient);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(CONFIG.renderer.pixelRatio);
  }

  getTime() {
    return this.clock.getElapsedTime();
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    this.scene.clear();
  }
}
