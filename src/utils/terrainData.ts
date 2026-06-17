const GRID = 100;
const MIN_CELL_HEIGHT = 0.1;

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

const perm = new Uint8Array(512);
const grad3 = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];

function initPerm(seed: number) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807 + 0) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}

function dot3(g: number[], x: number, y: number, z: number): number {
  return g[0] * x + g[1] * y + g[2] * z;
}

function noise3D(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);
  const u = fade(x);
  const v = fade(y);
  const w = fade(z);
  const A = perm[X] + Y;
  const AA = perm[A] + Z;
  const AB = perm[A + 1] + Z;
  const B = perm[X + 1] + Y;
  const BA = perm[B] + Z;
  const BB = perm[B + 1] + Z;
  return lerp(
    lerp(
      lerp(dot3(grad3[perm[AA] % 12], x, y, z), dot3(grad3[perm[BA] % 12], x - 1, y, z), u),
      lerp(dot3(grad3[perm[AB] % 12], x, y - 1, z), dot3(grad3[perm[BB] % 12], x - 1, y - 1, z), u),
      v,
    ),
    lerp(
      lerp(dot3(grad3[perm[AA + 1] % 12], x, y, z - 1), dot3(grad3[perm[BA + 1] % 12], x - 1, y, z - 1), u),
      lerp(dot3(grad3[perm[AB + 1] % 12], x, y - 1, z - 1), dot3(grad3[perm[BB + 1] % 12], x - 1, y - 1, z - 1), u),
      v,
    ),
    w,
  );
}

function fbm(x: number, y: number, octaves: number): number {
  let val = 0;
  let amp = 1;
  let freq = 1;
  let max = 0;
  for (let i = 0; i < octaves; i++) {
    val += noise3D(x * freq, y * freq, 0) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / max;
}

function generateTerrainData(): Float32Array {
  initPerm(42);
  const data = new Float32Array(GRID * GRID);
  const scale = 0.04;
  for (let z = 0; z < GRID; z++) {
    for (let x = 0; x < GRID; x++) {
      const nx = x * scale;
      const nz = z * scale;
      const n = fbm(nx, nz, 6);
      const h = (n + 1) * 0.5 * 8;
      const dist = Math.sqrt((x - 50) ** 2 + (z - 50) ** 2);
      const edgeFade = Math.max(0, 1 - dist / 55);
      data[z * GRID + x] = Math.max(0.2, h * edgeFade);
    }
  }
  return data;
}

const terrainHeights = generateTerrainData();
const maxH = Math.max(...terrainHeights);

function getEffectiveCutoff(depth: number): number {
  return Math.max(maxH - depth, MIN_CELL_HEIGHT);
}

function getCurrentHeight(originalHeight: number, depth: number): number {
  const cutoff = getEffectiveCutoff(depth);
  return depth > 0 && originalHeight > cutoff ? cutoff : originalHeight;
}

export { GRID, MIN_CELL_HEIGHT, terrainHeights, maxH, getEffectiveCutoff, getCurrentHeight };
