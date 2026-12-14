import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { AnalyticsSeriesPoint } from '../utils/filters';
import { formatCompactCount, formatCurrencyUsd } from '../utils/filters';
import { Button3D } from './Button3D';

interface AnalyticsMixChartProps {
  data: AnalyticsSeriesPoint[];
  title?: string;
  subtitle?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

export function AnalyticsMixChart({
  data,
  title = '3-Day Traffic & Payout Performance',
  subtitle = 'Logged Views, Clicks, and Payout ($) across selected timeframe.',
  emptyActionLabel,
  onEmptyAction,
}: AnalyticsMixChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeIndex =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < data.length
      ? hoveredIdx
      : data.length > 0
      ? data.length - 1
      : null;

  const chart = useMemo(() => {
    const width = 760;
    const height = 276;
    const padLeft = 52;
    const padRight = 58;
    const padTop = 24;
    const padBottom = 38;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const maxTrafficRaw = Math.max(
      100,
      ...data.map((d) => Math.max(d.views, d.clicks))
    );
    const maxTraffic = Math.ceil((maxTrafficRaw * 1.15) / 100) * 100;

    const maxPayoutRaw = Math.max(10, ...data.map((d) => d.payout));
    const maxPayout = Math.ceil((maxPayoutRaw * 1.2) / 5) * 5;

    const count = Math.max(1, data.length);
    const slotW = plotW / count;
    const barW = Math.min(34, Math.max(12, slotW * 0.44));

    const points = data.map((d, i) => {
      const cx = padLeft + slotW * (i + 0.5);
      const viewsRatio = Math.min(1, Math.max(0, d.views / maxTraffic));
      const clicksRatio = Math.min(1, Math.max(0, d.clicks / maxTraffic));
      const payoutRatio = Math.min(1, Math.max(0, d.payout / maxPayout));

      const barH = viewsRatio * plotH;
      const barY = padTop + plotH - barH;
      const clicksY = padTop + plotH - clicksRatio * plotH;
      const payoutY = padTop + plotH - payoutRatio * plotH;

      return {
        ...d,
        cx,
        barX: cx - barW / 2,
        barY,
        barH,
        barW,
        clicksY,
        payoutY,
      };
    });

    const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: padTop + plotH - t * plotH,
      trafficVal: Math.round(t * maxTraffic),
      payoutVal: Number((t * maxPayout).toFixed(0)),
    }));

    const clicksPolyline = points.map((p) => `${p.cx},${p.clicksY}`).join(' ');
    const payoutPolyline = points.map((p) => `${p.cx},${p.payoutY}`).join(' ');

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      slotW,
      points,
      gridTicks,
      clicksPolyline,
      payoutPolyline,
    };
  }, [data]);

  const activePoint = activeIndex !== null ? data[activeIndex] : null;

  return (
    <section
      aria-label={title}
      className="rounded-2xl bg-[#141A29] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-white">{title}</h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">{subtitle}</p>
        </div>

        {/* Legend: Strictly Views (amber bars), Clicks (cyan line), Payout ($) (emerald line) */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0F19] px-2.5 py-1 text-[#FCD34D]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" aria-hidden="true" />
            <span>Views</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0F19] px-2.5 py-1 text-[#7DD3FC]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
            <span>Clicks</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0F19] px-2.5 py-1 text-[#6EE7B7]">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.9)]"
              aria-hidden="true"
            />
            <span>Payout ($)</span>
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl bg-[#0B0F19] px-4 py-12 text-center">
          <BarChart3 className="h-8 w-8 text-[#475569]" aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-white">No logged 3-day stats in this range</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Switch timeframe to All Time or log a new 3-day performance entry.
          </p>
          {emptyActionLabel && onEmptyAction && (
            <div className="mt-4">
              <Button3D variant="primary" size="sm" onClick={onEmptyAction}>
                {emptyActionLabel}
              </Button3D>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Live Interactive Readout Pill Row */}
          {activePoint && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0B0F19] px-3.5 py-2 text-xs tabular-nums">
              <span className="font-bold text-white">
                {activePoint.label}{' '}
                <span className="font-mono text-[11px] font-normal text-[#64748B]">
                  ({activePoint.date})
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-4 font-semibold">
                <span className="text-[#FBBF24]">
                  Views: <strong className="text-white">{activePoint.views.toLocaleString()}</strong>
                </span>
                <span className="text-[#38BDF8]">
                  Clicks: <strong className="text-white">{activePoint.clicks.toLocaleString()}</strong>
                </span>
                <span className="text-[#34D399]">
                  Payout: <strong className="text-white">{formatCurrencyUsd(activePoint.payout)}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Responsive Dark-Mode SVG Mixed Bar + Line Chart */}
          <div className="mt-3 w-full overflow-x-auto scrollbar-thin">
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              role="img"
              aria-label="Mixed bar and line chart showing Views, Clicks, and Payout in USD"
              className="h-auto min-w-[560px] w-full select-none"
            >
              <defs>
                <linearGradient id="hxViewsBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.35" />
                </linearGradient>
                <filter id="hxEmeraldGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Horizontal Gridlines + Left (Views/Clicks) & Right (Payout $) Axes */}
              {chart.gridTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={chart.padLeft}
                    x2={chart.width - chart.padRight}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#1E293B"
                    strokeDasharray={idx === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={chart.padLeft - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {formatCompactCount(tick.trafficVal)}
                  </text>
                  <text
                    x={chart.width - chart.padRight + 8}
                    y={tick.y + 4}
                    textAnchor="start"
                    fill="#34D399"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ${tick.payoutVal}
                  </text>
                </g>
              ))}

              {/* Active Column Highlight */}
              {activeIndex !== null && chart.points[activeIndex] && (
                <rect
                  x={chart.points[activeIndex].cx - chart.slotW * 0.44}
                  y={chart.padTop}
                  width={chart.slotW * 0.88}
                  height={chart.plotH}
                  rx="8"
                  fill="#1B2338"
                  opacity="0.45"
                />
              )}

              {/* Amber Bars: Views */}
              {chart.points.map((pt, idx) => (
                <rect
                  key={`bar-${pt.date}`}
                  x={pt.barX}
                  y={pt.barY}
                  width={pt.barW}
                  height={Math.max(2, pt.barH)}
                  rx="5"
                  fill="url(#hxViewsBarGrad)"
                  opacity={activeIndex === idx ? 1 : 0.82}
                />
              ))}

              {/* Cyan Line: Clicks */}
              {chart.points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chart.clicksPolyline}
                />
              )}
              {chart.points.map((pt, idx) => (
                <circle
                  key={`click-dot-${pt.date}`}
                  cx={pt.cx}
                  cy={pt.clicksY}
                  r={activeIndex === idx ? 5 : 3.5}
                  fill="#090C14"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                />
              ))}

              {/* Glowing Emerald Line: Payout ($) */}
              {chart.points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#hxEmeraldGlow)"
                  points={chart.payoutPolyline}
                />
              )}
              {chart.points.map((pt, idx) => (
                <circle
                  key={`payout-dot-${pt.date}`}
                  cx={pt.cx}
                  cy={pt.payoutY}
                  r={activeIndex === idx ? 5.5 : 3.8}
                  fill="#10B981"
                  stroke="#ECFDF5"
                  strokeWidth="1.5"
                  filter="url(#hxEmeraldGlow)"
                />
              ))}

              {/* X-Axis Labels + Invisible Hover/Tap Targets */}
              {chart.points.map((pt, idx) => (
                <g key={`x-${pt.date}`}>
                  <text
                    x={pt.cx}
                    y={chart.height - 12}
                    textAnchor="middle"
                    fill={activeIndex === idx ? '#F8FAFC' : '#94A3B8'}
                    fontSize="11"
                    fontWeight={activeIndex === idx ? '700' : '500'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {pt.label}
                  </text>
                  <rect
                    x={chart.padLeft + idx * chart.slotW}
                    y={chart.padTop}
                    width={chart.slotW}
                    height={chart.plotH + 24}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  />
                </g>
              ))}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}
