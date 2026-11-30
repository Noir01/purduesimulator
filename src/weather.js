import * as THREE from 'three';

// Live West Lafayette weather (Open-Meteo) or a chosen preset: cloud deck, rain, snow, fog, dimmer light.
const LAT = 40.4237, LON = -86.9212, TZ = 'America/Indiana/Indianapolis';
const URL_ = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=weather_code,cloud_cover,precipitation,visibility,wind_speed_10m,wind_direction_10m,temperature_2m&temperature_unit=fahrenheit&wind_speed_unit=ms`;
const CODES = { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm' };
const RAIN = { 51: 0.2, 53: 0.35, 55: 0.5, 56: 0.3, 57: 0.5, 61: 0.4, 63: 0.7, 65: 1, 66: 0.5, 67: 0.9, 80: 0.5, 81: 0.75, 82: 1, 95: 1, 96: 1, 99: 1 };
const SNOW = { 71: 0.35, 73: 0.7, 75: 1, 77: 0.4, 85: 0.6, 86: 1 };
export const PRESETS = {
  clear: { cloud: 0.08, fog: 0, rain: 0, snow: 0, label: 'Clear' },
  cloudy: { cloud: 0.9, fog: 0, rain: 0, snow: 0, label: 'Overcast' },
  rain: { cloud: 1, fog: 0.12, rain: 0.8, snow: 0, label: 'Rain' },
  snow: { cloud: 1, fog: 0.2, rain: 0, snow: 0.85, label: 'Snow' },
  fog: { cloud: 0.7, fog: 0.9, rain: 0, snow: 0, label: 'Fog' },
};

export function realHour() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date());
  const g = t => +p.find(x => x.type === t).value;
  return g('hour') + g('minute') / 60 + g('second') / 3600;
}

const BOX = 44;
const fallVert = `
  uniform vec3 uCam; uniform float uTime, uFall, uLen, uSize, uSway; uniform vec2 uWind; attribute float aEnd;
  void main() {
    vec3 p = position; float k = 0.75 + 0.5 * fract(position.x * 7.31 + position.z * 3.7);
    p.y -= uTime * uFall * k; p.xz += uWind * uTime; p.x += sin(uTime * 0.9 + position.y) * uSway; p.z += cos(uTime * 0.7 + position.x) * uSway;
    p = mod(p - uCam + ${BOX / 2}.0, ${BOX}.0) - ${BOX / 2}.0 + uCam;
    p.y += aEnd * uLen; p.xz -= aEnd * uWind * uLen / max(uFall, 0.1);
    vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize / max(-mv.z, 1.0);
  }`;
function fall(scene, n, lines, opt) {
  const pos = new Float32Array(n * (lines ? 6 : 3)), end = new Float32Array(n * (lines ? 2 : 1));
  for (let i = 0; i < n; i++) {
    const x = Math.random() * BOX, y = Math.random() * BOX, z = Math.random() * BOX, o = i * (lines ? 6 : 3);
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; if (lines) { pos[o + 3] = x; pos[o + 4] = y; pos[o + 5] = z; end[2 * i + 1] = 1; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uFall: { value: opt.fall }, uLen: { value: opt.len || 0 }, uSize: { value: opt.size || 0 }, uSway: { value: opt.sway || 0 }, uWind: { value: new THREE.Vector2() }, uCol: { value: new THREE.Color(opt.color) }, uA: { value: 0 } },
    vertexShader: fallVert,
    fragmentShader: lines ? 'uniform vec3 uCol; uniform float uA; void main(){ gl_FragColor = vec4(uCol, uA); }'
      : 'uniform vec3 uCol; uniform float uA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uCol, uA * smoothstep(0.5, 0.2, d)); }',
    transparent: true, depthWrite: false, fog: false,
  });
  const o = lines ? new THREE.LineSegments(g, m) : new THREE.Points(g, m);
  o.frustumCulled = false; o.renderOrder = 10; o.visible = false; scene.add(o); o.n = n * (lines ? 2 : 1); return o;
}

export function createWeather(scene, sky) {
  const cur = { cloud: 0.15, fog: 0, rain: 0, snow: 0 };
  const W = { cur, mode: 'live', live: null, error: null, label: '', temp: null, wind: new THREE.Vector2(1.5, 0.5) };
  const rain = fall(scene, 9000, true, { fall: 24, len: 0.75, color: 0xb9c6d6 });
  const snow = fall(scene, 7000, false, { fall: 1.9, size: 150, sway: 0.5, color: 0xffffff });
  // cloud deck: one big plane of drifting noise high over the campus
  const cu = { uCover: { value: 0 }, uTime: { value: 0 }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uOff: { value: new THREE.Vector2() } };
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: cu, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uCover, uTime; uniform vec3 uLit, uShade; uniform vec2 uOff; varying vec2 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 11.0; a *= 0.5; } return s; }
      void main(){
        vec2 q = (vP + uOff) * 0.0011 + uTime * vec2(0.006, 0.002);
        float d = fbm(q), d2 = fbm(q * 2.7 + 5.0);
        float a = smoothstep(1.02 - uCover * 1.05, 1.3 - uCover * 1.05, d + d2 * 0.25);
        float edge = 1.0 - smoothstep(2200.0, 4300.0, length(vP));
        gl_FragColor = vec4(mix(uShade, uLit, clamp(d2 * 1.4 - 0.15, 0.0, 1.0)), a * edge * 0.93);
      }`,
  }));
  clouds.position.y = 620; clouds.renderOrder = -1; clouds.frustumCulled = false; scene.add(clouds);

  const fetchLive = async () => {
    try {
      const c = (await (await fetch(URL_)).json()).current, code = c.weather_code ?? 0, vis = c.visibility ?? 20000;
      const fog = Math.max(code === 45 || code === 48 ? 0.85 : 0, Math.min(1, Math.max(0, (3 / Math.max(vis, 200) - 3e-4) / 0.0045)));
      const freezing = (c.temperature_2m ?? 50) <= 33, wet = c.precipitation > 0 ? Math.min(1, 0.2 + c.precipitation / 4) : 0;
      W.live = { cloud: (c.cloud_cover ?? 40) / 100, fog, rain: Math.max(RAIN[code] ?? 0, SNOW[code] || freezing ? 0 : wet), snow: Math.max(SNOW[code] ?? 0, !RAIN[code] && freezing ? wet : 0), label: CODES[code] ?? 'Weather', temp: Math.round(c.temperature_2m), wind: c.wind_speed_10m ?? 0, dir: c.wind_direction_10m ?? 270 };
      W.error = null;
    } catch (e) { W.error = String(e.message ?? e); }
  };
  fetchLive(); setInterval(() => { if (W.mode === 'live' && !document.hidden) fetchLive(); }, 30 * 60e3);

  const grey = new THREE.Color(), tmp = new THREE.Color();
  let t = 0;
  W.update = (dt, camera, focus) => {
    t += dt;
    const target = W.mode === 'live' ? W.live : PRESETS[W.mode];
    if (target) {
      const k = 1 - Math.exp(-dt * 0.6); for (const f of ['cloud', 'fog', 'rain', 'snow']) cur[f] += (target[f] - cur[f]) * k;
      W.label = target.label; W.temp = W.mode === 'live' ? target.temp : null;
      if (W.mode === 'live') { const a = (target.dir + 180) * Math.PI / 180, s = Math.min(8, target.wind); W.wind.set(Math.sin(a) * s, -Math.cos(a) * s); } else W.wind.set(2, 0.6);
    } else W.label = W.error ? 'Weather unavailable' : '';
    const day = 1 - sky.night * 0.88, gloom = Math.min(1, Math.max(cur.cloud > 0.55 ? (cur.cloud - 0.55) * 1.8 : 0, cur.rain, cur.snow * 0.9, cur.fog));
    // grey the sky and the light under heavy cover
    grey.setRGB(0.58, 0.62, 0.68).multiplyScalar(day * (1 - cur.rain * 0.3));
    sky.uniforms.top.value.lerp(tmp.copy(grey).multiplyScalar(0.85), gloom * 0.85); sky.uniforms.bottom.value.lerp(grey, gloom * 0.9);
    scene.fog.color.copy(sky.uniforms.bottom.value);
    sky.sun.intensity *= 1 - 0.75 * gloom; sky.hemi.intensity *= 1 + 0.15 * gloom - 0.2 * cur.rain;
    sky.stars.material.opacity *= 1 - Math.min(1, cur.cloud * 1.2);
    const thick = Math.max(cur.fog, cur.snow * 0.55, cur.rain * 0.35);
    scene.fog.near = 250 * (1 - thick) + 4 * thick; scene.fog.far = 3200 * Math.pow(1 - thick, 2.2) + 140;
    // clouds
    cu.uCover.value = cur.cloud; cu.uTime.value = t; clouds.position.x = focus.x; clouds.position.z = focus.z; cu.uOff.value.set(focus.x, focus.z);
    cu.uLit.value.copy(sky.sun.color).lerp(tmp.setRGB(1, 1, 1), 0.6).multiplyScalar(day * (1 - gloom * 0.35));
    cu.uShade.value.setRGB(0.5, 0.54, 0.62).multiplyScalar(day * (1 - gloom * 0.4)).lerp(sky.uniforms.bottom.value, 0.25);
    clouds.visible = cur.cloud > 0.03;
    // precipitation follows the camera
    for (const [o, amt, a] of [[rain, cur.rain, 0.5], [snow, cur.snow, 0.9]]) {
      o.visible = amt > 0.02; if (!o.visible) continue;
      const u = o.material.uniforms; u.uCam.value.copy(camera.position); u.uTime.value = t; u.uWind.value.copy(W.wind).multiplyScalar(o === snow ? 0.5 : 1); u.uA.value = a * (0.35 + 0.65 * day);
      o.geometry.setDrawRange(0, Math.floor(o.n * Math.min(1, 0.15 + amt) / 2) * 2);
    }
    W.wet = cur.rain;
  };
  W.text = () => (W.temp != null ? W.temp + '°F · ' : '') + W.label;
  return W;
}
