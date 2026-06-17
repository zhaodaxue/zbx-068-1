import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import TerrainMesh from "./TerrainMesh";
import CameraControls from "./CameraControls";
import ProfileMarkers from "./ProfileMarkers";

function Lights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[50, 80, 30]}
        intensity={1.0}
        castShadow={false}
      />
      <directionalLight position={[-30, 40, -20]} intensity={0.25} />
    </>
  );
}

function GroundPlane() {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial color="#2a2a2e" roughness={0.95} />
    </mesh>
  );
}

export default function Scene() {
  const cameraProps = useMemo(
    () => ({
      position: [60, 70, 60] as [number, number, number],
      fov: 50,
      near: 0.1,
      far: 500,
    }),
    [],
  );

  return (
    <Canvas camera={cameraProps} gl={{ antialias: true }} style={{ background: "#1a1a1e" }}>
      <Lights />
      <GroundPlane />
      <TerrainMesh />
      <ProfileMarkers />
      <CameraControls />
    </Canvas>
  );
}
