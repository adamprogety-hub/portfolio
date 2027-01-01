import * as T from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { COLLECTION, type ProductId } from '@/data/branding';
import { bindDiary } from './diaryRig';

export interface ProductScene {
  toggle: (open: boolean) => void;
  zoom: (factor: number) => void;
  turn: (key: string) => void;
  chooseDay: (day: number) => void;
  reset: () => void;
  dispose: () => void;
}

function resources(scene: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  scene.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of [object.material].flat()) materials.add(material);
  });
  const textures = new Set<T.Texture>();
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof T.Texture) textures.add(value);
    }
  }
  return { geometries, materials, textures };
}

function disposeModel(scene: T.Object3D) {
  const { geometries, materials, textures } = resources(scene);
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) {
    texture.dispose();
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close();
  }
}

// A soft contact shadow in the plane of the real base. From below the
// single-sided plane disappears, leaving the bottom of the model visible.
function floorShadow(cup: boolean) {
  const mask = document.createElement('canvas');
  mask.width = mask.height = 256;
  const ctx = mask.getContext('2d')!;
  const shade = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  shade.addColorStop(0, '#060308ee');
  shade.addColorStop(0.26, '#060308a8');
  shade.addColorStop(0.58, '#06030845');
  shade.addColorStop(1, '#06030800');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 256);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(cup ? 0.166 : 0.345, cup ? 0.145 : 0.178),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(mask), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.00015;
  return shadow;
}

// Camera targets in metres, in the coordinates of the supplied GLBs.
function viewpoint(id: ProductId, open: boolean, aspect: number) {
  const fit = (height: number, width: number) => Math.max(height, width / aspect);
  const target = new T.Vector3();
  if (id === 'cofer') {
    target.y = open ? 0.084 : 0.067;
    return { target, distance: open ? fit(0.432, 0.27) : fit(0.334, 0.253), theta: 0.1, phi: open ? 0.92 : 1.2 };
  }
  if (id === 'diary') {
    target.set(open ? -0.034 : 0, -0.015, 0);
    return { target, distance: open ? fit(0.59, 0.84) : fit(0.59, 0.408), theta: open ? -0.06 : 0.19, phi: open ? 1.88 : 1.78 };
  }
  if (id === 'desk') {
    target.y = 0.072;
    return { target, distance: fit(0.407, 0.52), theta: open ? Math.PI : -0.43, phi: 1.31 };
  }
  target.y = open ? -0.078 : 0;
  return { target, distance: fit(open ? 0.48 : 1.78, 0.69), theta: open ? 0 : -0.1, phi: Math.PI / 2 };
}

export async function createProductScene(
  canvas: HTMLCanvasElement, id: ProductId, signal: AbortSignal, onDay: (day: number) => void,
): Promise<ProductScene | null> {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return null;
  const dir = `${COLLECTION}/${id}`;
  const response = await fetch(dir + '/model.glb', { signal });
  if (!response.ok) throw new Error(`Model ${id}: ${response.status}`);
  const model = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  const spread = id === 'diary' && !signal.aborted ? await bindDiary(model.scene, dir) : null;
  if (signal.aborted) {
    disposeModel(model.scene);
    return null;
  }

  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  const scene = new T.Scene();
  scene.add(model.scene);
  const camera = new T.PerspectiveCamera(29, 1, 0.002, 9);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.minDistance = { cofer: 0.126, diary: 0.105, desk: 0.16, wall: 0.155 }[id];
  orbit.maxDistance = id === 'wall' ? 5 : 2;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const light = (x: number, y: number, z: number, energy: number) => {
    const source = new T.DirectionalLight(0xfffaf7, energy);
    source.position.set(x, y, z);
    scene.add(source);
  };

  let roomMap: T.WebGLRenderTarget | undefined;
  const releaseRenderer = () => {
    orbit.dispose();
    disposeModel(scene);
    if (roomMap) roomMap.dispose();
    else scene.environment?.dispose();
    renderer.dispose();
    if (!canvas.isConnected) renderer.forceContextLoss();
  };
  if (id === 'cofer') {
    // Keep the backdrop transparent. The studio lights are reflected
    // in the metal and the clear lid, independent of the page background.
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.99;
    const studio = await new HDRLoader().loadAsync(dir + '/studio.hdr').catch(() => null);
    if (signal.aborted) {
      studio?.dispose();
      releaseRenderer();
      return null;
    }
    if (studio) {
      studio.mapping = T.EquirectangularReflectionMapping;
      scene.environment = studio;
      scene.environmentRotation.y = -0.18;
    }
    light(-1.2, 1.3, -0.9, 1.1);
  }
  if (!scene.environment) {
    const room = new RoomEnvironment();
    const pmrem = new T.PMREMGenerator(renderer);
    roomMap = pmrem.fromScene(room, id === 'diary' ? 0.025 : 0.035);
    scene.environment = roomMap.texture;
    room.dispose();
    pmrem.dispose();
  }
  if (id === 'diary') {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    scene.environmentRotation.y = 0.85;
    scene.environmentIntensity = 0.58;
    light(-1.6, 1.25, 1.6, 1.55);
    light(1, 0.4, 0.22, 1.45);
    light(-1, 1, -0.6, 2.2);
  } else if (id !== 'cofer') {
    scene.environmentIntensity = 0.34;
    for (const sign of [-1, 1]) light(-1.2 * sign, 1.25, 2.4 * sign, 1.9);
  }

  if (id === 'cofer' || id === 'desk') scene.add(floorShadow(id === 'cofer'));
  model.scene.traverse(part => {
    if (part instanceof T.Mesh && part.material.map) {
      part.material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    }
  });

  // Upload large material maps in separate frames. Otherwise the first
  // render synchronously uploads all maps and links every program at once.
  try {
    for (const texture of resources(scene).textures) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      signal.throwIfAborted();
      renderer.initTexture(texture);
    }
    await renderer.compileAsync(scene, camera);
    signal.throwIfAborted();
  } catch (error) {
    releaseRenderer();
    if (signal.aborted) return null;
    throw error;
  }
  const lid = model.scene.getObjectByName('Lid');
  const mixer = new T.AnimationMixer(model.scene);
  const release = T.AnimationClip.findByName(model.animations, 'Release');
  const clasp = release ? mixer.clipAction(release) : null;
  if (clasp) {
    clasp.clampWhenFinished = true;
    clasp.setLoop(T.LoopOnce, 1).play();
  }
  const pointer = model.scene.getObjectByName('Pointer');
  const outer = model.scene.getObjectByName('Outer');
  const strip = model.scene.getObjectByName('Slider');
  // The lens and the moving part often change on the same frame.
  let repaint = 0;
  const render = () => {
    if (repaint || signal.aborted) return;
    repaint = requestAnimationFrame(() => {
      repaint = 0;
      renderer.render(scene, camera);
    });
  };
  orbit.addEventListener('change', render);
  let move: gsap.core.Tween | null = null;
  let mechanism: gsap.core.Tween | null = null;
  let opened = false;
  const amount = { value: 0 };
  const cancelMove = () => move?.kill();
  orbit.addEventListener('start', cancelMove);

  const fly = (end: T.Spherical, target: T.Vector3, seconds: number, followBook = false) => {
    cancelMove();
    const start = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
    const offset = orbit.target.clone();
    const closedBook = followBook ? viewpoint('diary', false, camera.aspect) : null;
    const openBook = followBook ? viewpoint('diary', true, camera.aspect) : null;
    const delta = end.theta - start.theta;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const progress = { t: 0 };
    const update = () => {
      const t = progress.t;
      orbit.target.lerpVectors(offset, target, t);
      let radius = T.MathUtils.lerp(start.radius, end.radius, t);
      // Make room for the strap as it unfolds on the right, then track the
      // cover across the binding. Follow the same path backwards on close.
      if (closedBook && openBook) {
        const phase = opened ? t : 1 - t;
        const unlock = T.MathUtils.smoothstep(phase, 0, 0.32);
        const unfold = T.MathUtils.smoothstep(phase, 0.42, 0.86);
        orbit.target.x += openBook.target.x * (unfold - phase) + 0.036 * (unlock - unfold);
        radius += (openBook.distance - closedBook.distance)
          * (T.MathUtils.smoothstep(phase, 0, 0.65) - phase) + 0.07 * Math.sin(phase * Math.PI);
      }
      camera.position.setFromSphericalCoords(
        radius,
        T.MathUtils.lerp(start.phi, end.phi, t), start.theta + t * turn,
      ).add(orbit.target);
      orbit.update();
    };
    if (reduced.matches || !seconds) {
      progress.t = 1;
      update();
      return;
    }
    move = gsap.to(progress, { t: 1, duration: seconds, ease: followBook ? 'none' : 'power2.inOut', onUpdate: update });
  };
  const frame = (seconds: number, followBook = false) => {
    const { target, distance, phi, theta } = viewpoint(id, opened, camera.aspect);
    fly(new T.Spherical(distance, phi, theta), target, seconds, followBook);
  };
  let width = 0, height = 0, pixelRatio = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio, 2.5, 2560 / Math.max(w, h));
    if (w === width && h === height && dpr === pixelRatio) return;
    width = w;
    height = h;
    pixelRatio = dpr;
    renderer.setDrawingBufferSize(w, h, dpr);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frame(0);
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  // Present the actual model before the gallery removes its poster.
  cancelAnimationFrame(repaint);
  repaint = 0;
  renderer.render(scene, camera);

  const stop = () => {
    observer.disconnect();
    cancelAnimationFrame(repaint);
    cancelMove();
    mechanism?.kill();
    orbit.enabled = false;
  };
  signal.addEventListener('abort', stop, { once: true });

  const toggle = (open: boolean) => {
    opened = open;
    const remaining = Math.abs(Number(open) - amount.value);
    const duration = reduced.matches ? 0 : spread && remaining ? 1.86 * remaining : 0.72;
    frame(duration, !!spread && remaining === 1);
    if (!lid && !clasp) return;
    mechanism?.kill();
    mechanism = gsap.to(amount, {
      value: Number(open), duration, ease: spread ? 'none' : 'power1.inOut',
      onUpdate: () => {
        if (lid) lid.position.y = 0.036 * amount.value;
        if (clasp && release) {
          clasp.enabled = true;
          clasp.paused = false;
          const unlocked = T.MathUtils.smoothstep(amount.value, 0, 0.32);
          mixer.setTime(unlocked * (release.duration - 0.00001));
          spread?.(T.MathUtils.clamp((amount.value - 0.31) / 0.69, 0, 1));
        }
        render();
      },
    });
  };

  // The printed January block has three leading cells. The ring and strip
  // are separate meshes in the supplied model, both driven by the same day.
  const chooseDay = (day: number) => {
    if (!pointer || !outer || !strip || day < 1 || day > 31) return;
    const k = day + 2;
    const x = (817 + 191 * (k % 7)) / 2300 * 0.297 - 0.1485;
    const y = 0.0025 - (390 + 139 * Math.floor(k / 7)) / 1250 * 0.1614;
    pointer.position.set(x, y, 0);
    outer.position.set(x, y, 0);
    strip.position.y = y;
    onDay(day);
    render();
  };
  let down: T.Vector2 | null = null;
  const begin = (e: PointerEvent) => { down = e.isPrimary ? new T.Vector2(e.clientX, e.clientY) : null; };
  const pickDate = (e: PointerEvent) => {
    if (!down || camera.position.z <= 0 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
    const bounds = canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(
      2 * (e.clientX - bounds.left) / bounds.width - 1,
      1 - 2 * (e.clientY - bounds.top) / bounds.height,
    ), camera);
    const point = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -0.00266), new T.Vector3());
    if (!point) return;
    const col = Math.round(((point.x + 0.1485) / 0.297 * 2300 - 817) / 191);
    const row = Math.round(((0.0025 - point.y) / 0.1614 * 1250 - 390) / 139);
    if (col >= 0 && col <= 6) chooseDay(7 * row + col - 2);
  };
  if (id === 'wall') {
    canvas.addEventListener('pointerdown', begin);
    canvas.addEventListener('pointerup', pickDate);
  }

  // No persistent animation loop. OrbitControls and the short tweens repaint on demand.
  return {
    toggle, chooseDay,
    reset: () => { toggle(false); if (id === 'wall') chooseDay(16); },
    zoom: factor => {
      const view = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      view.radius = T.MathUtils.clamp(view.radius * factor, orbit.minDistance, orbit.maxDistance);
      fly(view, orbit.target.clone(), 0.26);
    },
    turn: key => {
      const view = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      if (key === 'ArrowLeft' || key === 'ArrowRight') view.theta += key === 'ArrowLeft' ? 0.25 : -0.25;
      else view.phi = T.MathUtils.clamp(view.phi + (key === 'ArrowUp' ? -0.17 : 0.17), 0.01, Math.PI - 0.01);
      fly(view, orbit.target.clone(), 0.16);
    },
    dispose: () => {
      signal.removeEventListener('abort', stop);
      stop();
      canvas.removeEventListener('pointerdown', begin);
      canvas.removeEventListener('pointerup', pickDate);
      orbit.removeEventListener('change', render);
      orbit.removeEventListener('start', cancelMove);
      mixer.stopAllAction();
      mixer.uncacheRoot(model.scene);
      releaseRenderer();
    },
  };
}
