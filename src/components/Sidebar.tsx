import { useMemo } from "react";
import { RotateCcw, Mountain } from "lucide-react";
import { useTerrainStore } from "@/store/terrainStore";
import { GRID, terrainHeights, maxH, MIN_CELL_HEIGHT } from "@/utils/terrainData";

export default function Sidebar() {
  const depth = useTerrainStore((s) => s.excavationDepth);
  const setDepth = useTerrainStore((s) => s.setExcavationDepth);
  const resetTerrain = useTerrainStore((s) => s.resetTerrain);

  const effectiveCutoff = Math.max(maxH - depth, MIN_CELL_HEIGHT);

  const volume = useMemo(() => {
    if (depth <= 0) return 0;
    let v = 0;
    for (let i = 0; i < GRID * GRID; i++) {
      const h = terrainHeights[i];
      if (h > effectiveCutoff) {
        v += (h - effectiveCutoff) * 1;
      }
    }
    return v;
  }, [depth, effectiveCutoff]);

  const excavatedCount = useMemo(() => {
    if (depth <= 0) return 0;
    let count = 0;
    for (let i = 0; i < GRID * GRID; i++) {
      if (terrainHeights[i] > effectiveCutoff) count++;
    }
    return count;
  }, [depth, effectiveCutoff]);

  return (
    <aside className="w-[280px] min-w-[280px] h-screen bg-[#1c1c20] border-r border-[#333338] flex flex-col overflow-y-auto">
      <div className="px-5 pt-6 pb-4 border-b border-[#333338]">
        <div className="flex items-center gap-2 mb-1">
          <Mountain size={20} className="text-amber-500" />
          <h1 className="text-lg font-bold text-zinc-100 tracking-wide">
            开挖量分析
          </h1>
        </div>
        <p className="text-xs text-zinc-500 mt-1">施工培训 · 三维地形示意</p>
      </div>

      <div className="px-5 pt-5 pb-4 border-b border-[#333338]">
        <label className="block text-xs font-medium text-zinc-400 mb-3 uppercase tracking-wider">
          开挖深度
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={depth}
            onChange={(e) => setDepth(parseFloat(e.target.value))}
            className="flex-1 h-2 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-amber-500
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500
              [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-amber-500/30
              [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <span className="text-sm font-mono text-amber-400 w-14 text-right tabular-nums">
            {depth.toFixed(1)} m
          </span>
        </div>
        <div className="flex justify-between text-[10px] text-zinc-600 mt-1 px-0.5">
          <span>0</span>
          <span>1</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5</span>
        </div>
      </div>

      <div className="px-5 pt-5 pb-4 border-b border-[#333338]">
        <label className="block text-xs font-medium text-zinc-400 mb-3 uppercase tracking-wider">
          挖方体积
        </label>
        <div className="bg-[#25252a] rounded-lg p-4 border border-[#333338]">
          <div className="text-3xl font-mono font-bold text-amber-400 tabular-nums">
            {volume.toFixed(1)}
            <span className="text-base font-normal text-zinc-500 ml-1">m³</span>
          </div>
          <div className="mt-2 text-[11px] text-zinc-500">
            受影响网格: <span className="text-zinc-300 font-mono">{excavatedCount}</span> / {GRID * GRID}
          </div>
        </div>
      </div>

      <div className="px-5 pt-5 pb-4 border-b border-[#333338]">
        <label className="block text-xs font-medium text-zinc-400 mb-3 uppercase tracking-wider">
          计算公式
        </label>
        <div className="bg-[#25252a] rounded-lg p-4 border border-[#333338] font-mono text-[11px] leading-relaxed text-zinc-300 space-y-2">
          <div>
            <span className="text-amber-400">V</span> = Σ max(0, h<sub>i</sub> − H<sub>cut</sub>) × A<sub>cell</sub>
          </div>
          <div className="text-zinc-500 space-y-1">
            <div>H<sub>cut</sub> = max(h<sub>max</sub> − d, H<sub>min</sub>) = max(<span className="text-zinc-300">{maxH.toFixed(1)}</span> − <span className="text-amber-400">{depth.toFixed(1)}</span>, <span className="text-zinc-300">{MIN_CELL_HEIGHT.toFixed(1)}</span>) = <span className="text-zinc-300">{effectiveCutoff.toFixed(1)}</span> m</div>
            <div>A<sub>cell</sub> = 1 m² （每格 1×1 m）</div>
            <div>H<sub>min</sub> = {MIN_CELL_HEIGHT.toFixed(1)} m （最低显示高度）</div>
            <div>d = 开挖深度 (0–5 m)</div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-5 pb-4 border-b border-[#333338]">
        <label className="block text-xs font-medium text-zinc-400 mb-3 uppercase tracking-wider">
          地形信息
        </label>
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-zinc-500">网格尺寸</span>
            <span className="text-zinc-300 font-mono">100 × 100</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">最大高程</span>
            <span className="text-zinc-300 font-mono">{maxH.toFixed(1)} m</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">面积</span>
            <span className="text-zinc-300 font-mono">10,000 m²</span>
          </div>
        </div>
      </div>

      <div className="px-5 pt-5 pb-6 mt-auto">
        <button
          onClick={resetTerrain}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
            bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600
            text-zinc-300 hover:text-zinc-100
            border border-zinc-700 hover:border-zinc-600
            transition-all duration-150 text-sm font-medium"
        >
          <RotateCcw size={16} />
          恢复地貌
        </button>
        <p className="text-[10px] text-zinc-600 mt-3 text-center">
          双击画布重置视角 · 滚轮缩放 · 左键旋转
        </p>
      </div>
    </aside>
  );
}
