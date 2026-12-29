"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatBDT, formatDay } from "@/data/demo";

export type DayPoint = {
  daysAgo: number;
  sales: number;
  orders: number;
  /** Sales on the matching day of the period before. */
  previous: number;
};

const HEIGHT = 280;
const PAD = { top: 32, right: 14, bottom: 30, left: 46 };

function niceStep(max: number) {
  const raw = max / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
}

const formatTick = (n: number) => (n ? `${n / 1000}K` : "0");

/** Adds up neighbouring days, so a long range stays readable. Oldest first. */
function group(days: DayPoint[], size: number) {
  return Array.from({ length: Math.ceil(days.length / size) }, (_, i) => {
    const part = days.slice(i * size, (i + 1) * size);
    const total = (key: "sales" | "orders" | "previous") =>
      part.reduce((sum, d) => sum + d[key], 0);
    return {
      from: part[0].daysAgo,
      to: part[part.length - 1].daysAgo,
      sales: total("sales"),
      orders: total("orders"),
      previous: total("previous"),
    };
  });
}

/**
 * Smooth line through evenly spaced points. Monotone cubic, so the curve never
 * rises above or dips below the real values between two points.
 */
function smoothPath(xs: number[], ys: number[]) {
  const n = xs.length;
  const dx = xs[1] - xs[0];
  const slope = ys.slice(1).map((y, i) => (y - ys[i]) / dx);
  const tangent = ys.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let path = `M${xs[0]},${ys[0]}`;
  for (let i = 1; i < n; i++) {
    path += `C${xs[i - 1] + dx / 3},${ys[i - 1] + (tangent[i - 1] * dx) / 3} ${xs[i] - dx / 3},${ys[i] - (tangent[i] * dx) / 3} ${xs[i]},${ys[i]}`;
  }
  return path;
}

/** Sales against the period before. Hover, or focus and use the arrow keys, to read a point. */
export default function SalesChart({ days }: { days: DayPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const gradientId = useId();
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const size = days.length > 45 ? 3 : 1;
  const points = group(days, size);
  const last = points.length - 1;
  const max = Math.max(1000, ...points.flatMap((p) => [p.sales, p.previous]));
  const step = niceStep(max);
  const top = step * Math.ceil(max / step);
  const plotW = Math.max(1, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / last) * plotW;
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;

  const xs = points.map((_, i) => x(i));
  const line = smoothPath(
    xs,
    points.map((p) => y(p.sales)),
  );
  const previousLine = smoothPath(
    xs,
    points.map((p) => y(p.previous)),
  );
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const labelStep = Math.ceil(points.length / (width < 480 ? 4 : 7));
  const best = points.reduce((b, p, i) => (p.sales > points[b].sales ? i : b), 0);
  const bestX = Math.min(width - PAD.right - 62, Math.max(PAD.left + 62, x(best)));

  // Leave the label out when the comparison line runs through the space above the dot.
  const bestGap = y(points[best].sales) - y(points[best].previous);
  const showBestLabel = bestGap <= 0 || bestGap >= 36;

  // The range can shrink while a point is selected.
  const active = hover === null ? null : Math.min(hover, last);
  const point = active === null ? null : points[active];
  const dates = (from: number, to: number) =>
    from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;

  function onKeyDown(e: React.KeyboardEvent) {
    const move = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!move) return;
    e.preventDefault();
    setHover(Math.min(last, Math.max(0, (active ?? last) + move)));
  }

  return (
    <div>
      <div className="mb-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="h-[3px] w-4 rounded-full bg-crimson" />
          Last {days.length} days
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full bg-stone" />
          Previous {days.length} days
        </span>
        {size > 1 && <span>Each point is a {size}-day total</span>}
      </div>

      <div
        ref={box}
        className="relative touch-pan-y rounded-lg"
        tabIndex={0}
        role="group"
        aria-label="Daily sales chart. Use the left and right arrow keys to read each point."
        onKeyDown={onKeyDown}
        onFocus={() => setHover((h) => h ?? last)}
        onBlur={() => setHover(null)}
        onPointerMove={(e) => {
          const left = e.clientX - e.currentTarget.getBoundingClientRect().left;
          const i = Math.round(((left - PAD.left) / plotW) * last);
          setHover(Math.min(last, Math.max(0, i)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          width="100%"
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--color-crimson)]" stopOpacity="0.22" />
              <stop offset="100%" className="[stop-color:var(--color-crimson)]" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(t)}
                y2={y(t)}
                className="stroke-line"
              />
              <text
                x={PAD.left - 10}
                y={y(t) + 4}
                textAnchor="end"
                className="fill-muted text-[11px] tabular-nums"
              >
                {formatTick(t)}
              </text>
            </g>
          ))}
          {points.map(
            (p, i) =>
              (last - i) % labelStep === 0 && (
                <text
                  key={p.to}
                  x={x(i)}
                  y={HEIGHT - 8}
                  textAnchor={i === last ? "end" : i === 0 ? "start" : "middle"}
                  className="fill-muted text-[11px]"
                >
                  {formatDay(p.to)}
                </text>
              ),
          )}

          {/* A new key replays the entrance when the range changes. */}
          <g key={days.length} fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path
              d={`${line}L${x(last)},${y(0)}L${x(0)},${y(0)}Z`}
              fill={`url(#${gradientId})`}
              className="chart-fade"
            />
            <path d={previousLine} strokeWidth="1.5" className="chart-fade stroke-stone/65" />
            <path d={line} pathLength={1} strokeWidth="2.5" className="chart-draw stroke-crimson" />
          </g>

          {active === null && (
            <g>
              <circle
                cx={x(best)}
                cy={y(points[best].sales)}
                r="5"
                strokeWidth="2"
                className="fill-crimson stroke-white"
              />
              {showBestLabel && (
                <text
                  x={bestX}
                  y={y(points[best].sales) - 12}
                  textAnchor="middle"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  className="fill-ink stroke-white text-xs font-semibold [paint-order:stroke]"
                >
                  Highest: {Math.round(points[best].sales / 1000)}K
                </text>
              )}
            </g>
          )}
          {active !== null && point && (
            <>
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="stroke-stone" />
              <circle
                cx={x(active)}
                cy={y(point.previous)}
                r="4"
                strokeWidth="2"
                className="fill-stone stroke-white"
              />
              <circle
                cx={x(active)}
                cy={y(point.sales)}
                r="6"
                strokeWidth="2"
                className="fill-crimson stroke-white"
              />
            </>
          )}
        </svg>

        {active !== null && point && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 w-48 rounded-lg border border-line bg-white p-3 text-xs shadow-lg"
            style={{
              left: x(active) + 208 > width ? Math.max(0, x(active) - 206) : x(active) + 14,
            }}
          >
            <p className="text-muted">
              {dates(point.from, point.to)}, {point.orders}{" "}
              {point.orders === 1 ? "order" : "orders"}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-base font-semibold">
              <span className="h-[3px] w-3 rounded-full bg-crimson" />
              {formatBDT(point.sales)}
            </p>
            <p className="mt-1 flex items-center gap-2">
              <span className="h-0.5 w-3 rounded-full bg-stone" />
              <span className="font-medium">{formatBDT(point.previous)}</span>
              <span className="text-muted">before</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
