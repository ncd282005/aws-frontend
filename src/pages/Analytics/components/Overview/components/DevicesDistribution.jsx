import React from 'react';
import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const formatNumber = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString();
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  const row = payload?.[0]?.payload;
  if (!row) return null;

  // Prefer raw counts if backend provided them, otherwise fall back to percentage values.
  const engagedVal = row?.engagedCount ?? row?.engaged;
  const exposedVal = row?.exposedCount ?? row?.exposed;
  const notExposedVal = row?.notExposedCount ?? row?.notExposed;

  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[140px]">
      <div className="text-xs font-bold mb-2 text-[#000]">{row.device || label}</div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#004ea1]" />
            <span className="text-[10px] text-gray-600">Engaged</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(engagedVal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#cbd5e1]" />
            <span className="text-[10px] text-gray-600">Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(exposedVal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" />
            <span className="text-[10px] text-gray-600">Not Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(notExposedVal)}</span>
        </div>
      </div>
    </div>
  );
};

const DevicesDistribution = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];

  // Ensure the three segments sum to exactly 100 to avoid tiny gaps due to rounding.
  const chartData = safeData.map((d) => {
    const engaged = Number(d?.engaged || 0);
    const exposed = Number(d?.exposed || 0);
    const notExposed = Number(d?.notExposed || 0);
    const sum = engaged + exposed + notExposed;
    if (!Number.isFinite(sum) || sum <= 0) return d;

    const normEngaged = (engaged / sum) * 100;
    const normExposed = (exposed / sum) * 100;
    const normNotExposed = 100 - normEngaged - normExposed;

    return {
      ...d,
      engaged: Number(normEngaged.toFixed(2)),
      exposed: Number(normExposed.toFixed(2)),
      notExposed: Number(normNotExposed.toFixed(2)),
    };
  });

  const totalVisitors = safeData.reduce((sum, d) => {
    const t =
      Number(d?.total) ||
      (Number(d?.engagedCount || 0) + Number(d?.exposedCount || 0) + Number(d?.notExposedCount || 0));
    return sum + (Number.isFinite(t) ? t : 0);
  }, 0);

  return (
    <div className="h-full w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          data={chartData}
          innerRadius="50%"
          outerRadius="80%"
          barSize={20}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />

          {/* Stacked segments for each device (percent 0..100) */}
          <RadialBar
            dataKey="engaged"
            stackId="a"
            cornerRadius={5}
            fill="#004ea1"
            background
          />
          <RadialBar
            dataKey="exposed"
            stackId="a"
            cornerRadius={5}
            fill="#cbd5e1"
          />
          <RadialBar
            dataKey="notExposed"
            stackId="a"
            cornerRadius={5}
            fill="#ef4444"
          />

          <Tooltip content={<CustomTooltip />} />

          {/* Center Text (reference: TestChart) */}
          <text x="50%" y="48%" textAnchor="middle" fontSize={24} fontWeight={700} fill="#111827">
            {formatNumber(totalVisitors)}
          </text>
          <text x="50%" y="58%" textAnchor="middle" fontSize={12} fill="#6b7280">
            Total visitors
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DevicesDistribution;
