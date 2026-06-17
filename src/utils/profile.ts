import { GRID, terrainHeights, getCurrentHeight } from "./terrainData";

export interface ProfilePoint {
  distance: number;
  originalHeight: number;
  excavatedHeight: number;
}

function bresenhamLine(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
): [number, number][] {
  const points: [number, number][] = [];
  const dx = Math.abs(x1 - x0);
  const dz = Math.abs(z1 - z0);
  const sx = x0 < x1 ? 1 : -1;
  const sz = z0 < z1 ? 1 : -1;
  let err = dx - dz;
  let x = x0;
  let z = z0;
  for (;;) {
    points.push([x, z]);
    if (x === x1 && z === z1) break;
    const e2 = 2 * err;
    if (e2 > -dz) {
      err -= dz;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      z += sz;
    }
  }
  return points;
}

export function computeProfile(
  start: [number, number],
  end: [number, number],
  depth: number,
): ProfilePoint[] {
  const cells = bresenhamLine(start[0], start[1], end[0], end[1]);
  const result: ProfilePoint[] = [];
  let cumDist = 0;
  for (let i = 0; i < cells.length; i++) {
    const [cx, cz] = cells[i];
    const h = terrainHeights[cz * GRID + cx];
    if (i > 0) {
      const [px, pz] = cells[i - 1];
      cumDist += Math.sqrt((cx - px) ** 2 + (cz - pz) ** 2);
    }
    result.push({
      distance: cumDist,
      originalHeight: h,
      excavatedHeight: getCurrentHeight(h, depth),
    });
  }
  return result;
}
