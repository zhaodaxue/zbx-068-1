import { useMemo } from "react";
import * as THREE from "three";
import { Line } from "@react-three/drei";
import { useTerrainStore } from "@/store/terrainStore";
import { GRID, terrainHeights, getCurrentHeight } from "@/utils/terrainData";

function Marker({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.5, 0.5, 1.8, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.4}
        roughness={0.3}
        metalness={0.2}
      />
    </mesh>
  );
}

export default function ProfileMarkers() {
  const start = useTerrainStore((s) => s.profileStart);
  const end = useTerrainStore((s) => s.profileEnd);
  const depth = useTerrainStore((s) => s.excavationDepth);

  const startPos = useMemo(() => {
    if (!start) return null;
    const h = terrainHeights[start[1] * GRID + start[0]];
    const currentH = getCurrentHeight(h, depth);
    return [start[0] - GRID / 2 + 0.5, currentH + 1.0, start[1] - GRID / 2 + 0.5] as [number, number, number];
  }, [start, depth]);

  const endPos = useMemo(() => {
    if (!end) return null;
    const h = terrainHeights[end[1] * GRID + end[0]];
    const currentH = getCurrentHeight(h, depth);
    return [end[0] - GRID / 2 + 0.5, currentH + 1.0, end[1] - GRID / 2 + 0.5] as [number, number, number];
  }, [end, depth]);

  const linePoints = useMemo(() => {
    if (!startPos || !endPos) return null;
    return [new THREE.Vector3(...startPos), new THREE.Vector3(...endPos)];
  }, [startPos, endPos]);

  return (
    <>
      {startPos && <Marker position={startPos} color="#22c55e" />}
      {endPos && <Marker position={endPos} color="#ef4444" />}
      {linePoints && (
        <Line points={linePoints} color="#fbbf24" lineWidth={2.5} />
      )}
    </>
  );
}
