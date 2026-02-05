import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = {
  strict: '#004ea1',
  inSession: '#c8d9eb',
};

const formatCompact = (val) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0";
  if (n < 1000) return `${Math.round(n)}`;
  if (n < 1000000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1000000).toFixed(1)}M`;
};

const UserJourneyPerformance = ({ data, showLegend, side }) => {
  const [isHovered, setIsHovered] = useState(false);
  const safeData = Array.isArray(data) ? data : [];

  const xDomainMax = useMemo(() => {
    const maxVal = safeData.reduce((max, d) => {
      const total = Number(d?.strict || 0) + Number(d?.inSession || 0);
      return Math.max(max, total);
    }, 0);
    return maxVal > 0 ? Math.ceil(maxVal * 1.15) : 1;
  }, [safeData]);

  const { strictTotal, inSessionTotal } = useMemo(() => {
    return safeData.reduce(
      (acc, d) => ({
        strictTotal: acc.strictTotal + Number(d?.strict || 0),
        inSessionTotal: acc.inSessionTotal + Number(d?.inSession || 0),
      }),
      { strictTotal: 0, inSessionTotal: 0 }
    );
  }, [safeData]);

  return (
    <div className="h-[400px] w-full">
      <div
        className="relative h-full w-full"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={safeData}
            layout="vertical"
            margin={{ top: 20, right: 30, bottom: 50, left: 120 }}
            barCategoryGap={18}
            barGap={2}
          >
            <CartesianGrid
              stroke="#e5e7eb"
              strokeOpacity={0.8}
              vertical
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, xDomainMax]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickFormatter={formatCompact}
            />
            <YAxis
              type="category"
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 14 }}
              width={120}
            />

            <Bar
              dataKey="strict"
              stackId="a"
              fill={COLORS.strict}
              radius={[6, 0, 0, 6]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="inSession"
              stackId="a"
              fill={COLORS.inSession}
              radius={[0, 6, 6, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>

        {/* Floating Legend for mPrompto */}
        {showLegend && isHovered && (
          <div className="absolute bottom-20 right-10 bg-white shadow-xl rounded-lg p-3 border border-gray-100 flex flex-col gap-2 min-w-[120px] z-10">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-[#004ea1]" />
                <span className="text-xs font-medium text-gray-700">Strict</span>
              </div>
              <span className="text-xs font-bold text-gray-900">{formatCompact(strictTotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-[#c8d9eb]" />
                <span className="text-xs font-medium text-gray-700">In-Session</span>
              </div>
              <span className="text-xs font-bold text-gray-900">{formatCompact(inSessionTotal)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserJourneyPerformance;
