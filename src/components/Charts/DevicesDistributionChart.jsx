import React, { useState } from 'react';
import { Group } from '@visx/group';
import { Arc } from '@visx/shape';
import { ParentSize } from '@visx/responsive';

const formatNumber = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString();
};

const ChartContent = ({ width, height, data, isHovered, onMouseEnter, onMouseLeave }) => {
  const centerY = height / 2;
  const centerX = width / 2;
  const radius = Math.min(width, height) / 2 - 20;
  
  // Outer to inner: Mobile, Tablet, Desktop
  const safeData = Array.isArray(data) ? data : [];
  const reversedData = [...safeData].reverse(); 
  const totalVisitors = safeData.reduce((sum, d) => {
    const t =
      Number(d?.total) ||
      (Number(d?.engagedCount || 0) + Number(d?.exposedCount || 0) + Number(d?.notExposedCount || 0));
    return sum + (Number.isFinite(t) ? t : 0);
  }, 0);
  const tooltipData = safeData.length > 0 ? safeData[safeData.length - 1] : null;

  return (
    <div 
      className="relative w-full h-full"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <svg width={width} height={height}>
        <Group top={centerY} left={centerX}>
          {reversedData.map((d, i) => {
            const ringWidth = 20;
            const innerRadius = (radius - 10) - (i * (ringWidth + 10));
            const outerRadius = innerRadius + ringWidth;
            
            // Segment Angles
            const startAngle = -Math.PI / 2;
            const engagedAngle = (d.engaged / 100) * 2 * Math.PI;
            const exposedAngle = (d.exposed / 100) * 2 * Math.PI;
            const notExposedAngle = (d.notExposed / 100) * 2 * Math.PI;

            return (
              <Group key={`ring-${d.device}`}>
                {/* Background Ring */}
                <Arc
                  innerRadius={innerRadius}
                  outerRadius={outerRadius}
                  startAngle={0}
                  endAngle={2 * Math.PI}
                  fill="#f1f5f9"
                />
                {/* Engaged - Dark Blue */}
                <Arc
                  innerRadius={innerRadius}
                  outerRadius={outerRadius}
                  startAngle={startAngle}
                  endAngle={startAngle + engagedAngle}
                  fill="#004ea1"
                  cornerRadius={4}
                />
                {/* Exposed - Light Blue (Greyish) */}
                <Arc
                  innerRadius={innerRadius}
                  outerRadius={outerRadius}
                  startAngle={startAngle + engagedAngle}
                  endAngle={startAngle + engagedAngle + exposedAngle}
                  fill="#cbd5e1"
                  cornerRadius={4}
                />
                {/* Not Exposed - Red */}
                <Arc
                  innerRadius={innerRadius}
                  outerRadius={outerRadius}
                  startAngle={startAngle + engagedAngle + exposedAngle}
                  endAngle={startAngle + engagedAngle + exposedAngle + notExposedAngle}
                  fill="#ef4444"
                  cornerRadius={4}
                />
              </Group>
            );
          })}
        </Group>
      </svg>
      
      {/* Center Label */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
        <div className="text-3xl font-bold text-gray-800">{formatNumber(totalVisitors)}</div>
        <div className="text-xs text-gray-500 font-medium">Total visitors</div>
      </div>

      {/* Legend Tooltip-like */}
      {isHovered && tooltipData && (
        <div className="absolute bottom-4 right-4 bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[120px] z-10">
        <div className="text-xs font-bold mb-2 text-[#000]">{tooltipData.device}</div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#004ea1]" /><span className="text-[10px] text-gray-600">Engaged</span></div><span className="text-[10px] font-bold text-[#000]">{formatNumber(tooltipData.engagedCount ?? tooltipData.engaged)}</span></div>
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#cbd5e1]" /><span className="text-[10px] text-gray-600">Exposed</span></div><span className="text-[10px] font-bold text-[#000]">{formatNumber(tooltipData.exposedCount ?? tooltipData.exposed)}</span></div>
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" /><span className="text-[10px] text-gray-600">Not Exposed</span></div><span className="text-[10px] font-bold text-[#000]">{formatNumber(tooltipData.notExposedCount ?? tooltipData.notExposed)}</span></div>
        </div>
      </div>
      )}
    </div>
  );
};

const DevicesDistributionChart = ({ data }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="h-full w-full">
      <ParentSize>
        {({ width, height }) => (
          <ChartContent 
            width={width} 
            height={height} 
            data={data}
            isHovered={isHovered}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          />
        )}
      </ParentSize>
    </div>
  );
};

export default DevicesDistributionChart;
