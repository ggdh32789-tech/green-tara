varying vec3 vColor;
varying float vAlpha;

uniform sampler2D uSprite;

void main() {
  // Radial soft circle from sprite UV
  vec4 texColor = texture2D(uSprite, gl_PointCoord);

  // Edge-softened circular particle
  float dist = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = 1.0 - smoothstep(0.6, 1.0, dist);
  alpha *= texColor.a;

  // Subtle inner glow — core brighter than edge
  float glow = 1.0 - smoothstep(0.0, 0.45, dist);
  vec3 finalColor = mix(vColor * 0.7, vColor * 1.4, glow);

  gl_FragColor = vec4(finalColor, alpha * vAlpha * 0.9);
}
