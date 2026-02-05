import React from "react";
import ReactECharts from "echarts-for-react";

const steps = [
  { label: "Homepage", value: 25604, color: "#D6E3F1" },
  { label: "Collection Page", value: 10832, color: "#C9DAEC" },
  { label: "Product Page", value: 6850, color: "#0B4FA2" },
  { label: "Add to Cart", value: 2890, color: "#0A4AA0" },
  { label: "Checkout", value: 1156, color: "#16A34A" }
];

export default function ConversionFunnel() {
  const total = steps[0].value;

  const option = {
    grid: { left: 0, right: 0, top: 40, bottom: 40 },
    xAxis: { show: false, min: 0, max: 100 },
    yAxis: { show: false, min: 0, max: 100 },

    series: [
      {
        type: "custom",
        renderItem: (params, api) => {
          const index = api.value(0);
          const step = steps[index];

          const topWidth = 90 - index * 12;
          const isLast = index === steps.length - 1;
          const bottomWidth = isLast ? topWidth : topWidth - 8;
          const height = 12;
          const gap = 4;

          const centerX = 50;
          const yTop = 90 - index * (height + gap);
          const yBottom = yTop - height;

          const points = [
            [centerX - topWidth / 2, yTop],
            [centerX + topWidth / 2, yTop],
            [centerX + bottomWidth / 2, yBottom],
            [centerX - bottomWidth / 2, yBottom]
          ].map(p => api.coord(p));

          return {
            type: "group",
            children: [
              {
                type: "polygon",
                shape: { points },
                style: {
                  fill: step.color,
                  stroke: "none"
                }
              },
              {
                type: "text",
                style: {
                  text: `${step.label}\n${step.value.toLocaleString()} users (${(
                    (step.value / total) *
                    100
                  ).toFixed(1)}%)`,
                  x: api.coord([50, yTop - height / 2])[0],
                  y: api.coord([50, yTop - height / 2])[1],
                  fill: index >= 2 ? "#fff" : "#1f2937",
                  fontSize: 13,
                  fontWeight: 600,
                  align: "center",
                  verticalAlign: "middle"
                }
              }
            ]
          };
        },
        data: steps.map((_, i) => [i])
      }
    ],

    graphic: steps.slice(1).map((step, i) => {
      const drop =
        ((steps[i].value - steps[i + 1].value) / steps[i].value) * 100;

      return {
        type: "text",
        left: "center",
        top: `${27 + i * 16}%`,
        style: {
          text: `↓ ${drop.toFixed(1)}% drop-off`,
          fill: "#EF4444",
          fontSize: 12,
          fontWeight: 500
        }
      };
    })
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 520, width: "100%" }}
    />
  );
}
