import { useRef, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import { useTerrainStore } from "@/store/terrainStore";

const INITIAL_POSITION = [60, 70, 60] as const;
const INITIAL_TARGET = [0, 0, 0] as const;

export default function CameraControls() {
  const controlsRef = useRef<OrbitControlsType>(null);
  const { camera } = useThree();
  const resetTrigger = useTerrainStore((s) => s.cameraResetTrigger);

  useEffect(() => {
    if (resetTrigger === 0) return;
    camera.position.set(...INITIAL_POSITION);
    camera.lookAt(...INITIAL_TARGET);
    if (controlsRef.current) {
      controlsRef.current.target.set(...INITIAL_TARGET);
      controlsRef.current.update();
    }
  }, [resetTrigger, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.12}
      minDistance={15}
      maxDistance={200}
      maxPolarAngle={Math.PI / 2.05}
      mouseButtons={{
        LEFT: 0,
        MIDDLE: 1,
        RIGHT: 2,
      }}
    />
  );
}
