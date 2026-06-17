import { useMemo } from "react";
import { computeProfile } from "@/utils/profile";

interface ProfileChartProps {
  start: [number, number];
  end: [number, number];
  depth: number;
}

const W = 248;
const H = 170;
const PAD = { t: 12, r: 12, b: 28, l: 38 };

export default function ProfileChart({ start, end, depth }: ProfileChartProps) {
  const profileData = useMemo(
    () => computeProfile(start, end, depth),
    [start, end, depth],
  );

  const cw = W - PAD.l - PAD.r;
  const ch = H - PAD.t - PAD.b;

  const maxDist = useMemo(
    () => Math.max(profileData[profileData.length - 1].distance, 1),
    [profileData],
  );
  const maxElev = useMemo(
    () =>
      Math.max(
        ...profileData.map((p) => p.originalHeight),
        1,
      ),
    [profileData],
  );

  const sx = (d: number) => PAD.l + (d / maxDist) * cw;
  const sy = (h: number) => PAD.t + ch - (h / maxElev) * ch;

  const origPath = profileData
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.distance).toFixed(1)},${sy(p.originalHeight).toFixed(1)}`)
    .join(" ");

  const excPath = profileData
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.distance).toFixed(1)},${sy(p.excavatedHeight).toFixed(1)}`)
    .join(" ");

  const yTicks = 5;
  const xTicks = 4;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      style={{ display: "block" }}
    >
      <line
        x1={PAD.l}
        y1={PAD.t}
        x2={PAD.l}
        y2={PAD.t + ch}
        stroke="#444"
        strokeWidth={0.8}
      />
      <line
        x1={PAD.l}
        y1={PAD.t + ch}
        x2={PAD.l + cw}
        y2={PAD.t + ch}
        stroke="#444"
        strokeWidth={0.8}
      />
      {Array.from({ length: yTicks + 1 }).map((_, i) => {
        const val = (maxElev / yTicks) * i;
        const y = sy(val);
        return (
          <g key={`y${i}`}>
            <line x1={PAD.l - 3} y1={y} x2={PAD.l} y2={y} stroke="#555" strokeWidth={0.6} />
            <text
              x={PAD.l - 5}
              y={y + 3}
              textAnchor="end"
              fill="#777"
              fontSize={7.5}
              fontFamily="monospace"
            >
              {val.toFixed(1)}
            </text>
            {i > 0 && i < yTicks && (
              <line
                x1={PAD.l + 1}
                y1={y}
                x2={PAD.l + cw}
                y2={y}
                stroke="#2a2a2e"
                strokeWidth={0.4}
                strokeDasharray="3,3"
              />
            )}
          </g>
        );
      })}
      {Array.from({ length: xTicks + 1 }).map((_, i) => {
        const val = (maxDist / xTicks) * i;
        const x = sx(val);
        return (
          <g key={`x${i}`}>
            <line x1={x} y1={PAD.t + ch} x2={x} y2={PAD.t + ch + 3} stroke="#555" strokeWidth={0.6} />
            <text
              x={x}
              y={PAD.t + ch + 12}
              textAnchor="middle"
              fill="#777"
              fontSize={7.5}
              fontFamily="monospace"
            >
              {val.toFixed(0)}
            </text>
          </g>
        );
      })}
      <text
        x={PAD.l + cw / 2}
        y={H - 2}
        textAnchor="middle"
        fill="#888"
        fontSize={8}
        fontFamily="sans-serif"
      >
        距离 (m)
      </text>
      <text
        x={8}
        y={PAD.t + ch / 2}
        textAnchor="middle"
        fill="#888"
        fontSize={8}
        fontFamily="sans-serif"
        transform={`rotate(-90,8,${PAD.t + ch / 2})`}
      >
        高程 (m)
      </text>
      <path d={origPath} fill="none" stroke="#3b82f6" strokeWidth={1.5} />
      <path d={excPath} fill="none" stroke="#f97316" strokeWidth={1.5} />
      <circle cx={sx(profileData[0].distance)} cy={sy(profileData[0].originalHeight)} r={3} fill="#22c55e" />
      <circle cx={sx(profileData[0].distance)} cy={sy(profileData[0].excavatedHeight)} r={2.5} fill="#22c55e" />
      <circle
        cx={sx(profileData[profileData.length - 1].distance)}
        cy={sy(profileData[profileData.length - 1].originalHeight)}
        r={3}
        fill="#ef4444"
      />
      <circle
        cx={sx(profileData[profileData.length - 1].distance)}
        cy={sy(profileData[profileData.length - 1].excavatedHeight)}
        r={2.5}
        fill="#ef4444"
      />
      <g transform={`translate(${PAD.l + 6},${PAD.t + 4})`}>
        <line x1={0} y1={0} x2={14} y2={0} stroke="#3b82f6" strokeWidth={1.5} />
        <text x={17} y={3} fill="#999" fontSize={7} fontFamily="sans-serif">原地形</text>
        <line x1={0} y1={10} x2={14} y2={10} stroke="#f97316" strokeWidth={1.5} />
        <text x={17} y={13} fill="#999" fontSize={7} fontFamily="sans-serif">开挖后</text>
      </g>
    </svg>
  );
}
