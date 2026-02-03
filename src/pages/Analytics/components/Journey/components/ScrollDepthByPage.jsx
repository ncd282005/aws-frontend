import React, { useState } from "react";

const SCROLL_BANDS = [
  { key: "p0_25", label: "0-25%" },
  { key: "p26_50", label: "26-50%" },
  { key: "p51_75", label: "51-75%" },
  { key: "p76_100", label: "76-100%" },
];

const defaultData = [
  { page: "Homepage", p0_25: 62, p26_50: 26, p51_75: 7, p76_100: 5, totalVisitors: 25604, avgTimeSpent: "3m" },
  { page: "Collection Page", p0_25: 44, p26_50: 29, p51_75: 19, p76_100: 8, totalVisitors: 10832, avgTimeSpent: "2m" },
  { page: "Product Page", p0_25: 41, p26_50: 31, p51_75: 20, p76_100: 8, totalVisitors: 6850, avgTimeSpent: "5m" },
  { page: "Cart Page", p0_25: 90, p26_50: 0, p51_75: 0, p76_100: 0, totalVisitors: 2890, avgTimeSpent: "5m" },
  { page: "Checkout Page", p0_25: 65, p26_50: 23, p51_75: 9, p76_100: 3, totalVisitors: 1156, avgTimeSpent: "4m" },
];

// Heatmap: 0 = lightest blue, 100 = darkest blue
function valueToColor(pct) {
  if (pct === 0) return "#EFF6FF";
  const t = Math.min(100, Math.max(0, pct)) / 100;
  const r = Math.round(239 - t * (239 - 11));
  const g = Math.round(246 - t * (246 - 82));
  const b = Math.round(255 - t * (255 - 162));
  return `rgb(${r},${g},${b})`;
}

function BoxCell({ page, band, value, totalVisitors, avgTimeSpent, onHover, onLeave }) {
  const color = valueToColor(value);
  const textColor = value >= 50 ? "#fff" : "#1f2937";

  return (
    <div
      className="flex items-center justify-center min-h-[44px] rounded border border-gray-100 text-sm font-medium transition-shadow hover:shadow-md"
      style={{ backgroundColor: color, color: textColor }}
      onMouseEnter={() => onHover({ page, band, value, totalVisitors, avgTimeSpent })}
      onMouseLeave={onLeave}
    >
      {value}%
    </div>
  );
}

function Tooltip({ page, bandLabel, value, totalVisitors, avgTimeSpent }) {
  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[180px] z-20 pointer-events-none">
      <div className="text-xs font-bold mb-2 text-[#000]">
        {page} ({bandLabel} Scroll Depth)
      </div>
      <div className="flex flex-col gap-1.5 text-[10px]">
        <div className="flex justify-between gap-4">
          <span className="text-gray-600">% of Total Visitors:</span>
          <span className="font-bold text-[#000]">{value}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-600">User Count:</span>
          <span className="font-bold text-[#000]">
            {totalVisitors >= 1000 ? `${(totalVisitors / 1000).toFixed(0)}k` : totalVisitors}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-600">Avg. Time Spent:</span>
          <span className="font-bold text-[#000]">{avgTimeSpent}</span>
        </div>
      </div>
    </div>
  );
}

export default function ScrollDepthByPage({ data = defaultData }) {
  const [tooltip, setTooltip] = useState(null);

  return (
    <div className="w-full relative">
      {/* Grid: row = page, columns = scroll depth bands */}
      <div className="grid gap-2" style={{ gridTemplateColumns: "140px repeat(4, 1fr)" }}>
        {/* Header row */}
        <div className="min-h-[32px]" />
        {SCROLL_BANDS.map((band) => (
          <div
            key={band.key}
            className="flex items-center justify-center min-h-[32px] text-xs font-semibold text-gray-600"
          >
            {band.label}
          </div>
        ))}

        {/* Data rows */}
        {data.map((row) => (
          <React.Fragment key={row.page}>
            <div className="flex items-center min-h-[44px] text-sm font-medium text-gray-800 pr-2">
              {row.page}
            </div>
            {SCROLL_BANDS.map((band) => (
              <BoxCell
                key={`${row.page}-${band.key}`}
                page={row.page}
                band={band}
                value={row[band.key] ?? 0}
                totalVisitors={row.totalVisitors}
                avgTimeSpent={row.avgTimeSpent}
                onHover={(payload) => setTooltip({ ...payload, bandLabel: band.label })}
                onLeave={() => setTooltip(null)}
              />
            ))}
          </React.Fragment>
        ))}
      </div>

      {/* Floating tooltip - top right of grid so it doesn't overlap header */}
      {tooltip && (
        <div className="absolute top-0 right-0 z-10">
          <Tooltip
            page={tooltip.page}
            bandLabel={tooltip.bandLabel}
            value={tooltip.value}
            totalVisitors={tooltip.totalVisitors}
            avgTimeSpent={tooltip.avgTimeSpent}
          />
        </div>
      )}

      {/* Color legend */}
      <div className="mt-6 px-0 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] text-gray-500">Low</span>
          <div
            className="flex-1 h-2 rounded-full"
            style={{
              background: "linear-gradient(to right, #EFF6FF 0%, #93C5FD 33%, #3B82F6 66%, #0B4FA2 100%)",
            }}
          />
          <span className="text-[10px] text-gray-500">High</span>
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 px-0.5">
          <span>0</span>
          <span>20</span>
          <span>40</span>
          <span>60</span>
          <span>80</span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}
