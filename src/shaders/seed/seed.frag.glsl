precision highp float;

uniform float uTime;
uniform float uEnergy;
uniform vec3 uShellColor;
uniform vec3 uCoreColor;
uniform vec3 uRimColor;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying float vDisplacement;

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);

  float ndv = max(dot(normal, viewDir), 0.0);

  // Dark preserved shell with soft directional key light.
  vec3 keyDir = normalize(vec3(-0.4, 0.7, 0.6));
  float key = max(dot(normal, keyDir), 0.0);
  vec3 shell = uShellColor * (0.12 + 0.5 * pow(key, 1.6));

  // Very faint internal light bleeding through thinner regions.
  float core = pow(1.0 - ndv, 2.4);
  float pulse = 0.5 + 0.5 * sin(uTime * 0.6);
  vec3 inner = uCoreColor * core * (0.10 + 0.16 * uEnergy) * (0.7 + 0.3 * pulse);

  // Fresnel rim, restrained.
  float rim = pow(1.0 - ndv, 4.0);
  vec3 rimCol = uRimColor * rim * 0.22;

  // Displacement adds subtle preserved veining.
  float veins = smoothstep(0.02, 0.14, abs(vDisplacement)) * 0.06;

  vec3 color = shell + inner + rimCol + veins * uRimColor;
  color = color / (color + vec3(1.0)); // gentle tonemap

  gl_FragColor = vec4(color, 1.0);
}
