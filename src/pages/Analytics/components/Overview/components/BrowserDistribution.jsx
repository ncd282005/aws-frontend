import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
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

  // Payload values are percentages (0..100). Prefer raw counts if backend provided them.
  const engaged = payload.find((p) => p.dataKey === "engaged")?.payload;
  const row = engaged || payload[0]?.payload;

  const exposedVal = row?.exposedCount ?? row?.exposed;
  const engagedVal = row?.engagedCount ?? row?.engaged;
  const notExposedVal = row?.notExposedCount ?? row?.notExposed;

  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[140px]">
      <div className="text-xs font-bold mb-2 text-[#000]">{label}</div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#cbd5e1]" />
            <span className="text-[10px] text-gray-600">Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(exposedVal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#004ea1]" />
            <span className="text-[10px] text-gray-600">Engaged</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(engagedVal)}</span>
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

const BrowserDistribution = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={safeData} outerRadius="70%">
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="browser" tick={{ fill: "#64748b", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />

          {/* Exposed (light grey) */}
          <Radar
            name="Exposed"
            dataKey="exposed"
            stroke="#cbd5e1"
            fill="#cbd5e1"
            fillOpacity={0.35}
          />
          {/* Engaged (dark blue) */}
          <Radar
            name="Engaged"
            dataKey="engaged"
            stroke="#5e8ec2"
            fill="#5e8ec2"
            fillOpacity={1}
          />
          {/* Not Exposed (red) */}
          <Radar
            name="Not Exposed"
            dataKey="notExposed"
            stroke="#d2525d"
            fill="#d2525d"
            fillOpacity={1}
          />

          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BrowserDistribution;
