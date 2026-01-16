import React, { useState } from 'react';
import { Group } from '@visx/group';
import { scaleLinear } from '@visx/scale';
import { ParentSize } from '@visx/responsive';

const ChartContent = ({ width, height, data, isHovered, onMouseEnter, onMouseLeave }) => {
  const radius = Math.min(width, height) / 2 - 40;
  const centerX = width / 2;
  const centerY = height / 2;

  const yScale = scaleLinear({
    range: [0, radius],
    domain: [0, 100],
  });

  const getPoints = (segment) => {
    return data.map((d, i) => {
      const val = d[segment];
      const angle = (i * 2 * Math.PI) / data.length - Math.PI / 2;
      const x = yScale(val) * Math.cos(angle);
      const y = yScale(val) * Math.sin(angle);
      return { x, y };
    });
  };

  const polyPoints = (points) => points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div 
      className="relative w-full h-full"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <svg width={width} height={height}>
        <Group top={centerY} left={centerX}>
          {/* Grid Circles/Polygons */}
          {[20, 40, 60, 80, 100].map((v, i) => (
            <polygon
              key={`grid-${i}`}
              points={polyPoints(data.map((_, idx) => {
                const angle = (idx * 2 * Math.PI) / data.length - Math.PI / 2;
                return { x: yScale(v) * Math.cos(angle), y: yScale(v) * Math.sin(angle) };
              }))}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={1}
            />
          ))}

          {/* Axes */}
          {data.map((d, i) => {
            const angle = (i * 2 * Math.PI) / data.length - Math.PI / 2;
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            const lx = (radius + 20) * Math.cos(angle);
            const ly = (radius + 20) * Math.sin(angle);
            return (
              <Group key={`axis-${i}`}>
                <line x1={0} y1={0} x2={x} y2={y} stroke="#e2e8f0" strokeWidth={1} />
                <text x={lx} y={ly} dy="0.35em" fontSize={11} fill="#64748b" textAnchor="middle">
                  {d.browser}
                </text>
              </Group>
            );
          })}

          {/* Areas */}
          <polygon points={polyPoints(getPoints('exposed'))} fill="#cbd5e1" fillOpacity={0.4} stroke="#cbd5e1" strokeWidth={1} />
          <polygon points={polyPoints(getPoints('engaged'))} fill="#004ea1" fillOpacity={0.6} stroke="#004ea1" strokeWidth={1} />
          <polygon points={polyPoints(getPoints('notExposed'))} fill="#ef4444" fillOpacity={0.8} stroke="#ef4444" strokeWidth={1} />
        </Group>
      </svg>

      {/* Legend Tooltip */}
      {isHovered && (
        <div className="absolute top-2 right-2 bg-white shadow-lg rounded-lg p-3 border border-gray-100 min-w-[120px] z-10">
        <div className="text-xs font-bold mb-2 text-[#000]">Safari</div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#cbd5e1]" /><span className="text-[10px] text-gray-600">Exposed</span></div><span className="text-[10px] font-bold text-[#000]">50</span></div>
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#004ea1]" /><span className="text-[10px] text-gray-600">Engaged</span></div><span className="text-[10px] font-bold text-[#000]">30</span></div>
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" /><span className="text-[10px] text-gray-600">Not Exposed</span></div><span className="text-[10px] font-bold text-[#000]">20</span></div>
        </div>
      </div>
      )}
    </div>
  );
};

const BrowserDistributionChart = ({ data }) => {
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

export default BrowserDistributionChart;
