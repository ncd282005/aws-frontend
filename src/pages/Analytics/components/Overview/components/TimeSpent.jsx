import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = {
  notExposed: '#ef4444',
  exposed: '#cbd5e1',
  engaged: '#004ea1',
};

const formatNumber = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  if (v >= 1000) return v.toLocaleString();
  return String(Math.round(v));
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  const row = payload?.[0]?.payload || {};
  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[160px]">
      <div className="text-xs font-bold mb-2 text-[#000]">{label}</div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.notExposed }} />
            <span className="text-[10px] text-gray-600">Not Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.notExposed)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.exposed }} />
            <span className="text-[10px] text-gray-600">Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.exposed)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.engaged }} />
            <span className="text-[10px] text-gray-600">Engaged</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.engaged)}</span>
        </div>
      </div>
    </div>
  );
};

const TimeSpent = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];
  const maxVal = safeData.reduce((max, d) => {
    const localMax = Math.max(
      Number(d?.notExposed || 0),
      Number(d?.exposed || 0),
      Number(d?.engaged || 0)
    );
    return Math.max(max, localMax);
  }, 0);
  const yMax = maxVal > 0 ? Math.ceil(maxVal * 1.1) : 1;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={safeData}
          margin={{ top: 10, right: 18, bottom: 10, left: 0 }}
        >
          <CartesianGrid stroke="#f1f5f9" strokeOpacity={1} vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, yMax]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} />

          <Line
            type="monotone"
            dataKey="notExposed"
            stroke={COLORS.notExposed}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="exposed"
            stroke={COLORS.exposed}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="engaged"
            stroke={COLORS.engaged}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimeSpent;
