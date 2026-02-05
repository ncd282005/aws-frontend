import React from "react";
import ReactECharts from "echarts-for-react";

/**
 * In-Depth User Journey Sankey
 * Goal: Match the provided screenshot UI as closely as possible
 * - Left → Middle → Right column layout
 * - Blue = Continued journey
 * - Red = Drop-off
 * - Fixed node positions (layout: 'none')
 * - No cycles (pure DAG)
 */

const UserJourneySankey = () => {
  const option = {
    tooltip: {
      trigger: "item",
      backgroundColor: "#ffffff",
      borderColor: "#e5e7eb",
      borderWidth: 1,
      textStyle: {
        color: "#111827",
        fontSize: 12
      },
      formatter: (params) => {
        if (params.dataType === "edge") {
          return `
            <strong>${params.data.source} → ${params.data.target}</strong><br/>
            Users: ${params.data.value}
          `;
        }
        return `<strong>${params.name}</strong>`;
      }
    },
    series: [
      {
        type: "sankey",
        layout: "none",
        emphasis: { focus: "adjacency" },
        draggable: false,
        nodeWidth: 14,
        nodeGap: 20,
        lineStyle: {
          curveness: 0.55,
          opacity: 0.35
        },
        itemStyle: {
          borderRadius: 4
        },
        label: {
          color: "#374151",
          fontSize: 12
        },
        data: [
          // LEFT COLUMN
          { name: "Homepage", x: 20, y: 40, itemStyle: { color: "#2563eb" } },
          { name: "Collection Page", x: 20, y: 110, itemStyle: { color: "#2563eb" } },
          { name: "Product Page", x: 20, y: 180, itemStyle: { color: "#2563eb" } },
          { name: "Content Page", x: 20, y: 250, itemStyle: { color: "#2563eb" } },

          // MIDDLE COLUMN
          { name: "Add to Cart", x: 260, y: 110, itemStyle: { color: "#2563eb" } },
          { name: "View Cart", x: 260, y: 210, itemStyle: { color: "#2563eb" } },

          // RIGHT COLUMN
          { name: "Continue Journey", x: 500, y: 140, itemStyle: { color: "#2563eb" } },
          { name: "Exit", x: 500, y: 260, itemStyle: { color: "#ef4444" } }
        ],
        links: [
          // Entry → Add to Cart
          { source: "Homepage", target: "Add to Cart", value: 2700, lineStyle: { color: "#2563eb" } },
          { source: "Collection Page", target: "Add to Cart", value: 1800, lineStyle: { color: "#2563eb" } },
          { source: "Product Page", target: "Add to Cart", value: 3200, lineStyle: { color: "#2563eb" } },
          { source: "Content Page", target: "Add to Cart", value: 732, lineStyle: { color: "#2563eb" } },

          // Add to Cart outcomes
          { source: "Add to Cart", target: "View Cart", value: 5000, lineStyle: { color: "#2563eb" } },
          { source: "Add to Cart", target: "Exit", value: 3432, lineStyle: { color: "#ef4444" } },

          // View Cart outcomes
          { source: "View Cart", target: "Continue Journey", value: 2000, lineStyle: { color: "#2563eb" } },
          { source: "View Cart", target: "Exit", value: 3000, lineStyle: { color: "#ef4444" } }
        ]
      }
    ]
  };

  return (
    <div className="w-full bg-white rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">In-Depth User Journey Flow</h2>
        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">Insight</span>
      </div>

      <ReactECharts option={option} style={{ height: 420 }} />

      <div className="flex gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-600 inline-block rounded-sm" />
          Continued Journey
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 inline-block rounded-sm" />
          Drop-off
        </div>
      </div>
    </div>
  );
};

export default UserJourneySankey;
