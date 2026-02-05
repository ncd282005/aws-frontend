import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import Overview from './components/Overview';
import Intent from './components/Intent';
import Journey from './components/Journey';
import Impact from './components/Impact';

const ComingSoon = ({ title }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 flex flex-col items-center justify-center text-center">
    <h2 className="text-xl font-bold text-gray-800 mb-2">{title}</h2>
    <p className="text-sm text-gray-500">Charts coming soon...</p>
  </div>
);

const Analytics = () => {
  const location = useLocation();
  const environment = process.env.NODE_ENV;

  if (environment === "development" || environment === "production" || !environment) {
    return <ComingSoon title="Coming Soon" />;
  }

  // Determine which component to render based on the route
  if (location.pathname === '/charts/overview') {
    return (
      <div className="w-full h-full overflow-auto bg-gray-50">
        <Overview />
      </div>
    );
  }
  if (location.pathname === '/charts/intent') {
    return (
      <div className="w-full h-full overflow-auto bg-gray-50">
        <Intent />
      </div>
    );
  }
  if (location.pathname === '/charts/journey') {
    return (
      <div className="w-full h-full overflow-auto bg-gray-50">
        <Journey />
      </div>
    );
  }
  if (location.pathname === '/charts/impact') {
    return (
      <div className="w-full h-full overflow-auto bg-gray-50">
        <Impact />
      </div>
    );
  }
  // Default redirect to overview if route doesn't match
  return <Navigate to="/charts/overview" replace />;
};

export default Analytics;
