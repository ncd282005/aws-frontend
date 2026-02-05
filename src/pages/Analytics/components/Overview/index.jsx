import React, { useEffect, useMemo, useState } from 'react';
import UserJourneyPerformance from './components/UserJourneyPerformance';
import UserEngagement from './components/UserEngagement';
import PurchaseIntent from './components/PurchaseIntent';
import TimeSpent from './components/TimeSpent';
import DevicesDistribution from './components/DevicesDistribution';
import BrowserDistribution from './components/BrowserDistribution';
import { mPromptoLogo } from '../../../../assets';
import CustomSelect from '../../../../components/ui/Select';
import { getJourneyDashboardData } from '../../../../services/api/journeyDashboardService';

const M_PROMPTO_DATA = [
  { label: 'Total Users', strict: 0, inSession: 150000, total: 150000 },
  { label: 'Engaged Users', strict: 0, inSession: 125000, total: 125000 },
  { label: 'Add to Cart', strict: 57000, inSession: 51000, total: 108000 },
  { label: 'Purchase', strict: 34000, inSession: 46000, total: 80000 },
];

const ALPHA_PAW_DATA = [
  { label: 'Total Users', strict: 0, inSession: 150000, total: 150000 },
  { label: 'Engaged Users', strict: 0, inSession: 125000, total: 125000 },
  { label: 'Add to Cart', strict: 0, inSession: 60000, total: 60000 },
  { label: 'Purchase', strict: 0, inSession: 20000, total: 20000 },
];

const ENGAGEMENT_DATA = [
  { month: 'Jan', segment1: 20, segment2: 60, segment3: 40 },
  { month: 'Feb', segment1: 35, segment2: 20, segment3: 30 },
  { month: 'Mar', segment1: 5, segment2: 95, segment3: 30 },
  { month: 'Apr', segment1: 55, segment2: 90, segment3: 10 },
  { month: 'May', segment1: 25, segment2: 30, segment3: 75 },
  { month: 'June', segment1: 10, segment2: 25, segment3: 35 },
];

const CONVERSION_DATA = [
  { month: 'Jan', cart: 15, purchase: 130, impact: 85 },
  { month: 'Feb', cart: 35, purchase: 90, impact: 50 },
  { month: 'Mar', cart: 5, purchase: 130, impact: 105 },
  { month: 'Apr', cart: 60, purchase: 140, impact: 135 },
  { month: 'May', cart: 25, purchase: 130, impact: 50 },
  { month: 'June', cart: 25, purchase: 130, impact: 50 },
];

const TIME_SPENT_DATA = [
  { month: 'Jan', notExposed: 70, exposed: 50, engaged: 20 },
  { month: 'Feb', notExposed: 140, exposed: 120, engaged: 75 },
  { month: 'Mar', notExposed: 80, exposed: 70, engaged: 50 },
  { month: 'Apr', notExposed: 30, exposed: 110, engaged: 80 },
  { month: 'May', notExposed: 85, exposed: 85, engaged: 45 },
];

const DEVICE_DATA = [
  { device: 'Desktop', engaged: 30, exposed: 50, notExposed: 20 },
  { device: 'Tablet', engaged: 40, exposed: 40, notExposed: 20 },
  { device: 'Mobile', engaged: 60, exposed: 30, notExposed: 10 },
];

const BROWSER_DATA = [
  { browser: 'Chrome', engaged: 80, exposed: 90, notExposed: 40 },
  { browser: 'Safari', engaged: 70, exposed: 85, notExposed: 50 },
  { browser: 'Edge', engaged: 50, exposed: 70, notExposed: 30 },
  { browser: 'Firefox', engaged: 60, exposed: 80, notExposed: 45 },
  { browser: 'Internet Explorer', engaged: 20, exposed: 30, notExposed: 10 },
  { browser: 'Mozilla', engaged: 55, exposed: 65, notExposed: 35 },
];

const StatCard = ({ label, value, trend }) => (
  <div className="flex flex-col">
    <span className="text-sm text-gray-500 font-medium mb-1">{label}</span>
    <div className="flex items-center gap-2">
      <span className="text-2xl font-bold text-[#1f2937]">{value}</span>
      <span className="text-sm font-semibold text-[#10b981]">{trend}</span>
    </div>
  </div>
);

const InsightBadge = () => (
  <div className="flex items-center gap-1 bg-[#EDF5FF] px-2 py-1 rounded-md">
    <span className="text-sm">💡</span>
    <span className="text-xs font-bold text-[#6093C6] tracking-wide mr-1">Insight</span>
  </div>
);

const Overview = () => {
  const [showInsight, setShowInsight] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('7d');
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const categoryOptions = [
    { value: 'all', label: 'All Category' }
  ];

  const productOptions = [
    { value: 'all', label: 'All Devices' },
    { value: 'desktop', label: 'Desktop' },
    { value: 'mobile', label: 'Mobile' }
  ];

  const dateRangeOptions = [
    { value: '24h', label: 'Last 24h' },
    { value: '7d', label: 'Last 7d' },
    { value: '14d', label: 'Last 14d' },
    { value: '30d', label: 'Last 30d' }
  ];

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const resp = await getJourneyDashboardData({ window: selectedDateRange });
        if (!isMounted) return;
        if (resp?.status) {
          setDashboardData(resp.data);
        } else {
          setLoadError(resp?.message || 'Failed to load dashboard data');
        }
      } catch (err) {
        if (!isMounted) return;
        setLoadError(err?.message || 'Failed to load dashboard data');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [selectedDateRange]);

  const mPromptoJourneyData = dashboardData?.journey?.mprompto;
  const clientJourneyData = dashboardData?.journey?.client;
  const engagementTrendData = dashboardData?.engagementTrend;
  const engagementStats = dashboardData?.engagementStats;
  const conversionTrendData = dashboardData?.conversionTrend;
  const timeSpentTrendData = dashboardData?.timeSpentTrend;
  const deviceDistributionData = dashboardData?.deviceDistribution;
  const browserDistributionData = dashboardData?.browserDistribution;

  const insightText = useMemo(() => {
    const lift = dashboardData?.overview?.mprompto?.liftMultiplierAtc;
    if (!lift) return null;
    return `mPrompto converts more engaged users to purchase ~${Number(lift).toFixed(2)}× higher Add-to-Cart vs Client.`;
  }, [dashboardData]);

  return (
    <div className="w-full flex flex-col gap-3 p-4 pt-0">
      {/* Filters Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
          <span className="text-md font-semibold text-gray-700 whitespace-nowrap">Analytics by</span>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {/* Category Filter */}
            <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
              <CustomSelect
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categoryOptions}
                isSearchable={false}
                className="w-full"
              />
            </div>

            {/* Product Filter */}
            <div className="flex-1 sm:flex-initial sm:min-w-[180px]">
              <CustomSelect
                value={selectedProduct}
                onChange={setSelectedProduct}
                options={productOptions}
                isSearchable={false}
                className="w-full"
              />
            </div>

            {/* Date Range Filter */}
            <div className="flex-1 sm:flex-initial sm:min-w-[240px]">
              <CustomSelect
                value={selectedDateRange}
                onChange={setSelectedDateRange}
                options={dateRangeOptions}
                isSearchable={false}
                className="w-full"
              />
            </div>
          </div>
        </div>

      {loadError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-4 py-3 text-sm">
          {loadError}
        </div>
      )}

      {isLoading && (
        <div className="bg-white border border-gray-100 rounded-lg px-4 py-3 text-sm text-gray-600">
          Loading dashboard data...
        </div>
      )}

      {/* 1. Comparison Row */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">
            User Journey Performance – mPrompto vs Alpha Paw
          </h1>

          {showInsight && (
            <div className="relative bg-[#f0f7ff] border border-[#dbeafe] rounded-lg p-4 pr-10 max-w-xl shadow-sm">
              <div className="flex items-start gap-3">
                <span className="text-lg">💡</span>
                <p className="text-sm text-[#1e40af] leading-relaxed">
                  <span className="font-semibold">Insight :</span>{" "}
                  {insightText || (
                    <>
                      mPrompto converts more engaged users to purchase
                      <span className="font-bold"> ~2× higher</span> Add-to-Cart and Purchase volume vs Alpha Paw.
                    </>
                  )}
                </p>
              </div>
              <button onClick={() => setShowInsight(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-stretch relative min-h-[400px]">
          <div className="flex-1">
             <div className="flex justify-center mb-8"><div className="flex items-center gap-1"><img src={mPromptoLogo} alt="mPrompto Logo" /></div></div>
             <UserJourneyPerformance data={mPromptoJourneyData} showLegend={true} side="left" />
          </div>
          <div className="hidden md:block w-px border-l border-dashed border-gray-200 mx-6 self-stretch" />
          <div className="flex-1 mt-12 md:mt-0">
             <div className="flex justify-center mb-8"><div className="flex items-center gap-1"><span className="text-2xl font-extrabold text-[#111827]">alpha paw</span><span className="text-sm">🐾</span></div></div>
             <UserJourneyPerformance data={clientJourneyData} showLegend={false} side="right" />
          </div>
        </div>
      </div>

      {/* 2. Engagement & Intent Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col">
          <div className="flex justify-between items-center mb-8"><h2 className="text-2xl font-bold text-gray-800">User Engagement</h2><InsightBadge /></div>
          <div className="grid grid-cols-3 gap-4 mb-10">
            <StatCard label="Not Exposed" value={engagementStats?.notExposed?.toLocaleString() || "0"} />
            <StatCard label="Exposed" value={engagementStats?.exposed?.toLocaleString() || "0"} />
            <StatCard label="Engaged" value={engagementStats?.engaged?.toLocaleString() || "0"} />
          </div>
          <div className="flex-grow min-h-[300px]"><UserEngagement data={engagementTrendData} /></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col">
          <div className="flex justify-between items-center mb-8"><h2 className="text-2xl font-bold text-gray-800">Purchase Intent & Conversion Impact</h2><InsightBadge /></div>
          <div className="grid grid-cols-3 gap-y-8 gap-x-4 mb-10">
            <StatCard label="Add to Cart (Count)" value="932" /><StatCard label="Purchase (Count)" value="395" /><StatCard label="Conversion (In %)" value="25%" />
            <StatCard label="Add to Cart (Value)" value="$12,00,000" /><StatCard label="Purchase (Value)" value="$10,00,000" /><StatCard label="Conversion (In %)" value="85%" />
          </div>
          <div className="flex-grow min-h-[300px]"><PurchaseIntent data={conversionTrendData} /></div>
        </div>
      </div>

      {/* 3. New Row: Time Spent, Devices, Browser */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold text-gray-800">Time Spent</h2><InsightBadge /></div>
          <div className="grid grid-cols-3 gap-2 mb-8"><StatCard label="Not Exposed" value="932" /><StatCard label="Exposed" value="395" /><StatCard label="Engaged" value="200" /></div>
          <div className="flex-grow h-[300px]"><TimeSpent data={timeSpentTrendData} /></div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold text-gray-800">Devices Distribution</h2><InsightBadge /></div>
          <div className="flex-grow h-[300px] relative"><DevicesDistribution data={deviceDistributionData} /></div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold text-gray-800">Browser Distribution</h2><InsightBadge /></div>
          <div className="flex-grow h-[300px] relative"><BrowserDistribution data={browserDistributionData} /></div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
