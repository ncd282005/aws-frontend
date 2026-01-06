import React, { useState, useEffect } from "react";
import { CiSearch as Search } from "react-icons/ci";
import { RiMenu2Fill } from "react-icons/ri";
import Sidebar from "../Sidebar/Sidebar";
import ClientSelector from "../ClientSelector/ClientSelector";
import { useClient } from "../../contexts/ClientContext";

export default function Layout({ children, activeTab, setActiveTab }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const { selectedClient } = useClient();

  // Reset logo error when selectedClient changes
  useEffect(() => {
    setLogoError(false);
  }, [selectedClient?.logoUrl]);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="flex flex-col h-full w-full">
      <header className="border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleSidebar}
              className="p-1 bg-transparent hover:bg-gray-100 transition-colors"
              aria-label="Toggle sidebar"
            >
              <RiMenu2Fill className="h-5 w-5" />
            </button>
            <img 
              src="https://cdn.mprompto.in/images/mprompto-logo.svg" 
              alt="mprompto logo" 
              className="h-6 sm:h-8"
            />
            <ClientSelector />
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            {selectedClient?.logoUrl && !logoError && (
              <img 
                src={selectedClient.logoUrl} 
                alt={`${selectedClient.displayName} logo`} 
                className="h-10 w-10 sm:h-12 sm:w-28 object-contain"
                onError={() => setLogoError(true)}
              />
            )}
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F6F8FF] rounded-full flex items-center justify-center text-white font-bold p-1">
              <img src="/logo.png" alt="Logo" className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>
      </header>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          toggleSidebar={toggleSidebar}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        <main className="flex-1 min-w-0 overflow-y-auto p-4 bg-gray-50">{children}</main>
      </div>
    </div>
  );
}
