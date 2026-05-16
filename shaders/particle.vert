attribute float size;
attribute vec3 customColor;
varying vec3 vColor;
varying float vAlpha;

uniform float uTime;
uniform float uBreathPhase;  // 0..1 breathing cycle
uniform float uMinScale;
uniform float uMaxScale;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  float breathScale = mix(uMinScale, uMaxScale, uBreathPhase);
  gl_PointSize = size * breathScale * (280.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;

  // Fade alpha slightly at edges via depth
  float depthFade = smoothstep(30.0, 5.0, -mvPosition.z);
  vAlpha = depthFade;

  vColor = customColor;
}
