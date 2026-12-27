import { cn } from "@/lib/utils";

interface SparklineProps {
  data: number[];
  className?: string;
  "aria-label": string;
}

const WIDTH = 72;
const HEIGHT = 32;
const PADDING = 3; // keeps the stroke and end dot inside the viewBox

function getPoints(data: number[]): { x: number; y: number }[] {
  const min = Math.min(...data);
  const range = Math.max(...data) - min;
  const stepX = (WIDTH - PADDING * 2) / (data.length - 1);

  return data.map((value, index) => ({
    x: PADDING + index * stepX,
    y: range === 0 ? HEIGHT / 2 : HEIGHT - PADDING - ((value - min) / range) * (HEIGHT - PADDING * 2),
  }));
}

export function Sparkline({ data, className, "aria-label": ariaLabel }: SparklineProps) {
  const isEmpty = data.every((value) => value === 0);
  // A line needs two points, so too-short series also render flat.
  const points = getPoints(data.length > 1 ? data : [0, 0]);
  const lastPoint = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={cn("h-8 w-18 shrink-0 text-primary", className, isEmpty && "text-slate-300")}
      role="img"
      aria-label={ariaLabel}
    >
      <polyline
        points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x} cy={lastPoint.y} r={2} fill="currentColor" />
    </svg>
  );
}
