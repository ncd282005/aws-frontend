import React from 'react';
import { Group } from '@visx/group';
import { BarStack } from '@visx/shape';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { scaleBand, scaleLinear, scaleOrdinal } from '@visx/scale';
import { ParentSize } from '@visx/responsive';

const keys = ['segment1', 'segment2', 'segment3'];
const colorScale = scaleOrdinal({
  domain: keys,
  range: ['#ef4444', '#004ea1', '#cbd5e1'], // Red, Dark Blue, Light Gray-Blue
});

const getMonth = (d) => d.month;

const ChartContent = ({ width, height, data }) => {
  const margin = { top: 20, right: 20, bottom: 40, left: 40 };
  const xMax = width - margin.left - margin.right;
  const yMax = height - margin.top - margin.bottom;

  const safeData = Array.isArray(data) ? data : [];
  const maxTotal = safeData.reduce((max, d) => {
    const total = keys.reduce((sum, k) => sum + Number(d?.[k] || 0), 0);
    return Math.max(max, total);
  }, 0);
  const yDomainMax = maxTotal > 0 ? Math.ceil(maxTotal * 1.1) : 1;

  const xScale = scaleBand({
    domain: safeData.map(getMonth),
    range: [0, xMax],
    padding: 0.45,
  });

  const yScale = scaleLinear({
    domain: [0, yDomainMax],
    range: [yMax, 0],
    nice: true,
  });

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        <GridRows
          scale={yScale}
          width={xMax}
          stroke="#f1f5f9"
          strokeOpacity={1}
          numTicks={5}
        />
        
        <BarStack
          data={safeData}
          keys={keys}
          x={getMonth}
          xScale={xScale}
          yScale={yScale}
          color={colorScale}
        >
          {(barStacks) =>
            barStacks.map((barStack) =>
              barStack.bars.map((bar) => (
                <rect
                  key={`bar-stack-${barStack.index}-${bar.index}`}
                  x={bar.x}
                  y={bar.y}
                  width={bar.width}
                  height={bar.height}
                  fill={bar.color}
                  rx={4}
                />
              ))
            )
          }
        </BarStack>

        <AxisLeft
          scale={yScale}
          numTicks={5}
          stroke="transparent"
          tickStroke="transparent"
          tickLabelProps={() => ({
            fill: '#9ca3af',
            fontSize: 12,
            textAnchor: 'end',
            dy: '0.33em',
            dx: '-0.5em',
          })}
        />

        <AxisBottom
          top={yMax}
          scale={xScale}
          stroke="transparent"
          tickStroke="transparent"
          tickLabelProps={() => ({
            fill: '#6b7280',
            fontSize: 13,
            textAnchor: 'middle',
            dy: '0.5em',
          })}
        />
      </Group>
    </svg>
  );
};

const EngagementChart = ({ data }) => {
  return (
    <div className="h-full w-full">
      <ParentSize>
        {({ width, height }) => (
          <ChartContent width={width} height={height} data={data} />
        )}
      </ParentSize>
    </div>
  );
};

export default EngagementChart;
