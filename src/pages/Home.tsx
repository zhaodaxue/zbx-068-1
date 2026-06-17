import Scene from "@/components/Scene";
import Sidebar from "@/components/Sidebar";
import { useTerrainStore } from "@/store/terrainStore";

export default function Home() {
  const resetCamera = useTerrainStore((s) => s.resetCamera);
  const profileMode = useTerrainStore((s) => s.profileMode);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1a1a1e]">
      <Sidebar />
      <div
        className={`flex-1 relative${profileMode !== "idle" ? " cursor-crosshair" : ""}`}
        onDoubleClick={() => resetCamera()}
      >
        <Scene />
      </div>
    </div>
  );
}
