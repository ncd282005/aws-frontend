import React from 'react';
import { Group } from '@visx/group';
import { BarGroup } from '@visx/shape';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { scaleBand, scaleLinear, scaleOrdinal } from '@visx/scale';
import { ParentSize } from '@visx/responsive';

const keys = ['cart', 'purchase', 'impact'];
const colorScale = scaleOrdinal({
  domain: keys,
  range: ['#ef4444', '#cbd5e1', '#004ea1'], // Red, Light Gray-Blue, Dark Blue
});

const getMonth = (d) => d.month;

const ChartContent = ({ width, height, data }) => {
  const margin = { top: 20, right: 20, bottom: 40, left: 40 };
  const xMax = width - margin.left - margin.right;
  const yMax = height - margin.top - margin.bottom;

  const safeData = Array.isArray(data) ? data : [];
  const maxVal = safeData.reduce((max, d) => {
    const localMax = keys.reduce((m, k) => Math.max(m, Number(d?.[k] || 0)), 0);
    return Math.max(max, localMax);
  }, 0);
  const yDomainMax = maxVal > 0 ? Math.ceil(maxVal * 1.1) : 1;

  const xScale0 = scaleBand({
    domain: safeData.map(getMonth),
    range: [0, xMax],
    padding: 0.35,
  });

  const xScale1 = scaleBand({
    domain: keys,
    range: [0, xScale0.bandwidth()],
    padding: 0.15,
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
          numTicks={4}
        />
        
        <BarGroup
          data={safeData}
          keys={keys}
          height={yMax}
          x0={getMonth}
          x0Scale={xScale0}
          x1Scale={xScale1}
          yScale={yScale}
          color={colorScale}
        >
          {(barGroups) =>
            barGroups.map((barGroup) => (
              <Group key={`bar-group-${barGroup.index}-${barGroup.x0}`} left={barGroup.x0}>
                {barGroup.bars.map((bar) => (
                  <rect
                    key={`bar-group-bar-${barGroup.index}-${bar.index}-${bar.value}-${bar.key}`}
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    fill={bar.color}
                    rx={4}
                  />
                ))}
              </Group>
            ))
          }
        </BarGroup>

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
          scale={xScale0}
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

const ConversionChart = ({ data }) => {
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

export default ConversionChart;
