import { useRef, useMemo, useEffect, useCallback } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  GRID,
  terrainHeights,
  maxH,
  getEffectiveCutoff,
  getCurrentHeight,
} from "@/utils/terrainData";
import { useTerrainStore } from "@/store/terrainStore";

const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();

function getTerrainColor(h: number): THREE.Color {
  const t = h / maxH;
  if (t < 0.25) {
    tmpColor.setRGB(0.22, 0.55, 0.18);
  } else if (t < 0.5) {
    const f = (t - 0.25) / 0.25;
    tmpColor.setRGB(0.22 + f * 0.45, 0.55 - f * 0.1, 0.18 - f * 0.08);
  } else if (t < 0.75) {
    const f = (t - 0.5) / 0.25;
    tmpColor.setRGB(0.67 + f * 0.13, 0.45 - f * 0.1, 0.1 - f * 0.02);
  } else {
    const f = (t - 0.75) / 0.25;
    tmpColor.setRGB(0.8 - f * 0.05, 0.35 - f * 0.08, 0.08);
  }
  return tmpColor;
}

const EXCAVATED_COLOR = new THREE.Color(0.12, 0.14, 0.2);

export default function TerrainMesh() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const depth = useTerrainStore((s) => s.excavationDepth);
  const prevDepthRef = useRef(0);
  const profileMode = useTerrainStore((s) => s.profileMode);
  const setProfileStart = useTerrainStore((s) => s.setProfileStart);
  const setProfileEnd = useTerrainStore((s) => s.setProfileEnd);

  const geometry = useMemo(() => new THREE.BoxGeometry(0.95, 1, 0.95), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.75,
        metalness: 0.05,
        flatShading: true,
      }),
    [],
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < GRID * GRID; i++) {
      const x = i % GRID;
      const z = Math.floor(i / GRID);
      const h = terrainHeights[i];
      dummy.position.set(x - GRID / 2 + 0.5, h / 2, z - GRID / 2 + 0.5);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, getTerrainColor(h));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    prevDepthRef.current = 0;
  }, []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (depth === prevDepthRef.current) return;
    prevDepthRef.current = depth;

    const effectiveCutoff = getEffectiveCutoff(depth);

    for (let i = 0; i < GRID * GRID; i++) {
      const x = i % GRID;
      const z = Math.floor(i / GRID);
      const h = terrainHeights[i];
      const currentH = getCurrentHeight(h, depth);
      const isExcavated = depth > 0 && h > effectiveCutoff;

      dummy.position.set(x - GRID / 2 + 0.5, currentH / 2, z - GRID / 2 + 0.5);
      dummy.scale.set(1, currentH, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (isExcavated) {
        mesh.setColorAt(i, EXCAVATED_COLOR);
      } else {
        mesh.setColorAt(i, getTerrainColor(h));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (profileMode === "idle" || e.instanceId === undefined) return;
      e.stopPropagation();
      const gx = e.instanceId % GRID;
      const gz = Math.floor(e.instanceId / GRID);
      if (profileMode === "start") {
        setProfileStart([gx, gz]);
      } else {
        setProfileEnd([gx, gz]);
      }
    },
    [profileMode, setProfileStart, setProfileEnd],
  );

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, GRID * GRID]}
      frustumCulled={false}
      onClick={handleClick}
    />
  );
}
