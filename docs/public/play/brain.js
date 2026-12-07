import { mountBrainTutorial } from './brain-tutorial.js';

const limbicSector = 1;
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
uniform bool isolateHighlight;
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
  if (isolateHighlight && active >= 0.0) {
    tint = mix(vec3(.18, .38, .72), vec3(1.0, .66, .16), selected);
  }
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
  return { vertices: new Float32Array(vertices), points };
}

function createRenderer(canvas, { vertices, points }, isolateHighlight) {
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
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  for (const [name, size, offset] of [['position', 3, 0], ['normal', 3, 12], ['sector', 1, 24]]) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 28, offset);
  }
  const uniforms = Object.fromEntries(['rotation', 'scale', 'active', 'pixelRatio', 'picking']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  gl.uniform3fv(gl.getUniformLocation(program, 'palette[0]'), palette.flat());
  gl.uniform1i(gl.getUniformLocation(program, 'isolateHighlight'), Number(isolateHighlight));
  gl.disable(gl.DITHER);
  const pixel = new Uint8Array(4);

  function draw(rotation, active, picking = false) {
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
    gl.uniform2f(uniforms.rotation, rotation.yaw, rotation.tilt);
    gl.uniform2f(uniforms.scale, fit / width, fit / height);
    gl.uniform1f(uniforms.active, active);
    gl.uniform1f(uniforms.pixelRatio, ratio);
    gl.uniform1i(uniforms.picking, Number(picking));
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 7);
  }

  return {
    draw,
    lowerRightPoint({ yaw, tilt }) {
      const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
      const cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt);
      let edge = -Infinity;
      let right = 0, down = 0;
      for (const [x, y, z] of points) {
        const projectedX = cosYaw * x + sinYaw * z;
        const projectedY = sinTilt * (cosYaw * z - sinYaw * x) - cosTilt * y;
        if (projectedX + projectedY <= edge) continue;
        edge = projectedX + projectedY;
        right = projectedX;
        down = projectedY;
      }
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const scale = Math.min(width, height) * .46;
      return { x: width / 2 + right * scale, y: height / 2 + down * scale };
    },
    sectorPoint(index, rotation) {
      draw(rotation, -1, true);
      const rect = canvas.getBoundingClientRect();
      const size = Math.floor(Math.min(canvas.width, canvas.height) / 2);
      if (!size) return;
      const left = Math.floor((canvas.width - size) / 2);
      const bottom = Math.floor((canvas.height - size) / 2);
      const pixels = new Uint8Array(size * size * 4);
      gl.readPixels(left, bottom, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let closest;
      let distance = Infinity;
      const stride = Math.max(1, Math.floor(size / 48));
      for (let y = stride; y < size - stride; y += stride) {
        for (let x = stride; x < size - stride; x += stride) {
          const offset = (y * size + x) * 4;
          const neighbors = [offset, offset - 4 * stride, offset + 4 * stride,
            offset - 4 * size * stride, offset + 4 * size * stride];
          if (!neighbors.every(pixel => pixels[pixel] === index + 1)) continue;
          const candidate = (x - size / 2) ** 2 + (y - size / 2) ** 2;
          if (candidate >= distance) continue;
          distance = candidate;
          closest = {
            x: rect.left + (left + x + .5) * rect.width / canvas.width,
            y: rect.bottom - (bottom + y + .5) * rect.height / canvas.height,
          };
        }
      }
      return closest;
    },
    pick(event, rotation) {
      draw(rotation, -1, true);
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) * canvas.width / rect.width);
      const y = canvas.height - 1 - Math.floor((event.clientY - rect.top) * canvas.height / rect.height);
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return -1;
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[0] - 1;
    },
  };
}

async function loadBrainRenderer(canvas, isolateHighlight = false) {
  const response = await fetch(new URL('./brain.obj', import.meta.url));
  if (!response.ok) throw new Error('Brain model request failed.');
  return createRenderer(canvas, meshFromObj(await response.text()), isolateHighlight);
}

export async function mountBackgroundBrain(canvas, signal) {
  let renderer;
  try {
    renderer = await loadBrainRenderer(canvas, true);
  } catch {
    if (!signal?.aborted) canvas.hidden = true;
    return;
  }
  if (signal?.aborted) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const rotation = { yaw: 1.15, tilt: -.27 };
  let frame;
  let previous;
  function render() {
    renderer.draw(rotation, Number(canvas.dataset.highlightSector ?? -1));
  }
  function draw(time) {
    if (previous !== undefined) {
      rotation.yaw = (rotation.yaw + Math.min(time - previous, 50) * .00025) % (2 * Math.PI);
    }
    previous = time;
    render();
    frame = requestAnimationFrame(draw);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    previous = undefined;
    if (motion.matches) render();
    else frame = requestAnimationFrame(draw);
  }
  const resizeObserver = new ResizeObserver(render);
  resizeObserver.observe(canvas);
  const highlightObserver = new MutationObserver(render);
  highlightObserver.observe(canvas, { attributeFilter: ['data-highlight-sector'] });
  motion.addEventListener('change', updateMotion);
  signal?.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    highlightObserver.disconnect();
    motion.removeEventListener('change', updateMotion);
  }, { once: true });
  updateMotion();
}

export async function mountBrain(map) {
  const stage = map.querySelector('.brain-stage');
  const canvas = map.querySelector('canvas');
  const totalXp = map.querySelector('.brain-total-xp');
  const cards = [...map.querySelectorAll('.skill-sector')];
  const labels = cards.map(card => card.querySelector('.sector-label'));
  const skillLists = cards.map(card => card.querySelector('ul'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const rotation = { yaw: 1.15, tilt: -.27 };
  const dragThreshold = 5;
  const dragSensitivity = .008;
  const maxTilt = Math.PI / 3;
  const hoverSampleInterval = 48;
  let press;
  let canvasPointer;
  let lastHoverSample = -Infinity;
  let hoverSamplePending = false;
  let suppressClick = false;
  let hovered = -1;
  let hoverTimeout;
  let dismissed = -1;
  let focused = -1;
  let selected = -1;
  let renderer;
  let active = -1;
  let tutorial;

  function drawMap(highlight = active) {
    if (!renderer) return;
    renderer.draw(rotation, highlight);
    const point = renderer.lowerRightPoint(rotation);
    totalXp.style.setProperty('--xp-left', `${Math.round(stage.offsetLeft + point.x + 22)}px`);
    totalXp.style.setProperty('--xp-top', `${Math.round(stage.offsetTop + point.y + 22)}px`);
  }

  function update() {
    active = selected >= 0 ? selected : focused >= 0 ? focused : hovered;
    cards.forEach((card, index) => {
      card.classList.toggle('is-active', index === active);
      labels[index].setAttribute('aria-pressed', String(index === selected));
      const expanded = !renderer || index === active;
      labels[index].setAttribute('aria-expanded', String(expanded));
      skillLists[index].inert = !expanded;
    });
    drawMap(map.dataset.brainTutorial === 'region' ? limbicSector : active);
  }

  function clearPreview() {
    clearTimeout(hoverTimeout);
    hoverTimeout = undefined;
    hovered = -1;
  }

  function scheduleRetraction() {
    if (hovered < 0 || hoverTimeout !== undefined) return;
    hoverTimeout = setTimeout(() => {
      clearPreview();
      update();
    }, 400);
  }

  function closeCard(index) {
    dismissed = index;
    selected = -1;
    focused = -1;
    clearPreview();
    update();
  }

  function startTutorial() {
    tutorial = mountBrainTutorial(map, {
      hasBrain: Boolean(renderer),
      showLimbic() {
        rotation.yaw = 1.15;
        rotation.tilt = -.27;
        update();
      },
      limbicPoint() {
        const point = renderer.sectorPoint(limbicSector, rotation);
        update();
        return point;
      },
      pinLimbic() {
        selected = limbicSector;
        update();
      },
      restoreMap(openingGame) {
        tutorial = undefined;
        if (openingGame) update();
        else closeCard(selected);
      },
    });
  }

  cards.forEach((card, index) => {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch' && hovered === index) {
        clearTimeout(hoverTimeout);
        hoverTimeout = undefined;
      }
    });
    card.addEventListener('pointerleave', scheduleRetraction);
    card.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) {
        focused = index;
        update();
      }
    });
    card.addEventListener('focusout', event => {
      if (focused === index && !card.contains(event.relatedTarget)) {
        focused = -1;
        update();
      }
    });
    labels[index].addEventListener('click', () => {
      if (selected === index) {
        closeCard(index);
      } else {
        clearPreview();
        selected = index;
        update();
      }
    });
  });
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active >= 0) {
      if (skillLists[active].contains(document.activeElement)) labels[active].focus();
      closeCard(active);
    }
  });

  try {
    renderer = await loadBrainRenderer(canvas);
  } catch (error) {
    console.warn('Brain Skills Map:', error);
    map.querySelector('#brain-instructions').textContent = 'Explore the regions and choose an available game.';
    update();
    startTutorial();
    return;
  }

  function clearCanvasHover() {
    clearPreview();
    canvas.classList.remove('is-over-sector');
  }

  function sampleCanvasHover(time) {
    if (tutorial) return;
    if (!canvasPointer || time - lastHoverSample < hoverSampleInterval) return;
    lastHoverSample = time;
    hoverSamplePending = false;
    const hit = renderer.pick(canvasPointer, rotation);
    canvas.classList.toggle('is-over-sector', hit >= 0);
    if (hit !== dismissed) dismissed = -1;
    if (hit >= 0 && hit !== dismissed && selected < 0) {
      if (hovered === hit && hoverTimeout === undefined) {
        drawMap();
        return;
      }
      clearPreview();
      hovered = hit;
      update();
    } else {
      scheduleRetraction();
      // The picking pass occupies the visible framebuffer until it is redrawn.
      drawMap();
    }
  }

  canvas.addEventListener('pointerdown', event => {
    if (tutorial && map.dataset.brainTutorial !== 'drag') return;
    if (!event.isPrimary || event.button !== 0 || press) return;
    suppressClick = false;
    if (event.pointerType !== 'mouse') return;
    canvasPointer = undefined;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, ...rotation };
    canvas.setPointerCapture(press.id);
  });
  canvas.addEventListener('pointermove', event => {
    if (press) {
      if (press.id !== event.pointerId) return;
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (!suppressClick && Math.hypot(dx, dy) < dragThreshold) return;
      suppressClick = true;
      clearCanvasHover();
      canvas.classList.add('is-dragging');
      rotation.yaw = (press.yaw + dx * dragSensitivity) % (2 * Math.PI);
      rotation.tilt = Math.max(-maxTilt, Math.min(maxTilt, press.tilt + dy * dragSensitivity));
      update();
      return;
    }
    if (event.pointerType === 'touch') return;
    canvasPointer = { clientX: event.clientX, clientY: event.clientY };
    hoverSamplePending = true;
    sampleCanvasHover(performance.now());
  });
  function finishDrag(event) {
    if (!press || press.id !== event.pointerId) return;
    suppressClick ||= event.type !== 'pointerup';
    press = undefined;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    const bounds = canvas.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX >= bounds.right ||
        event.clientY < bounds.top || event.clientY >= bounds.bottom) {
      suppressClick = true;
      clearCanvasHover();
      update();
    }
    if (event.type === 'pointerup' && suppressClick) tutorial?.dragged();
  }
  canvas.addEventListener('pointerup', finishDrag);
  canvas.addEventListener('pointercancel', finishDrag);
  canvas.addEventListener('lostpointercapture', finishDrag);
  canvas.addEventListener('pointerleave', () => {
    canvasPointer = undefined;
    dismissed = -1;
    canvas.classList.remove('is-over-sector');
    scheduleRetraction();
  });
  canvas.addEventListener('click', event => {
    if (suppressClick || event.detail > 1) return;
    const hit = renderer.pick(event, rotation);
    if (tutorial) {
      if (hit === limbicSector) tutorial.selectedLimbic();
      update();
      return;
    }
    if (selected === hit) {
      closeCard(hit);
    } else {
      clearPreview();
      focused = -1;
      selected = hit;
      update();
    }
  });
  canvas.addEventListener('dblclick', () => {
    if (!tutorial && !suppressClick && selected >= 0) closeCard(selected);
  });
  stage.hidden = false;
  update();
  const sizeObserver = new ResizeObserver(update);
  sizeObserver.observe(canvas);
  startTutorial();
  let previous = 0;
  function animate(time) {
    const rotating = !tutorial && !motion.matches && !press && selected < 0 && previous > 0;
    if (rotating) {
      rotation.yaw = (rotation.yaw + Math.min(time - previous, 50) * .00025) % (2 * Math.PI);
    }
    if (canvasPointer && time - lastHoverSample >= hoverSampleInterval && (rotating || hoverSamplePending)) {
      sampleCanvasHover(time);
    } else if (rotating) {
      drawMap();
    }
    previous = time;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
