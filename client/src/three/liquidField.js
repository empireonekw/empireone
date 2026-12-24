import * as THREE from 'three';

// Slow dark-blue liquid behind the whole page. Drawn small and stretched, because it is only soft colour.
const fragmentShader = /* glsl */ `
  uniform float uTime, uScroll;
  uniform vec2 uSize;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.0 + 5.0) * 0.28 + noise(p * 4.0 + 1.0) * 0.12; }
  void main() {
    vec2 p = gl_FragCoord.xy / uSize.y * 1.5;
    p.y -= uScroll * 0.55;
    float t = uTime * 0.05;
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(4.2, 1.7) - t));
    float f = fbm(p + q * 2.4 + t * 0.6);
    float vein = pow(1.0 - abs(f * 2.0 - 1.0), 9.0);
    vec3 c = mix(vec3(0.014, 0.018, 0.050), vec3(0.020, 0.060, 0.190), smoothstep(0.42, 0.86, f));
    c += vec3(0.02, 0.20, 0.46) * vein * smoothstep(0.35, 0.8, q.x) * 0.55;
    c += (hash(gl_FragCoord.xy) - 0.5) * 0.012;
    gl_FragColor = vec4(c, 1.0);
  }
`;

export function createLiquidField(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'low-power' });
  const uniforms = { uTime: { value: 8 }, uScroll: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) } };
  const material = new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene().add(mesh);
  const camera = new THREE.Camera();
  const draw = () => {
    uniforms.uScroll.value = window.scrollY / window.innerHeight;
    renderer.render(scene, camera);
  };
  const resize = () => {
    renderer.setSize(Math.ceil(innerWidth * 0.35), Math.ceil(innerHeight * 0.35), false);
    renderer.getDrawingBufferSize(uniforms.uSize.value);
    draw();
  };
  let last = 0;
  if (!reduced) {
    renderer.setAnimationLoop((now) => {
      if (now - last < 32) return;
      uniforms.uTime.value += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
    });
  }
  window.addEventListener('resize', resize);
  resize();
  return () => {
    window.removeEventListener('resize', resize);
    renderer.setAnimationLoop(null);
    mesh.geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
