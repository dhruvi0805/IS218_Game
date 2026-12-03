const palette = [
  [1, .30, .64], [.68, .39, 1], [1, .70, .24],
  [.20, .62, 1], [.50, .95, .28], [.20, .91, .94],
];

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute float sector;
uniform vec2 rotation;
uniform vec2 scale;
varying vec3 surfaceNormal;
varying vec3 surfacePosition;
varying float region;
vec3 turn(vec3 v) {
  float c = cos(rotation.x), s = sin(rotation.x);
  vec3 yaw = vec3(c*v.x + s*v.z, v.y, c*v.z - s*v.x);
  c = cos(rotation.y);
  s = sin(rotation.y);
  return vec3(yaw.x, c*yaw.y - s*yaw.z, s*yaw.y + c*yaw.z);
}
void main() {
  vec3 p = turn(position);
  surfaceNormal = turn(normal);
  surfacePosition = p;
  region = sector;
  gl_Position = vec4(p.xy * scale, -p.z * .45, 1.0);
}`;

const fragmentSource = `
precision mediump float;
uniform vec3 palette[6];
uniform float active;
uniform float pixelRatio;
uniform bool picking;
varying vec3 surfaceNormal;
varying vec3 surfacePosition;
varying float region;
void main() {
  if (picking) {
    gl_FragColor = vec4((region + 1.0) / 255.0, 0.0, 0.0, 1.0);
    return;
  }
  vec3 tint = palette[0];
  for (int i = 1; i < 6; i++) {
    if (abs(region - float(i)) < .25) tint = palette[i];
  }
  vec3 n = normalize(surfaceNormal);
  float rim = pow(1.0 - abs(n.z), 2.0);
  float light = max(dot(n, normalize(vec3(-.55, .65, .72))), 0.0);
  float scan = .66 + .34 * smoothstep(.12, .8, fract(gl_FragCoord.y / (3.2 * pixelRatio)));
  float selected = 1.0 - step(.25, abs(region - active));
  vec3 ice = vec3(.47, .81, 1.0);
  vec3 base = tint * (.18 + .24 * light + selected * .32);
  vec3 edge = mix(ice, vec3(.84, .43, 1.0), smoothstep(.68, 1.0, rim) * .33);
  float contour = rim * .66 + pow(light, 5.0) * .33;
  gl_FragColor = vec4((base + edge * contour + tint * rim * selected * .42) * scan, 1.0);
}`;

// The OBJ is a single surface. These divisions use centered model coordinates.
function sectorAt([x, y, z]) {
  if (y < -.34 && z < -.12) return 5;
  if (z < -.48) return 4;
  if (y < -.14 && Math.abs(x) > .32) return 2;
  if (y < .16 && Math.abs(z) < .36) return 1;
  return z > .34 ? 0 : 3;
}

function meshFromObj(source) {
  const positions = [];
  const faces = [];
  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith('v ')) positions.push(line.trim().split(/\s+/).slice(1, 4).map(Number));
    if (line.startsWith('f ')) faces.push(line.trim().split(/\s+/).slice(1).map(ref => Number(ref.split('/')[0]) - 1));
  }
  if (!positions.length || !faces.length) throw new Error('The brain OBJ has no geometry.');

  const limits = [0, 1, 2].map(axis => {
    const values = positions.map(point => point[axis]);
    return [Math.min(...values), Math.max(...values)];
  });
  const radius = Math.max(...limits.map(([min, max]) => (max - min) / 2));
  const points = positions.map(point => point.map((value, axis) => {
    const [min, max] = limits[axis];
    return (value - (min + max) / 2) / radius;
  }));
  const normals = points.map(() => [0, 0, 0]);
  const triangles = [];
  for (const face of faces) {
    const center = [0, 1, 2].map(axis => face.reduce((sum, index) => sum + points[index][axis], 0) / face.length);
    const sector = sectorAt(center);
    for (let offset = 1; offset < face.length - 1; offset++) {
      const indices = [face[0], face[offset], face[offset + 1]];
      const [a, b, c] = indices.map(index => points[index]);
      const u = b.map((value, axis) => value - a[axis]);
      const v = c.map((value, axis) => value - a[axis]);
      const normal = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]];
      for (const index of indices) normal.forEach((value, axis) => { normals[index][axis] += value; });
      triangles.push({ indices, sector });
    }
  }
  for (const normal of normals) {
    const length = Math.hypot(...normal) || 1;
    normal.forEach((value, axis) => { normal[axis] = value / length; });
  }
  const vertices = [];
  for (const { indices, sector } of triangles) {
    for (const index of indices) vertices.push(...points[index], ...normals[index], sector);
  }
  return new Float32Array(vertices);
}

function createRenderer(canvas, mesh) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, depth: true });
  if (!gl) throw new Error('WebGL unavailable.');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  for (const [name, size, offset] of [['position', 3, 0], ['normal', 3, 12], ['sector', 1, 24]]) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 28, offset);
  }
  const uniforms = Object.fromEntries(['rotation', 'scale', 'active', 'pixelRatio', 'picking']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  gl.uniform3fv(gl.getUniformLocation(program, 'palette[0]'), palette.flat());
  gl.disable(gl.DITHER);
  const pixel = new Uint8Array(4);

  function draw(yaw, active, picking = false) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const fit = Math.min(width, height) * .92;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms.rotation, yaw, -.27);
    gl.uniform2f(uniforms.scale, fit / width, fit / height);
    gl.uniform1f(uniforms.active, active);
    gl.uniform1f(uniforms.pixelRatio, ratio);
    gl.uniform1i(uniforms.picking, Number(picking));
    gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 7);
  }

  return {
    draw,
    pick(event, yaw) {
      draw(yaw, -1, true);
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) * canvas.width / rect.width);
      const y = canvas.height - 1 - Math.floor((event.clientY - rect.top) * canvas.height / rect.height);
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return -1;
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[0] - 1;
    },
  };
}

export async function mountBrain(map) {
  const stage = map.querySelector('.brain-stage');
  const canvas = map.querySelector('canvas');
  const cards = [...map.querySelectorAll('.skill-sector')];
  const toggle = map.querySelector('[data-rotation]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let yaw = 1.15;
  let hovered = -1;
  let focused = -1;
  let selected = -1;
  let paused = motion.matches;
  let renderer;
  let active = -1;

  function update() {
    active = hovered >= 0 ? hovered : focused >= 0 ? focused : selected;
    cards.forEach((card, index) => {
      card.classList.toggle('is-active', index === active);
      card.querySelector('button').setAttribute('aria-pressed', String(index === selected));
    });
    renderer?.draw(yaw, active);
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Start rotation' : 'Pause rotation';
    toggle.setAttribute('aria-pressed', String(paused));
  }

  cards.forEach((card, index) => {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') { hovered = index; update(); }
    });
    card.addEventListener('pointerleave', () => { hovered = -1; update(); });
    card.addEventListener('focusin', () => { focused = index; update(); });
    card.addEventListener('focusout', event => {
      if (!card.contains(event.relatedTarget)) { focused = -1; update(); }
    });
    card.querySelector('button').addEventListener('click', () => {
      selected = selected === index ? -1 : index;
      update();
    });
  });
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      selected = -1;
      update();
    }
  });

  try {
    const response = await fetch(new URL('./brain.obj', import.meta.url));
    if (!response.ok) throw new Error('Brain model request failed.');
    renderer = createRenderer(canvas, meshFromObj(await response.text()));
  } catch (error) {
    console.warn('Brain Skills Map:', error);
    map.querySelector('#brain-instructions').textContent = 'Explore the regions and choose an available game.';
    return;
  }

  canvas.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    hovered = renderer.pick(event, yaw);
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    update();
  });
  canvas.addEventListener('pointerleave', () => { hovered = -1; update(); });
  canvas.addEventListener('click', event => {
    const hit = renderer.pick(event, yaw);
    selected = selected === hit ? -1 : hit;
    if (hit >= 0) cards[hit].scrollIntoView({ block: 'nearest' });
    update();
  });
  toggle.addEventListener('click', () => setPaused(!paused));
  motion.addEventListener('change', event => setPaused(event.matches));
  for (const button of stage.querySelectorAll('[data-turn]')) {
    button.addEventListener('click', () => {
      yaw += Number(button.dataset.turn) * Math.PI / 6;
      update();
    });
  }

  stage.hidden = false;
  setPaused(paused);
  update();
  const sizeObserver = new ResizeObserver(() => renderer.draw(yaw, active));
  sizeObserver.observe(canvas);
  let previous = 0;
  function animate(time) {
    if (!paused && active < 0 && previous) {
      yaw = (yaw + Math.min(time - previous, 50) * .00025) % (2 * Math.PI);
      renderer.draw(yaw, active);
    }
    previous = time;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
