import React, { useState } from 'react';
import { Group } from '@visx/group';
import { BarStackHorizontal } from '@visx/shape';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridColumns } from '@visx/grid';
import { scaleBand, scaleLinear, scaleOrdinal } from '@visx/scale';
import { ParentSize } from '@visx/responsive';

const colorScale = scaleOrdinal({
  domain: ['strict', 'inSession'],
  range: ['#004ea1', '#c8d9eb'],
});

const getLabel = (d) => d.label;

const formatCompact = (val) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0";
  if (n < 1000) return `${Math.round(n)}`;
  if (n < 1000000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1000000).toFixed(1)}M`;
};

const ChartContent = ({ width, height, data, showLegend, side, isHovered, onMouseEnter, onMouseLeave }) => {
  const margin = { top: 20, right: 30, bottom: 50, left: 120 };
  const xMax = width - margin.left - margin.right;
  const yMax = height - margin.top - margin.bottom;

  const safeData = Array.isArray(data) ? data : [];
  const maxVal = safeData.reduce((max, d) => {
    const total = Number(d?.strict || 0) + Number(d?.inSession || 0);
    return Math.max(max, total);
  }, 0);
  const xDomainMax = maxVal > 0 ? Math.ceil(maxVal * 1.15) : 1;

  const strictTotal = safeData.reduce((sum, d) => sum + Number(d?.strict || 0), 0);
  const inSessionTotal = safeData.reduce((sum, d) => sum + Number(d?.inSession || 0), 0);

  const xScale = scaleLinear({
    domain: [0, xDomainMax],
    range: [0, xMax],
    nice: true,
  });

  const yScale = scaleBand({
    domain: safeData.map(getLabel),
    range: [0, yMax],
    padding: 0.35,
  });

  return (
    <div 
      className="relative h-full w-full"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <svg width={width} height={height}>
        <Group left={margin.left} top={margin.top}>
          <GridColumns
            scale={xScale}
            height={yMax}
            stroke="#e5e7eb"
            strokeOpacity={0.8}
            strokeDasharray="0"
            numTicks={8}
          />
          
          <BarStackHorizontal
            data={safeData}
            keys={['strict', 'inSession']}
            height={yMax}
            y={getLabel}
            xScale={xScale}
            yScale={yScale}
            color={colorScale}
          >
            {(barStacks) =>
              barStacks.map((barStack) =>
                barStack.bars.map((bar) => (
                  <rect
                    key={`barstack-horizontal-${barStack.index}-${bar.index}`}
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    fill={bar.color}
                    rx={6}
                  />
                ))
              )
            }
          </BarStackHorizontal>

          <AxisLeft
            scale={yScale}
            stroke="transparent"
            tickStroke="transparent"
            tickLabelProps={() => ({
              fill: '#6b7280',
              fontSize: 14,
              textAnchor: 'end',
              dy: '0.33em',
            })}
          />

          <AxisBottom
            top={yMax}
            scale={xScale}
            stroke="transparent"
            tickStroke="transparent"
            numTicks={8}
            tickFormat={(v) => formatCompact(v)}
            tickLabelProps={() => ({
              fill: '#9ca3af',
              fontSize: 12,
              textAnchor: 'middle',
            })}
          />
        </Group>
      </svg>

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
  );
};

const JourneyChart = ({ data, showLegend, side }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="h-[400px] w-full">
      <ParentSize>
        {({ width, height }) => (
          <ChartContent 
            width={width} 
            height={height} 
            data={data} 
            showLegend={showLegend} 
            side={side}
            isHovered={isHovered}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          />
        )}
      </ParentSize>
    </div>
  );
};

export default JourneyChart;
