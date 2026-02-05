import React, { useState } from "react";
import CustomSelect from "../../../../components/ui/Select";
import ConversionFunnel from "./components/ConversionFunnel";
import ScrollDepthByPage from "./components/ScrollDepthByPage";
import AverageTimeSpent from "./components/AverageTimeSpent";
import CohortChart from "./components/CohortChart";
import UserJourneySankey from "./components/UserJourneySankey";

const InsightBadge = () => (
  <div className="flex items-center gap-1 bg-[#EDF5FF] px-2 py-1 rounded-md">
    <span className="text-sm">💡</span>
    <span className="text-xs font-bold text-[#6093C6] tracking-wide mr-1">Insight</span>
  </div>
);

const KPI_CARDS = [
  { label: "Total Users", value: "5,242", trend: "56%↑" },
  { label: "Total Sessions", value: "9,557", trend: "56%↑" },
  { label: "Total ATC", value: "2,253", trend: "56%↑" },
  { label: "Total Exposed Users", value: "291", trend: "56%↑" },
  { label: "Total Engaged Users", value: "172", trend: "56%↑" },
  { label: "Total Exposed Sessions", value: "335", trend: "56%↑" },
  { label: "Total In-Session ATC", value: "50", trend: "56%↑" },
  { label: "Total Strict ATC", value: "28", trend: "56%↑" },
  { label: "Total Manual Closed", value: "57", trend: "56%↑" },
];

const Journey = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState("all");
  const [dateRangeLabel, setDateRangeLabel] = useState("01/03/2025 - 31/03/2025");
  const [funnelSegment, setFunnelSegment] = useState("all");
  const [scrollSegment, setScrollSegment] = useState("all");
  const [timeSegment, setTimeSegment] = useState("all");

  const categoryOptions = [{ value: "all", label: "All Category" }];
  const productOptions = [{ value: "all", label: "All Product" }];
  const segmentOptions = [{ value: "all", label: "All Users" }];

  return (
    <div className="w-full flex flex-col gap-4 p-4 pt-0">
      {/* Top Global Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
        <span className="text-md font-semibold text-gray-700 whitespace-nowrap">Analytics by</span>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>
          <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
            <CustomSelect
              value={selectedProduct}
              onChange={setSelectedProduct}
              options={productOptions}
              isSearchable={false}
              className="w-full"
            />
          </div>
          <div className="flex-1 sm:flex-initial sm:min-w-[220px] flex items-center border border-[#1994BE] rounded-md px-3 py-2 bg-white text-sm text-gray-700">
            <span>{dateRangeLabel}</span>
          </div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: KPIs + Conversion Funnel */}
        <div className="flex flex-col gap-6">
          {/* 9 KPI cards - 3x3 grid */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="grid grid-cols-3 gap-4">
              {KPI_CARDS.map((card) => (
                <div key={card.label} className="flex flex-col">
                  <span className="text-sm text-gray-500 font-medium mb-1">{card.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-[#1f2937]">{card.value}</span>
                    <span className="text-sm font-semibold text-[#10b981]">{card.trend}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conversion Funnel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold text-gray-800">Conversion Funnel</h2>
              <div className="flex items-center gap-2">
                <div className="min-w-[140px]">
                  <CustomSelect
                    value={funnelSegment}
                    onChange={setFunnelSegment}
                    options={segmentOptions}
                    isSearchable={false}
                    className="w-full"
                  />
                </div>
                <InsightBadge />
              </div>
            </div>
            <ConversionFunnel />
          </div>
        </div>

        {/* Right column: Scroll Depth + Average Time Spent */}
        <div className="flex flex-col gap-6">
          {/* Scroll Depth By Page */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold text-gray-800">Scroll Depth By Page</h2>
              <div className="flex items-center gap-2">
                <div className="min-w-[140px]">
                  <CustomSelect
                    value={scrollSegment}
                    onChange={setScrollSegment}
                    options={segmentOptions}
                    isSearchable={false}
                    className="w-full"
                  />
                </div>
                <InsightBadge />
              </div>
            </div>
            <ScrollDepthByPage />
          </div>

          {/* Average Time Spent */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold text-gray-800">Average Time Spent</h2>
              <div className="flex items-center gap-2">
                <div className="min-w-[140px]">
                  <CustomSelect
                    value={timeSegment}
                    onChange={setTimeSegment}
                    options={segmentOptions}
                    isSearchable={false}
                    className="w-full"
                  />
                </div>
                <InsightBadge />
              </div>
            </div>
            <AverageTimeSpent />
          </div>
        </div>
      </div>
      <UserJourneySankey />
    </div>
  );
};

export default Journey;
