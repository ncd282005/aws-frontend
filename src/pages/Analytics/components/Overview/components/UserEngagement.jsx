import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = {
  segment1: '#ef4444', // Not Exposed
  segment2: '#004ea1', // Engaged
  segment3: '#cbd5e1', // Exposed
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
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.segment1 }} />
            <span className="text-[10px] text-gray-600">Not Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.segment1)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.segment3 }} />
            <span className="text-[10px] text-gray-600">Exposed</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.segment3)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.segment2 }} />
            <span className="text-[10px] text-gray-600">Engaged</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.segment2)}</span>
        </div>
      </div>
    </div>
  );
};

const UserEngagement = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];
  const maxTotal = safeData.reduce((max, d) => {
    const total =
      Number(d?.segment1 || 0) + Number(d?.segment2 || 0) + Number(d?.segment3 || 0);
    return Math.max(max, total);
  }, 0);
  const yMax = maxTotal > 0 ? Math.ceil(maxTotal * 1.1) : 1;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={safeData}
          margin={{ top: 10, right: 18, bottom: 10, left: 0 }}
          barCategoryGap={20}
          barGap={4}
        >
          <CartesianGrid stroke="#f1f5f9" strokeOpacity={1} vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 13 }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, yMax]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} />

          <Bar dataKey="segment1" stackId="a" fill={COLORS.segment1} radius={[0, 0, 0, 0]} />
          <Bar dataKey="segment2" stackId="a" fill={COLORS.segment2} radius={[0, 0, 0, 0]} />
          <Bar dataKey="segment3" stackId="a" fill={COLORS.segment3} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UserEngagement;
