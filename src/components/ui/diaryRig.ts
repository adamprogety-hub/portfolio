import * as T from 'three';

// The original GLB has a single red-edged block between two endpapers.
// Build each half from those same bounds. The gutter and the exposed edges
// flex together so the spread stays solid even when viewed from the side.
function halfBlock(size: T.Vector3, side: -1 | 1, paper: T.Material, edges: T.Material) {
  const columns = 48;
  const rows = 32;
  const points: number[] = [], curved: number[] = [], uv: number[] = [], colors: number[] = [];
  const faces: number[] = [];
  const perimeter: number[] = [];
  const radius = 0.006;
  const height = size.y / 2;

  for (let j = 0; j <= rows; j++) {
    // Put more vertices near the rounded fore-edge corners and the binding.
    const y = -height * Math.cos(Math.PI * j / rows);
    const dy = Math.max(0, Math.abs(y) - height + radius);
    const inset = radius - Math.sqrt(Math.max(0, radius ** 2 - dy ** 2));
    for (let i = 0; i <= columns; i++) {
      const x = (size.x - inset) * (i / columns) ** 1.55;
      const u = x / size.x;
      // The centre fold sinks and each page arches slightly as it settles.
      const lift = 0.0024 * (1 - u ** 1.6) - 0.0078 * Math.exp(-x / 0.005);
      points.push(x, y, -side * 0.00008);
      curved.push(x, y, side * lift);
      uv.push(side > 0 ? u : 1 - u, y / size.y + 0.5);
      const shade = 1 - 0.73 * Math.exp(-x / 0.006) - 0.1 * u * u;
      colors.push(shade, shade, shade);
      const k = j * (columns + 1) + i;
      if (i && j) faces.push(k - columns - 2, k - columns - 1, k, k - columns - 2, k, k - 1);
    }
  }

  const pageIndices = faces.length;
  for (let i = 0; i < columns; i++) perimeter.push(i);
  for (let i = 0; i < rows; i++) perimeter.push(i * (columns + 1) + columns);
  for (let i = columns; i > 0; i--) perimeter.push(rows * (columns + 1) + i);
  for (let i = rows; i >= 0; i--) perimeter.push(i * (columns + 1));

  // Duplicate the rim to keep a crisp seam between paper and coloured edges.
  for (const [index, i] of perimeter.entries()) {
    const k = points.length / 3;
    const x = points[i * 3], y = points[i * 3 + 1];
    const bottom = -side * size.z / 2;
    points.push(x, y, points[i * 3 + 2], x, y, bottom);
    curved.push(x, y, curved[i * 3 + 2], x, y, bottom);
    uv.push(x + y, 0.5, x + y, side > 0 ? 0 : 1);
    colors.push(1, 1, 1, 1, 1, 1);
    if (index) faces.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  if (side < 0) {
    for (let i = 0; i < faces.length; i += 3) [faces[i], faces[i + 1]] = [faces[i + 1], faces[i]];
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(faces);
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.addGroup(0, pageIndices, 0);
  geo.addGroup(pageIndices, faces.length - pageIndices, 1);
  geo.setAttribute('position', new T.Float32BufferAttribute(curved, 3));
  geo.computeVertexNormals();
  geo.morphAttributes.position = [geo.getAttribute('position')];
  geo.morphAttributes.normal = [geo.getAttribute('normal').clone()];
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.computeVertexNormals();
  return new T.Mesh(geo, [paper, edges]);
}

export async function bindDiary(root: T.Object3D, dir: string) {
  const block = root.getObjectByName('A5') as T.Mesh<T.BufferGeometry, T.Material>;
  const spine = root.getObjectByName('Spine')!;
  const bounds = new T.Box3().setFromObject(block);
  const size = bounds.getSize(new T.Vector3());
  const anchor = bounds.getCenter(new T.Vector3());
  anchor.x = bounds.min.x;
  const loader = new T.TextureLoader();
  const sheets = await Promise.all(['left', 'right'].map(async side => {
    const map = await loader.loadAsync(dir + '/page-' + side + '.png').catch(() => null);
    if (map) map.colorSpace = T.SRGBColorSpace;
    return new T.MeshStandardMaterial({ map, color: 0xd9d6d3, vertexColors: true, roughness: 0.88 });
  }));
  function pivot() {
    const group = new T.Group();
    group.position.copy(anchor);
    root.add(group);
    return group;
  }
  const hinge = pivot();
  for (const name of ['Front', 'Endpaper', 'Button']) hinge.attach(root.getObjectByName(name)!);
  const binding = pivot();
  binding.attach(spine);
  const left = halfBlock(size, -1, sheets[0], block.material);
  const right = halfBlock(size, 1, sheets[1], block.material);
  hinge.add(left);
  pivot().add(right);
  block.removeFromParent();
  block.geometry.dispose();

  // A few sheets trail the cover. Their free edges lag behind the fold.
  const segments = 24;
  const reverse = sheets[0].map?.clone();
  if (reverse) {
    reverse.offset.x = 1;
    reverse.repeat.x = -1;
  }
  const ink = { color: 0xd9d6d3, roughness: 0.88 };
  const paper = [
    new T.MeshStandardMaterial({ ...ink, map: sheets[1].map }),
    new T.MeshStandardMaterial({ ...ink, map: reverse ?? null, side: T.BackSide }),
  ];
  const leaves = Array.from({ length: 3 }, () => {
    const geo = new T.PlaneGeometry(size.x, size.y - 0.001, segments, 1);
    geo.translate(size.x / 2, 0, 0);
    geo.addGroup(0, geo.index!.count, 0);
    geo.addGroup(0, geo.index!.count, 1);
    const page = new T.Mesh(geo, paper);
    page.position.copy(anchor);
    page.visible = false;
    root.add(page);
    return page;
  });
  return (time: number) => {
    const progress = T.MathUtils.smoothstep(time, 0, 0.88);
    const angle = Math.PI * progress;
    hinge.rotation.y = -angle;
    binding.rotation.y = -angle / 2;
    binding.scale.z = 1 - 0.76 * Math.sin(angle / 2);
    const fold = size.z * 0.54 * Math.sin(angle / 2);
    binding.position.copy(anchor);
    binding.position.x -= fold * Math.cos(angle / 2);
    binding.position.z -= fold * Math.sin(angle / 2);
    const bow = T.MathUtils.smoothstep(time, 0.77, 1);
    left.morphTargetInfluences![0] = right.morphTargetInfluences![0] = bow;
    leaves.forEach((page, i) => {
      const turn = T.MathUtils.smoothstep(time, 0.11 + 0.08 * i, 0.88 + 0.055 * i);
      page.visible = turn > 0 && turn < 1;
      if (!page.visible) return;
      const position = page.geometry.attributes.position;
      for (let j = 0; j < position.count; j++) {
        const u = j % (segments + 1) / segments;
        const a = Math.PI * turn - 0.36 * u * Math.sin(Math.PI * turn);
        position.setX(j, size.x * u * Math.cos(a));
        position.setZ(j, size.x * u * Math.sin(a));
      }
      position.needsUpdate = true;
      page.geometry.computeVertexNormals();
    });
  };
}
