import React from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BAR_COLORS = {
  "Home Page": "#EF4444",
  "Collection Page": "#93C5FD",
  "Product Page": "#0B4FA2",
  "Cart": "#93C5FD",
};

const defaultData = [
  { page: "Home Page", avgTimeMin: 8.5, totalUsers: 8432, pct: 33 },
  { page: "Collection Page", avgTimeMin: 2.8, totalUsers: 6500, pct: 25 },
  { page: "Product Page", avgTimeMin: 9, totalUsers: 5200, pct: 20 },
  { page: "Cart", avgTimeMin: 4.8, totalUsers: 2890, pct: 11 },
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[160px] z-10">
      <div className="text-xs font-bold mb-2 text-[#000]">{d.page}</div>
      <div className="text-[10px] text-gray-600">
        Total Users <span className="font-bold text-[#000]">{d.totalUsers?.toLocaleString()} ({d.pct}%)</span>
      </div>
    </div>
  );
};

const LEGEND_ITEMS = [
  { label: "> 5 minutes", value: "100k", color: "#EF4444" },
  { label: "< 5 minutes", value: "300k", color: "#93C5FD" },
  { label: "<= 1 minute", value: "2.5L", color: "#0B4FA2" },
];

export default function AverageTimeSpent({ data = defaultData }) {
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 8, right: 24, left: 100, bottom: 48 }}
        >
          <XAxis
            type="number"
            domain={[0, 15]}
            tick={{ fontSize: 11, fill: "#6b7280" }}
            tickFormatter={(v) => `${v}m`}
            axisLine={false}
            tickLine={false}
            label={{ value: "Avg. Time (m) →", position: "bottom", fontSize: 11, fill: "#6b7280" }}
          />
          <YAxis
            type="category"
            dataKey="page"
            width={96}
            tick={{ fontSize: 12, fill: "#374151" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
          <Bar dataKey="avgTimeMin" barSize={28} radius={[0, 4, 4, 0]} name="Avg. Time (m)">
            {data.map((entry) => (
              <Cell key={entry.page} fill={BAR_COLORS[entry.page] ?? "#93C5FD"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 mt-2 pb-2">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-gray-600">
              {item.label} <span className="font-bold text-[#000]">{item.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
