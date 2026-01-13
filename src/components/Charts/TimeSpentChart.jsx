import React from 'react';
import { Group } from '@visx/group';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { scaleBand, scaleLinear } from '@visx/scale';
import { ParentSize } from '@visx/responsive';

const ChartContent = ({ width, height, data }) => {
  const margin = { top: 20, right: 20, bottom: 40, left: 40 };
  const xMax = width - margin.left - margin.right;
  const yMax = height - margin.top - margin.bottom;

  const xScale = scaleBand({
    domain: data.map(d => d.month),
    range: [0, xMax],
    padding: 1,
  });

  const yScale = scaleLinear({
    domain: [0, 160],
    range: [yMax, 0],
    nice: true,
  });

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        <GridRows scale={yScale} width={xMax} stroke="#f1f5f9" strokeOpacity={1} numTicks={5} />
        
        {/* Not Exposed Line - Red */}
        <LinePath
          data={data}
          x={d => xScale(d.month) || 0}
          y={d => yScale(d.notExposed)}
          stroke="#ef4444"
          strokeWidth={2}
          curve={curveMonotoneX}
        />
        {/* Points for Red Line */}
        {data.map((d, i) => (
          <circle key={`notexposed-p-${i}`} cx={xScale(d.month)} cy={yScale(d.notExposed)} r={i === 1 ? 5 : 0} fill="#ef4444" />
        ))}

        {/* Exposed Line - Light Blue */}
        <LinePath
          data={data}
          x={d => xScale(d.month) || 0}
          y={d => yScale(d.exposed)}
          stroke="#cbd5e1"
          strokeWidth={2}
          curve={curveMonotoneX}
        />
        {/* Points for Light Blue */}
        {data.map((d, i) => (
          <circle key={`exposed-p-${i}`} cx={xScale(d.month)} cy={yScale(d.exposed)} r={i === 1 ? 5 : 0} fill="#cbd5e1" />
        ))}

        {/* Engaged Line - Dark Blue */}
        <LinePath
          data={data}
          x={d => xScale(d.month) || 0}
          y={d => yScale(d.engaged)}
          stroke="#004ea1"
          strokeWidth={2}
          curve={curveMonotoneX}
        />
        {/* Points for Dark Blue */}
        {data.map((d, i) => (
          <circle key={`engaged-p-${i}`} cx={xScale(d.month)} cy={yScale(d.engaged)} r={i === 1 ? 5 : 0} fill="#004ea1" />
        ))}

        <AxisLeft
          scale={yScale}
          numTicks={5}
          stroke="transparent"
          tickStroke="transparent"
          tickLabelProps={() => ({ fill: '#9ca3af', fontSize: 11, textAnchor: 'end', dy: '0.33em', dx: '-0.5em' })}
        />
        <AxisBottom
          top={yMax}
          scale={xScale}
          stroke="transparent"
          tickStroke="transparent"
          tickLabelProps={() => ({ fill: '#6b7280', fontSize: 12, textAnchor: 'middle', dy: '0.5em' })}
        />
      </Group>
    </svg>
  );
};

const TimeSpentChart = ({ data }) => (
  <div className="h-full w-full">
    <ParentSize>{({ width, height }) => <ChartContent width={width} height={height} data={data} />}</ParentSize>
  </div>
);

export default TimeSpentChart;
