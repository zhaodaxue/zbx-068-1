import Scene from "@/components/Scene";
import Sidebar from "@/components/Sidebar";
import { useTerrainStore } from "@/store/terrainStore";

export default function Home() {
  const resetCamera = useTerrainStore((s) => s.resetCamera);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1a1a1e]">
      <Sidebar />
      <div
        className="flex-1 relative"
        onDoubleClick={() => resetCamera()}
      >
        <Scene />
      </div>
    </div>
  );
}
