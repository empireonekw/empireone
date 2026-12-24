import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { BAR_SHAPE, E_SHAPE, MARK, O_HOLE, O_SHAPE } from '../lib/logo.js';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }
`;

// Office photo with a dark grade, a liquid lens under the pointer and a liquid wipe between slides.
const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uA, uB;
  uniform float uAspectA, uAspectB, uAspect, uMix, uTime, uForce, uZoom;
  uniform vec2 uMouse, uLogo;
  uniform float uLogoSize;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }

  vec2 cover(vec2 uv, float image) {
    vec2 s = uAspect > image ? vec2(1.0, image / uAspect) : vec2(uAspect / image, 1.0);
    return (uv - 0.5) * s * uZoom + vec2(0.5, 0.5 + (1.0 - s.y) * 0.06);
  }

  void main() {
    vec2 uv = vUv;
    vec2 toMouse = (uv - uMouse) * vec2(uAspect, 1.0);
    float d = length(toMouse);
    float lens = exp(-d * d * 26.0) * uForce;
    float ring = sin(d * 46.0 - uTime * 7.0) * exp(-d * 6.0) * uForce;
    uv -= normalize(toMouse + 1e-5) * (lens * 0.05 + ring * 0.010) / vec2(uAspect, 1.0);

    float n = fbm(vUv * vec2(uAspect, 1.0) * 2.6 + uTime * 0.05);
    float wipe = smoothstep(0.0, 1.0, clamp((uMix * 1.5 - 0.25 - (n - 0.5) * 0.9 - (vUv.x - 0.5) * 0.35) * 2.4, 0.0, 1.0));
    wipe = uMix <= 0.0 ? 0.0 : (uMix >= 1.0 ? 1.0 : wipe);
    vec2 push = (vec2(n, fbm(vUv * 3.0 + 9.0)) - 0.5) * 0.30;
    vec3 a = texture2D(uA, cover(uv + push * wipe, uAspectA)).rgb;
    vec3 b = texture2D(uB, cover(uv - push * (1.0 - wipe), uAspectB)).rgb;
    vec3 c = mix(a, b, wipe);

    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(c, l * vec3(0.50, 0.76, 1.45), 0.6) * 0.5;
    float shade = mix(0.10, 1.0, smoothstep(0.0, 0.78, vUv.x));
    shade *= mix(0.10, 1.0, smoothstep(0.0, 0.62, vUv.y)) * mix(1.0, 0.28, smoothstep(0.6, 1.0, vUv.y));
    // A pool of shadow with a faint blue halo behind the logo, so busy photos never fight with it.
    float pool = length((vUv - uLogo) * vec2(uAspect, 1.25)) / uLogoSize;
    shade *= mix(0.12, 1.0, smoothstep(0.3, 1.6, pool));
    c = c * shade + vec3(0.002, 0.004, 0.014);
    c += vec3(0.001, 0.014, 0.07) * exp(-pool * pool * 1.5);
    c += vec3(0.02, 0.10, 0.22) * wipe * (1.0 - wipe) * 1.6;
    c += vec3(0.05, 0.09, 0.15) * lens * 0.35;

    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

const toShape = (points, hole) => {
  const flip = (list) => list.map(([x, y]) => new THREE.Vector2((x - MARK.width / 2) / 100, (MARK.height / 2 - y) / 100));
  const shape = new THREE.Shape(flip(points));
  if (hole) shape.holes.push(new THREE.Path(flip(hole)));
  return shape;
};

// A dark studio with a few bright softboxes: crisp white and blue streaks on the edges, no grey room in the glass.
function studio() {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#01040f');
  const panel = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel('#ffffff', 14, 7, 1.6, 0, 7, 3);
  panel('#dff0ff', 9, 1, 7, -7, 1, 3);
  panel('#2f8dff', 10, 1.6, 8, 7, 0, 1);
  panel('#0a50ff', 7, 9, 2, 0, -7, 2);
  panel('#1a6dff', 3, 8, 5, 0, 1, -8);
  panel('#ffffff', 5, 0.5, 4, 3.5, 3, 7);
  return room;
}

// Crystal: glass coloured by depth, with a light-to-deep gradient, glowing edges and a glint that sweeps across.
function crystal(options, { top, deep, rim, glow, streaks = 1 }, time) {
  const material = new THREE.MeshPhysicalMaterial({ transmission: 1, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.02, ...options });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uTime: time, uTop: { value: new THREE.Color(top) }, uDeep: { value: new THREE.Color(deep) }, uRim: { value: new THREE.Color(rim) }, uGlow: { value: glow }, uStreaks: { value: streaks },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nuniform float uTime, uGlow, uStreaks;\nuniform vec3 uTop, uDeep, uRim;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float height = smoothstep(-1.5, 1.4, vLocal.y - vLocal.x * 0.3);
        float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
        float sweep = vLocal.x + vLocal.y * 0.7 - (mod(uTime * 1.5, 13.0) - 5.0);
        // Window-like streaks that slide over the flat faces as the logo turns.
        float slant = vLocal.x * 0.75 - vLocal.y * 0.55 + normal.x * 5.0 + normal.y * 2.0;
        float streaks = smoothstep(0.0, 0.05, slant + 1.9) * smoothstep(1.0, 0.0, slant + 1.0) * 0.8
          + smoothstep(0.0, 0.04, slant - 0.35) * (1.0 - smoothstep(0.42, 0.5, slant)) * 0.7
          + smoothstep(0.0, 0.05, slant - 1.1) * smoothstep(1.3, 0.0, slant - 1.2) * 0.6;
        totalEmissiveRadiance += uRim * streaks * smoothstep(-1.4, 1.3, vLocal.y) * 0.22 * uStreaks;
        totalEmissiveRadiance += mix(uDeep, uTop, height * height) * uGlow + uRim * edge * 0.75 + uRim * exp(-sweep * sweep * 9.0) * 0.3 * uGlow;`);
  };
  return material;
}

export async function createHeroScene(canvas, images, { reduced, phone, onReady }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.transmissionResolutionScale = 0.6;

  const loader = new THREE.TextureLoader();
  // Only the first photo is needed to start. The others load once the scene is on screen.
  const textures = [];
  const load = (i) => {
    textures[i] ??= loader.loadAsync(images[i]).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
    return textures[i];
  };
  const first = await load(0);
  const ratio = (t) => t.image.width / t.image.height;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio();
  const env = pmrem.fromScene(room, 0.015);
  room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  scene.environment = env.texture;
  scene.environmentIntensity = 1;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.z = 10;
  const key = new THREE.DirectionalLight('#cfe6ff', 2.2);
  key.position.set(-3, 5, 6);
  const rim = new THREE.PointLight('#0a8cff', 60);
  rim.position.set(4, -2, 3);
  scene.add(key, rim);

  const uniforms = {
    uA: { value: first },
    uB: { value: first },
    uAspectA: { value: ratio(first) },
    uAspectB: { value: ratio(first) },
    uAspect: { value: 1 },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uForce: { value: 0 },
    uZoom: { value: 1 },
    uMouse: { value: new THREE.Vector2(0.7, 0.5) },
    uLogo: { value: new THREE.Vector2(0.7, 0.6) },
    uLogoSize: { value: 0.4 },
  };
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthWrite: false, toneMapped: false }),
  );
  photo.frustumCulled = false;
  photo.renderOrder = -1;
  scene.add(photo);

  const glass = crystal(
    { color: '#3d8bff', thickness: 2.2, roughness: 0.07, dispersion: 4, attenuationColor: '#0838d8', attenuationDistance: 0.9, specularIntensity: 1, envMapIntensity: 1.5 },
    { top: '#0f78ff', deep: '#01127a', rim: '#4aa8ff', glow: 0.5 }, uniforms.uTime,
  );
  // The bar of the E is the bright part of the logo.
  const barGlass = crystal(
    { color: '#5cc4ff', thickness: 1.2, roughness: 0.05, attenuationColor: '#1fa8ff', attenuationDistance: 1, envMapIntensity: 1.3 },
    { top: '#22b8ff', deep: '#0086ff', rim: '#b8ecff', glow: 0.95 }, uniforms.uTime,
  );
  const water = crystal(
    { color: '#8fc0ff', thickness: 1.1, roughness: 0.02, dispersion: 5, attenuationColor: '#0a55f0', attenuationDistance: 0.8 },
    { top: '#1c7dff', deep: '#0a3fe0', rim: '#8fd0ff', glow: 0.4, streaks: 0 }, uniforms.uTime,
  );

  const extrude = { depth: 0.42, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.075, bevelOffset: -0.06, bevelSegments: 8, curveSegments: 4 };
  const mark = new THREE.Group();
  for (const [shape, material] of [[toShape(E_SHAPE), glass], [toShape(O_SHAPE, O_HOLE), glass], [toShape(BAR_SHAPE), barGlass]]) {
    const geometry = new THREE.ExtrudeGeometry(shape, extrude);
    geometry.translate(0, 0, -extrude.depth / 2);
    mark.add(new THREE.Mesh(geometry, material));
  }

  // Drops of liquid that merge and split as they circle the logo, wide enough not to hide the letters.
  const liquid = new MarchingCubes(phone ? 40 : 64, water, false, false, phone ? 16000 : 40000);
  liquid.isolation = 70;
  liquid.scale.setScalar(3.9);
  const rig = new THREE.Group();
  rig.add(mark, liquid);
  scene.add(rig);

  let scroll = 0;
  let anchor = { x: 0, y: 0, s: 1 };
  const pointer = { x: 0.7, y: 0.5, force: 0 };
  let transition = null;
  let viewHeight = 1;
  let wanted = 0;
  let disposed = false;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(16)) * 10;
    const vw = vh * camera.aspect;
    anchor = camera.aspect > 1
      ? { x: vw * 0.2, y: vh * 0.1, s: Math.min(vw * 0.062, 0.72) }
      : { x: 0, y: vh * 0.23, s: Math.min(vw * 0.115, 0.6) };
    uniforms.uLogoSize.value = (anchor.s * 5.6) / vh;
    viewHeight = vh;
    if (reduced) draw(0);
  };

  const onPointer = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    pointer.force = Math.min(1, pointer.force + Math.hypot(x - pointer.x, y - pointer.y) * 5);
    pointer.x = x;
    pointer.y = y;
  };

  let elapsed = 0;
  function draw(dt) {
    elapsed += dt;
    const ease = 1 - Math.exp(-dt * 5);
    const u = uniforms;
    u.uTime.value = elapsed;
    u.uMouse.value.x += (pointer.x - u.uMouse.value.x) * ease;
    u.uMouse.value.y += (pointer.y - u.uMouse.value.y) * ease;
    pointer.force *= Math.exp(-dt * 1.4);
    u.uForce.value += (pointer.force - u.uForce.value) * ease;
    u.uZoom.value = 0.94 - scroll * 0.12;

    if (transition) {
      transition.t = Math.min(1, transition.t + dt / 1.5);
      const t = transition.t;
      u.uMix.value = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      if (t === 1) {
        u.uA.value = u.uB.value;
        u.uAspectA.value = u.uAspectB.value;
        u.uMix.value = 0;
        transition = null;
      }
    }
    const spin = transition ? Math.sin(transition.t * Math.PI) : 0;

    rig.position.set(anchor.x, anchor.y + scroll * 1.6, 0);
    rig.scale.setScalar(anchor.s * (1 + scroll * 0.35));
    u.uLogo.value.set(0.5 + rig.position.x / (viewHeight * camera.aspect), 0.5 + rig.position.y / viewHeight);
    const lookX = (u.uMouse.value.x - 0.5) * 0.7;
    const lookY = (u.uMouse.value.y - 0.5) * 0.5;
    mark.rotation.set(-lookY + Math.sin(elapsed * 0.5) * 0.08 + scroll * 0.9, lookX - 0.28 + Math.sin(elapsed * 0.37) * 0.16 + spin * 0.9, Math.sin(elapsed * 0.3) * 0.03);
    mark.position.y = Math.sin(elapsed * 0.8) * 0.08;

    liquid.reset();
    for (let i = 0; i < 6; i++) {
      const a = elapsed * (0.22 + i * 0.035) + i * 1.9;
      const r = 0.36 + 0.03 * Math.sin(elapsed * 0.4 + i);
      liquid.addBall(0.5 + Math.cos(a) * r, 0.5 + Math.sin(a * 1.13) * r * 0.66, 0.46 + Math.sin(a) * 0.12, 0.09 + 0.07 * ((i * 7) % 3), 12);
    }
    liquid.update();
    renderer.render(scene, camera);
  }

  let last = 0;
  const loop = (now) => {
    draw(Math.min(0.05, (now - (last || now)) / 1000));
    last = now;
  };
  const setRunning = (on) => {
    last = 0;
    renderer.setAnimationLoop(on && !reduced ? loop : null);
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas.parentElement);
  const view = new IntersectionObserver(([e]) => setRunning(e.isIntersecting));
  view.observe(canvas);
  window.addEventListener('pointermove', onPointer, { passive: true });
  resize();
  await renderer.compileAsync(scene, camera); // lets the graphics driver prepare without freezing the page
  draw(0);
  onReady?.();
  const rest = setTimeout(() => images.forEach((_, i) => load(i)), 1500);

  return {
    setScroll: (p) => { scroll = p; },
    async goTo(i) {
      wanted = i;
      const next = await load(i);
      if (wanted !== i || disposed) return;
      const u = uniforms;
      if (transition) {
        u.uA.value = u.uB.value;
        u.uAspectA.value = u.uAspectB.value;
      }
      u.uB.value = next;
      u.uAspectB.value = ratio(next);
      if (reduced) {
        u.uA.value = next;
        u.uAspectA.value = u.uAspectB.value;
        draw(0);
      } else {
        u.uMix.value = 0;
        transition = { t: 0 };
      }
    },
    dispose() {
      disposed = true;
      clearTimeout(rest);
      sizes.disconnect();
      view.disconnect();
      window.removeEventListener('pointermove', onPointer);
      renderer.setAnimationLoop(null);
      scene.traverse((o) => o.geometry?.dispose());
      [glass, barGlass, water, photo.material, env, pmrem].forEach((x) => x.dispose());
      textures.forEach((t) => t?.then((x) => x.dispose()));
      renderer.dispose();
    },
  };
}
