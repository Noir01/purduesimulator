import * as THREE from 'three';

// Time of day: sky dome gradient, stars, sun/moon light, fog. `hour` is 0..24.
const KEYS = [ // hour, zenith, horizon, sun colour, sun intensity, ambient intensity, night
  [0, 0x070b24, 0x1a1f45, 0x8fa4ff, 0.25, 0.32, 1],
  [5, 0x0a1030, 0x252a55, 0x8fa4ff, 0.25, 0.32, 1],
  [6.4, 0x2b3f8f, 0xf0a987, 0xffb27a, 1.2, 0.6, 0.55],
  [8, 0x3f7fd6, 0xbfd9ee, 0xfff1dc, 2.6, 1.0, 0],
  [16.5, 0x3a78d0, 0xc2daee, 0xfff1dc, 2.6, 1.0, 0],
  [18.6, 0x2c3aa6, 0xf2b08e, 0xffa866, 1.9, 0.75, 0.15],
  [19.6, 0x16279a, 0xdcb3c8, 0xff9a7a, 0.7, 0.5, 0.75],
  [21, 0x0a1030, 0x2c2c5c, 0x8fa4ff, 0.25, 0.34, 1],
  [24, 0x070b24, 0x1a1f45, 0x8fa4ff, 0.25, 0.32, 1],
];

export function createSky(scene, renderer) {
  const uniforms = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3800, 24, 12), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ float t = pow(clamp(h*1.25+0.02,0.0,1.0),0.55); gl_FragColor = vec4(mix(bottom, top, t),1.0); }',
  }));
  dome.renderOrder = -2; scene.add(dome);
  const sp = [];
  for (let i = 0; i < 900; i++) { const u = Math.random() * 6.283, v = Math.acos(Math.random() * 0.96 + 0.04); sp.push(3600 * Math.sin(v) * Math.cos(u), 3600 * Math.cos(v), 3600 * Math.sin(v) * Math.sin(u)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.renderOrder = -1; scene.add(stars);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x4a4436, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(sun, sun.target);
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 700 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.4;
  scene.fog = new THREE.Fog(0xffffff, 250, 3200);
  const a = new THREE.Color(), b = new THREE.Color(), dir = new THREE.Vector3();
  const sky = { night: 0, hour: 12, shadows: true, dome, stars, sun, hemi, uniforms };
  sky.set = (hour, focus) => {
    sky.hour = hour = ((hour % 24) + 24) % 24;
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= hour) i++;
    const k0 = KEYS[i], k1 = KEYS[i + 1], t = (hour - k0[0]) / (k1[0] - k0[0]);
    const mix = j => a.setHex(k0[j]).lerp(b.setHex(k1[j]), t);
    uniforms.top.value.copy(mix(1)); uniforms.bottom.value.copy(mix(2)); scene.fog.color.copy(uniforms.bottom.value);
    sun.color.copy(mix(3)); sun.intensity = k0[4] + (k1[4] - k0[4]) * t;
    hemi.intensity = k0[5] + (k1[5] - k0[5]) * t; hemi.color.copy(uniforms.top.value).lerp(b.setHex(0xffffff), 0.55);
    sky.night = k0[6] + (k1[6] - k0[6]) * t; stars.material.opacity = Math.max(0, sky.night * 1.4 - 0.4);
    const day = hour > 5.8 && hour < 20.2, ang = ((hour - (day ? 6 : 18)) / 12) * Math.PI; // sun by day, moon by night, both rise east
    dir.set(Math.cos(ang) * 0.85, Math.max(0.12, Math.sin(ang)) * 0.9 + 0.08, 0.45).normalize();
    sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(dir, 300);
    sun.castShadow = sky.shadows && renderer.shadowMap.enabled;
    dome.position.set(focus.x, 0, focus.z); stars.position.copy(dome.position);
  };
  return sky;
}
