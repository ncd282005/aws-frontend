import React, { useMemo, useState } from "react";
import ReactWordcloud from "react-wordcloud";
import CustomSelect from '../../../../components/ui/Select';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

// react-wordcloud tooltip styles (safe even if tooltip disabled)
import "tippy.js/dist/tippy.css";
import "tippy.js/animations/scale.css";

const InsightPill = () => (
  <div className="flex items-center gap-1 bg-[#EDF5FF] px-2 py-1 rounded-md">
    <span className="text-sm">💡</span>
    <span className="text-xs font-bold text-[#6093C6] tracking-wide mr-1">Insight</span>
  </div>
);

const WrapYAxisTick = (props) => {
  const { x, y, payload } = props || {};
  const value = String(payload?.value ?? "");
  const maxChars = 16;

  let line1 = value;
  let line2 = "";
  if (value.length > maxChars) {
    const idx = value.lastIndexOf(" ", maxChars);
    if (idx > 0) {
      line1 = value.slice(0, idx);
      line2 = value.slice(idx + 1);
    }
  }

  return (
    <text x={x} y={y} fill="#64748b" fontSize={11} textAnchor="end">
      <tspan x={x} dy="0.35em">
        {line1}
      </tspan>
      {line2 ? (
        <tspan x={x} dy="1.2em">
          {line2}
        </tspan>
      ) : null}
    </text>
  );
};

const WORD_COLORS = [
  "#36CFCF", // teal
  "#6B46C1", // purple
  "#F6AD55", // orange
  "#48BB78", // green
  "#F56565", // red
  "#ED8936", // dark orange
  "#9F7AEA", // light purple
  "#38B2AC", // dark teal
  "#3B82F6", // blue
];

const formatCompact = (val) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0";
  if (n < 1000) return `${Math.round(n)}`;
  if (n < 1000000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1000000).toFixed(1)}M`;
};

const IntentBarTooltip = ({ active, payload, label, seriesLabel, isNegative }) => {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0];
  const raw = Number(p?.value || 0);
  const displayValue = isNegative
    ? raw === 0
      ? "0"
      : `-${formatCompact(raw)}`
    : formatCompact(raw);

  return (
    <div className="bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[170px]">
      <div className="text-xs font-bold mb-2 text-[#000]">{label}</div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-sm"
            style={{ background: p?.color || "#c8d9eb" }}
          />
          <span className="text-[10px] text-gray-600">{seriesLabel}</span>
        </div>
        <span className="text-[10px] font-bold text-[#000]">{displayValue}</span>
      </div>
    </div>
  );
};

const EFFECTIVENESS_COLORS = {
  backpack: "#2563eb",
  sunglasses: "#f43f5e",
  travelPillows: "#cbd5e1",
};

const EffectivenessLegend = () => (
  <div className="flex items-center gap-6 text-sm text-gray-600">
    <div className="flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full" style={{ background: EFFECTIVENESS_COLORS.backpack }} />
      <span>Backpack</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full" style={{ background: EFFECTIVENESS_COLORS.sunglasses }} />
      <span>Sunglasses</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full" style={{ background: EFFECTIVENESS_COLORS.travelPillows }} />
      <span>Travel Pillows</span>
    </div>
  </div>
);

const EffectivenessTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0];
  const row = p?.payload || {};

  const lines = [
    { label: "Face Shape", value: row.faceShape },
    { label: "Frame Style", value: row.frameStyle },
    { label: "Lens Feature", value: row.lensFeature },
    { label: "Add to Cart (%)", value: row.addToCartPct },
    { label: "Exposure (%)", value: row.exposurePct },
    { label: "Sessions Shown Intent", value: row.sessionsShownIntent },
    { label: "Sessions with ATC", value: row.sessionsWithAtc },
    { label: "ATC Events", value: row.atcEvents },
  ];

  return (
    <div className="bg-white shadow-lg rounded-lg p-4 border border-gray-100 min-w-[260px]">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p?.color }} />
        <span className="text-xs font-bold text-gray-900">{row.category}</span>
      </div>
      <div className="space-y-1">
        {lines.map((l) => (
          <div key={l.label} className="flex items-center justify-between gap-6">
            <span className="text-[11px] text-gray-600">{l.label}</span>
            <span className="text-[11px] font-semibold text-gray-900">{String(l.value ?? "-")}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Intent() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('7d');

  const categoryOptions = [
    { value: 'all', label: 'All Category' }
  ];

  const productOptions = [
    { value: 'all', label: 'All Devices' },
    { value: 'desktop', label: 'Desktop' },
    { value: 'mobile', label: 'Mobile' }
  ];

  const dateRangeOptions = [
    { value: '24h', label: 'Last 24h' },
    { value: '7d', label: 'Last 7d' },
    { value: '14d', label: 'Last 14d' },
    { value: '30d', label: 'Last 30d' }
  ];

  const wordCloudWords = useMemo(
    () => [
      { text: "Yes", value: 90 },
      { text: "No", value: 25 },
      { text: "Any", value: 65 },
      { text: "30L", value: 80 },
      { text: "Oval", value: 75 },
      { text: "Large", value: 85 },
      { text: "Medium", value: 60 },
      { text: "Square", value: 50 },
      { text: "gender", value: 70 },
      { text: "unisex", value: 55 },
      { text: "Aviator", value: 45 },
      { text: "Designed", value: 42 },
      { text: "Laptop", value: 40 },
      { text: "Sleeve", value: 38 },
      { text: "Microbeads", value: 22 },
      { text: "Foam", value: 26 },
      { text: "Flat", value: 28 },
      { text: "Firm", value: 20 },
      { text: "youth", value: 18 },
      { text: "women", value: 24 },
      { text: "Cat", value: 16 },
      { text: "Memory", value: 14 },
      { text: "Mesh", value: 12 },
      { text: "eye", value: 10 },
      { text: "Round", value: 19 },
      { text: "pocket", value: 21 },
    ],
    []
  );

  const wordCloudOptions = useMemo(
    () => ({
      colors: WORD_COLORS,
      rotations: 2,
      rotationAngles: [0, 90],
      fontSizes: [12, 64],
      padding: 1,
      enableTooltip: true,
      deterministic: true,
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }),
    []
  );

  const topIntentDrivers = useMemo(
    () => [
      { name: "Laptop Sleeve", value: 150000 },
      { name: "Padded Shoulder Straps", value: 125000 },
      { name: "Secret Pocket", value: 105000 },
      { name: "Water Resistance", value: 80000 },
      { name: "Warranty", value: 75000 },
    ],
    []
  );

  const xMax = useMemo(() => {
    const max = topIntentDrivers.reduce((m, d) => Math.max(m, Number(d.value || 0)), 0);
    return max > 0 ? Math.ceil(max / 10000) * 10000 + 10000 : 100000;
  }, [topIntentDrivers]);

  const workedData = useMemo(
    () => [
      { name: "Any Gender (Unisex)", value: 150000 },
      { name: "Medium (20-30 L)", value: 130000 },
      { name: "Large (> 30L)", value: 106000 },
      { name: "Laptop Sleeve", value: 80000 },
      { name: "Mesh Side Pocket", value: 60000 },
    ],
    []
  );

  const didntWorkData = useMemo(
    () => [
      { name: "Small (<20L)", value: 150000 },
      { name: "Overpriced", value: 104000 },
      { name: "No Waterbottle Pocket", value: 25000 },
    ],
    []
  );

  const impactTicks = useMemo(
    () => [0, 20000, 40000, 60000, 80000, 100000, 120000, 140000, 160000],
    []
  );

  const effectivenessData = useMemo(
    () => ({
      backpack: [
        { x: 2, y: 2, z: 140, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 2.0, exposurePct: 2.0, sessionsShownIntent: 6, sessionsWithAtc: 1, atcEvents: 2 },
        { x: 6, y: 4, z: 220, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 6.0, exposurePct: 4.0, sessionsShownIntent: 10, sessionsWithAtc: 2, atcEvents: 3 },
        { x: 12, y: 12, z: 520, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 12.0, exposurePct: 12.0, sessionsShownIntent: 18, sessionsWithAtc: 4, atcEvents: 5 },
        { x: 18, y: 6, z: 360, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 18.0, exposurePct: 6.0, sessionsShownIntent: 14, sessionsWithAtc: 3, atcEvents: 4 },
        { x: 22, y: 8, z: 420, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 22.0, exposurePct: 8.0, sessionsShownIntent: 16, sessionsWithAtc: 3, atcEvents: 4 },
        { x: 30, y: 6, z: 480, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 30.0, exposurePct: 6.0, sessionsShownIntent: 17, sessionsWithAtc: 4, atcEvents: 6 },
        { x: 50, y: 6, z: 380, category: "Backpack", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 50.0, exposurePct: 6.0, sessionsShownIntent: 12, sessionsWithAtc: 3, atcEvents: 4 },
      ],
      sunglasses: [
        { x: 20, y: 7, z: 320, category: "Sunglasses", faceShape: "Oval (83)", frameStyle: "Round (17)", lensFeature: "Polarized (119)", addToCartPct: 20.0, exposurePct: 7.0, sessionsShownIntent: 12, sessionsWithAtc: 5, atcEvents: 6 },
        { x: 28, y: 5, z: 260, category: "Sunglasses", faceShape: "Oval", frameStyle: "Aviator", lensFeature: "Polarized", addToCartPct: 28.0, exposurePct: 5.0, sessionsShownIntent: 10, sessionsWithAtc: 3, atcEvents: 4 },
        { x: 33, y: 25, z: 900, category: "Sunglasses", faceShape: "Oval", frameStyle: "Round", lensFeature: "UV", addToCartPct: 33.0, exposurePct: 25.0, sessionsShownIntent: 24, sessionsWithAtc: 10, atcEvents: 14 },
        { x: 40, y: 28, z: 1100, category: "Sunglasses", faceShape: "Oval", frameStyle: "Round", lensFeature: "Polarized", addToCartPct: 40.0, exposurePct: 28.0, sessionsShownIntent: 28, sessionsWithAtc: 12, atcEvents: 18 },
        { x: 42, y: 9, z: 380, category: "Sunglasses", faceShape: "Round", frameStyle: "Wayfarer", lensFeature: "Polarized", addToCartPct: 42.0, exposurePct: 9.0, sessionsShownIntent: 14, sessionsWithAtc: 6, atcEvents: 8 },
        { x: 65, y: 2.5, z: 240, category: "Sunglasses", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 65.0, exposurePct: 2.5, sessionsShownIntent: 8, sessionsWithAtc: 2, atcEvents: 2 },
        { x: 100, y: 2, z: 200, category: "Sunglasses", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 100.0, exposurePct: 2.0, sessionsShownIntent: 6, sessionsWithAtc: 2, atcEvents: 2 },
      ],
      travelPillows: [
        { x: 0, y: 9, z: 240, category: "Travel Pillows", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 0.0, exposurePct: 9.0, sessionsShownIntent: 8, sessionsWithAtc: 0, atcEvents: 0 },
        { x: 0, y: 17, z: 320, category: "Travel Pillows", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 0.0, exposurePct: 17.0, sessionsShownIntent: 12, sessionsWithAtc: 0, atcEvents: 0 },
        { x: 100, y: 9, z: 260, category: "Travel Pillows", faceShape: "Any", frameStyle: "Any", lensFeature: "Any", addToCartPct: 100.0, exposurePct: 9.0, sessionsShownIntent: 9, sessionsWithAtc: 7, atcEvents: 9 },
      ],
    }),
    []
  );

  return (
    <div className="px-4 pb-4 space-y-6">
      {/* Filters Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
        <span className="text-md font-semibold text-gray-700 whitespace-nowrap">Analytics by</span>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          {/* Category Filter */}
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>

          {/* Product Filter */}
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedProduct}
              onChange={setSelectedProduct}
              options={productOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>

          {/* Date Range Filter */}
          <div className="flex-1 sm:flex-initial sm:min-w-[240px]">
            <CustomSelect
              value={selectedDateRange}
              onChange={setSelectedDateRange}
              options={dateRangeOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tag Cloud */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-800">
              Sum of Frequency by Answer
            </h2>
            <InsightPill />
          </div>

          <div className="h-[260px] w-full">
            <ReactWordcloud words={wordCloudWords} options={wordCloudOptions} />
          </div>
        </div>

        {/* Horizontal bar chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-800">Top Intent Drivers</h2>
            <InsightPill />
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topIntentDrivers}
                layout="vertical"
                margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
                barCategoryGap={12}
              >
                <CartesianGrid
                  stroke="#f1f5f9"
                  strokeOpacity={1}
                  vertical
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, xMax]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={WrapYAxisTick}
                  width={130}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.02)" }}
                  content={
                    <IntentBarTooltip seriesLabel="Add-to-Cart" isNegative={false} />
                  }
                />
                <Bar dataKey="value" fill="#c8d9eb" radius={[6, 6, 6, 6]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Below charts (match screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* What Worked */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">What Worked</h2>
            <InsightPill />
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={workedData}
                layout="vertical"
                margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
                barCategoryGap={14}
              >
                <CartesianGrid
                  stroke="#f1f5f9"
                  strokeOpacity={1}
                  vertical
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 160000]}
                  ticks={impactTicks}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={WrapYAxisTick}
                  width={150}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.02)" }}
                  content={<IntentBarTooltip seriesLabel="Bought" isNegative={false} />}
                />
                <Bar
                  dataKey="value"
                  fill="#004ea1"
                  radius={[6, 6, 6, 6]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 text-center text-xs text-gray-500">Add-to-Cart</div>
        </div>

        {/* What Didn't Work */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">What Didn’t Work</h2>
            <InsightPill />
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={didntWorkData}
                layout="vertical"
                margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
                barCategoryGap={14}
              >
                <CartesianGrid
                  stroke="#f1f5f9"
                  strokeOpacity={1}
                  vertical
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 160000]}
                  ticks={impactTicks}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={(v) => (Number(v) === 0 ? "0" : `-${formatCompact(v)}`)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={WrapYAxisTick}
                  width={150}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.02)" }}
                  content={<IntentBarTooltip seriesLabel="Didn’t Buy" isNegative />}
                />
                <Bar
                  dataKey="value"
                  fill="#ef4444"
                  radius={[6, 6, 6, 6]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 text-center text-xs text-gray-500">Add-to-Cart</div>
        </div>
      </div>

      {/* Intent Effectiveness (match screenshot) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            Intent Effectiveness - What was shown vs What worked
          </h2>
          <div className="flex items-center gap-6 justify-between md:justify-end">
            <EffectivenessLegend />
            <InsightPill />
          </div>
        </div>

        <div className="h-[460px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 50, left: 70 }}>
              <CartesianGrid stroke="#e6eff8" strokeOpacity={1} />
              <XAxis
                type="number"
                dataKey="x"
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(v) => `${v}%`}
                label={{
                  value: "Add to Cart(%) - How often this intent worked",
                  position: "insideBottom",
                  offset: -24,
                  fill: "#6b7280",
                  fontSize: 12,
                }}
              />
              <YAxis
                type="number"
                dataKey="y"
                domain={[0, 30]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(v) => `${v}%`}
                width={70}
                label={{
                  value: "Exposure(%) - How often this intent was shown",
                  angle: -90,
                  position: "insideCenter",
                  fill: "#6b7280",
                  fontSize: 12,
                }}
              />
              <ZAxis type="number" dataKey="z" range={[80, 1400]} />

              <Tooltip
                cursor={{ stroke: "#e6eff8" }}
                content={<EffectivenessTooltip />}
              />

              <Scatter
                name="Backpack"
                data={effectivenessData.backpack}
                fill={EFFECTIVENESS_COLORS.backpack}
                fillOpacity={0.55}
                stroke={EFFECTIVENESS_COLORS.backpack}
                strokeOpacity={0.9}
              />
              <Scatter
                name="Sunglasses"
                data={effectivenessData.sunglasses}
                fill={EFFECTIVENESS_COLORS.sunglasses}
                fillOpacity={0.45}
                stroke={EFFECTIVENESS_COLORS.sunglasses}
                strokeOpacity={0.9}
              />
              <Scatter
                name="Travel Pillows"
                data={effectivenessData.travelPillows}
                fill={EFFECTIVENESS_COLORS.travelPillows}
                fillOpacity={0.6}
                stroke={EFFECTIVENESS_COLORS.travelPillows}
                strokeOpacity={0.9}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

