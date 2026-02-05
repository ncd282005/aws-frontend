import React, { useState } from "react";
import CustomSelect from "../../../../components/ui/Select";
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const InsightBadge = () => (
  <div className="flex items-center gap-1 bg-[#EDF5FF] px-2 py-1 rounded-md">
    <span className="text-sm">💡</span>
    <span className="text-xs font-bold text-[#6093C6] tracking-wide mr-1">Insight</span>
  </div>
);

const DARK_BLUE = "#0B4FA2";
const LIGHT_BLUE = "#93C5FD";
const RED_LINE = "#EF4444";

const ATC_OVERALL_DATA = [
  { key: "Immediate", value: 38, share: "1.1k", label: "Immediate ATC" },
  { key: "Same Day", value: 28, share: "0.8k", label: "Same Day ATC" },
  { key: "7 Days", value: 18, share: "0.5k", label: "7 Days ATC" },
  { key: "14 Days", value: 10, share: "0.3k", label: "14 Days ATC" },
  { key: "30 Days", value: 6, share: "0.2k", label: "30 Days ATC" },
];

const ATC_ENGAGED_DATA = [
  { key: "Immediate", value: 95, share: "4k", label: "Immediate ATC" },
  { key: "Same Day", value: 80, share: "3.4k", label: "Same Day ATC" },
  { key: "7 Days", value: 45, share: "1.9k", label: "7 Days ATC" },
  { key: "14 Days", value: 25, share: "1k", label: "14 Days ATC" },
  { key: "30 Days", value: 12, share: "0.5k", label: "30 Days ATC" },
];

const RETENTION_OVERALL_DATA = [
  { key: "Immediate", value: 68, count: "558", label: "Immediate Retention" },
  { key: "Same Day", value: 58, count: "478", label: "Same Day Retention" },
  { key: "7 Days", value: 24, count: "198", label: "7 Days Retention" },
  { key: "14 Days", value: 19, count: "156", label: "14 Days Retention" },
  { key: "30 Days", value: 6, count: "49", label: "30 Days Retention" },
];

const RETENTION_ENGAGED_DATA = [
  { key: "Immediate", value: 96, count: "3.8k", label: "Immediate Retention" },
  { key: "Same Day", value: 78, count: "3.1k", label: "Same Day Retention" },
  { key: "7 Days", value: 58, count: "2.3k", label: "7 Days Retention" },
  { key: "14 Days", value: 37, count: "1.5k", label: "14 Days Retention" },
  { key: "30 Days", value: 21, count: "0.8k", label: "30 Days Retention" },
];

const AtcBarTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const color = d.key === "Immediate" ? DARK_BLUE : LIGHT_BLUE;
  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[180px] z-10">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
        <span className="text-xs font-bold text-[#000]">{d.label}</span>
      </div>
      <div className="text-[10px] text-gray-600">Share of Total ATC ({d.share}) {d.value}%</div>
    </div>
  );
};

const RetentionLineTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[180px] z-10">
      <div className="text-xs font-bold mb-1 text-[#000]">{d.label}</div>
      <div className="text-[10px] text-gray-600">User Returning ({d.count}) {d.value}%</div>
    </div>
  );
};

function AtcBarChart({ data, subtitle }) {
  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="text-sm font-semibold text-gray-800 mb-4">{subtitle}</div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
          <XAxis
            dataKey="key"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            label={{ value: "% Share of Total ATC", position: "bottom", fontSize: 10, fill: "#6b7280" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
            label={{ value: "Impact Window", angle: -90, position: "insideLeft", fontSize: 10, fill: "#6b7280" }}
          />
          <Tooltip content={<AtcBarTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={36}>
            {data.map((entry, index) => (
              <Cell key={entry.key} fill={index === 0 ? DARK_BLUE : LIGHT_BLUE} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function RetentionLineChart({ data, subtitle }) {
  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="text-sm font-semibold text-gray-800 mb-4">{subtitle}</div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
          <XAxis
            dataKey="key"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            label={{ value: "% User Returning (Retention)", position: "bottom", fontSize: 10, fill: "#6b7280" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
            label={{ value: "Impact Window", angle: -90, position: "insideLeft", fontSize: 10, fill: "#6b7280" }}
          />
          <Tooltip content={<RetentionLineTooltip />} cursor={{ stroke: "#e5e7eb" }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={RED_LINE}
            strokeWidth={2}
            dot={{ fill: RED_LINE, r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const Impact = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDevice, setSelectedDevice] = useState("all");
  const [dateRangeLabel] = useState("01/03/2025 - 31/03/2025");

  const categoryOptions = [{ value: "all", label: "All Category" }];
  const deviceOptions = [{ value: "all", label: "Device Type" }];

  return (
    <div className="w-full flex flex-col gap-6 p-4 pt-0">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
        <span className="text-md font-semibold text-gray-700 whitespace-nowrap">Analytics by</span>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedDevice}
              onChange={setSelectedDevice}
              options={deviceOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>
          <div className="flex-1 sm:flex-initial sm:min-w-[220px] flex items-center border border-[#1994BE] rounded-md px-3 py-2 bg-white text-sm text-gray-700">
            <span>{dateRangeLabel}</span>
          </div>
        </div>
      </div>

      {/* Section 1: ATC Impact Over Time */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-lg font-bold text-gray-800 flex-1 text-center">ATC Impact Over Time</h2>
          <InsightBadge />
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-0">
          <div className="flex-1 pr-0 md:pr-6 md:border-r md:border-dashed md:border-gray-200">
            <AtcBarChart data={ATC_OVERALL_DATA} subtitle="Overall ATC" />
          </div>
          <div className="flex-1 pl-0 md:pl-6">
            <AtcBarChart data={ATC_ENGAGED_DATA} subtitle="Engaged ATC" />
          </div>
        </div>
      </div>

      {/* Section 2: User Retention Over Time */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-lg font-bold text-gray-800 flex-1 text-center">User Retention Over Time</h2>
          <InsightBadge />
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-0">
          <div className="flex-1 pr-0 md:pr-6 md:border-r md:border-dashed md:border-gray-200">
            <RetentionLineChart data={RETENTION_OVERALL_DATA} subtitle="Overall Retention" />
          </div>
          <div className="flex-1 pl-0 md:pl-6">
            <RetentionLineChart data={RETENTION_ENGAGED_DATA} subtitle="Engaged Retention" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Impact;
