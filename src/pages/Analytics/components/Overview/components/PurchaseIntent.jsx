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
  cart: '#ef4444',
  purchase: '#cbd5e1',
  impact: '#004ea1',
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
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.cart }} />
            <span className="text-[10px] text-gray-600">Not Exposed ATC</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.cart)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.purchase }} />
            <span className="text-[10px] text-gray-600">Exposed ATC</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.purchase)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.impact }} />
            <span className="text-[10px] text-gray-600">Engaged ATC</span>
          </div>
          <span className="text-[10px] font-bold text-[#000]">{formatNumber(row.impact)}</span>
        </div>
      </div>
    </div>
  );
};

const PurchaseIntent = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];
  const maxVal = safeData.reduce((max, d) => {
    const localMax = Math.max(
      Number(d?.cart || 0),
      Number(d?.purchase || 0),
      Number(d?.impact || 0)
    );
    return Math.max(max, localMax);
  }, 0);
  const yMax = maxVal > 0 ? Math.ceil(maxVal * 1.1) : 1;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={safeData}
          margin={{ top: 10, right: 18, bottom: 10, left: 0 }}
          barCategoryGap={22}
          barGap={6}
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

          <Bar dataKey="cart" fill={COLORS.cart} radius={[4, 4, 0, 0]} />
          <Bar dataKey="purchase" fill={COLORS.purchase} radius={[4, 4, 0, 0]} />
          <Bar dataKey="impact" fill={COLORS.impact} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PurchaseIntent;
