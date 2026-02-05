import React, { useState } from "react";
import { FiTool } from "react-icons/fi";
import {
  MdOutlineInventory,
} from "react-icons/md";
import { TbUserSquare } from "react-icons/tb";
import { IoSyncSharp as SyncIcon } from "react-icons/io5";
import { BsBox as ManageProductsIcon } from "react-icons/bs";
import { HiOutlineFolder as ManageCategoryIcon } from "react-icons/hi2";
import { TbUserStar as UserStarIcon } from "react-icons/tb";
import { HiOutlineSquares2X2 as AppearanceThemeIcon } from "react-icons/hi2";
import { PiUsersThreeLight } from "react-icons/pi";
import { HiOutlineLogout } from "react-icons/hi";
import { TbPresentationAnalytics } from "react-icons/tb";
import { PiTarget } from "react-icons/pi";
import { HiOutlineMap } from "react-icons/hi2";
import { GiImpactPoint } from "react-icons/gi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const navItems = [
  // {
  //   id: "dashboard",
  //   name: "Dashboard",
  //   icon: HiOutlineServer,
  //   path: "/dashboard",
  // },
  // { id: "analytics", name: "Analytics", icon: FiTool, path: "/analytics" },
  {
    id: "charts",
    name: "Analytics",
    icon: FiTool,
    path: "/charts",
    children: [
      {
        id: "overview",
        name: "Overview",
        icon: TbPresentationAnalytics,
        path: "/charts/overview",
      },
      {
        id: "intent",
        name: "Intent",
        icon: PiTarget,
        path: "/charts/intent",
      },
      {
        id: "journey",
        name: "Journey",
        icon: HiOutlineMap,
        path: "/charts/journey",
      },
      {
        id: "impact",
        name: "Impact",
        icon: GiImpactPoint,
        path: "/charts/impact",
      },
    ],
  },
  {
    id: "clients",
    name: "Clients",
    icon: TbUserSquare,
    path: "/clients",
    children: [
      {
        id: "clients",
        name: "Manage Clients",
        icon: PiUsersThreeLight,
        path: "/clients",
      },
    ],
  },
  {
    id: "manage-catalog",
    name: "Manage Catalog",
    icon: MdOutlineInventory,
    path: "/manage-catalog",
    children: [
      {
        id: "sync",
        name: "Sync",
        icon: SyncIcon,
        path: "/manage-catalog/sync",
      },
      {
        id: "manage_category",
        name: "Manage Category",
        icon: ManageCategoryIcon,
        path: "/manage-catalog/manage-category",
      },
      {
        id: "manage_products",
        name: "Manage Products",
        icon: ManageProductsIcon,
        path: "/manage-catalog/manage-products",
      },
    ],
  },
  {
    id: "manage-experience",
    name: "Manage Experience",
    icon: UserStarIcon,
    path: "/manage-experience",
    children: [
      {
        id: "appearance-theme",
        name: "Appearance & Theme",
        icon: AppearanceThemeIcon,
        path: "/manage-experience/appearance-theme",
      },
      // {
      //   id: "assisted-knowledge",
      //   name: "Assisted Knowledge",
      //   icon: AssistedKnowledgeIcon,
      //   path: "/manage-experience/assisted-knowledge",
      // },
    ],
  },
  // { id: "setup", name: "Setup", icon: CiSettings, path: "/setup" },
  // { id: "admin", name: "Admin", icon: LuSquareUserRound, path: "/admin" },
];

export default function Sidebar({ collapsed, toggleSidebar }) {
  const [hovering, setHovering] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Initialize expanded menus with currently active children
  const [expandedMenus, setExpandedMenus] = useState(() => {
    const initialExpanded = {};
    navItems.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some(
          (child) => location.pathname === child.path || location.pathname.startsWith(child.path + "/")
        );
        if (hasActiveChild) {
          initialExpanded[item.id] = true;
        }
      }
    });
    return initialExpanded;
  });

  // Determine if sidebar should be expanded
  const isExpanded = !collapsed || hovering;

  // Check if any child of a menu item is active (including nested routes)
  const isAnyChildActive = (item) => {
    if (!item.children) return false;
    return item.children.some(
      (child) => location.pathname === child.path || location.pathname.startsWith(child.path + "/")
    );
  };

  // Check if a specific child is active (including nested routes)
  const isChildActive = (childPath) => {
    return location.pathname === childPath || location.pathname.startsWith(childPath + "/");
  };

  const toggleMenu = (menuId) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  // Helper function to render icon (handles both React components and image URLs)
  const renderIcon = (Icon, className) => {
    // Check if it's a string (image URL) or a React component
    if (typeof Icon === 'string') {
      return <img src={Icon} alt="" className={className} />;
    }
    // Handle case where image import might be an object with default property
    if (Icon && typeof Icon === 'object' && Icon.default) {
      return <img src={Icon.default} alt="" className={className} />;
    }
    // It's a React component
    return <Icon className={className} />;
  };

  return (
    <div
      className={`w-[300px] max-w-[300px] bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <nav className="flex-1 pt-4 overflow-hidden px-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.id}>
              {item.children ? (
                <div
                  className={
                    isAnyChildActive(item) ? "bg-[#3D4344] rounded-lg overflow-hidden" : "bg-[#F9F9F9] rounded-lg"
                  }
                >
                  <button
                    onClick={() => toggleMenu(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-2 py-3 text-sm font-medium ${
                      location.pathname.startsWith(item.path) ||
                      isAnyChildActive(item)
                        ? "bg-[#595C5C00] text-white"
                        : "text-gray-500 hover:bg-gray-100 transition-colors duration-300 rounded-lg"
                    }`}
                    title={!isExpanded ? item.name : ""}
                  >
                    <div className="flex items-center">
                      {renderIcon(item.icon, `h-5 w-5 ${isExpanded ? "mr-3" : "mx-auto"}`)}
                      {isExpanded && (
                        <span className="transition-opacity duration-300">
                          {item.name}
                        </span>
                      )}
                    </div>
                    {isExpanded && (
                      <svg
                        className={`w-4 h-4 transition-transform duration-200 ${
                          expandedMenus[item.id] ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    )}
                  </button>
                  {isExpanded && expandedMenus[item.id] && (
                    <ul
                      className={`mt-1 space-y-1 px-[14px] ${
                        isAnyChildActive(item) ? "bg-[#3D4344] pb-2" : ""
                      }`}
                    >
                      {item.children.map((child, index) => (
                        <li key={child.id}>
                          <Link
                            to={child.path}
                            className={`flex items-center pl-7 pr-4 py-3 text-sm ${
                              index === item.children.length - 1 ? "rounded-br-lg" : "rounded-lg"
                            } ${
                              isChildActive(child.path)
                                ? "bg-[#595C5C] text-white"
                                : isAnyChildActive(item)
                                ? "text-[#FFFFFF] hover:bg-[#595C5C] transition-colors duration-300"
                                : "text-[#9197B3] hover:bg-gray-100 transition-colors duration-300"
                            }`}
                          >
                            {renderIcon(child.icon, "h-4 w-4 mr-3")}
                            <span>{child.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  to={item.path}
                  className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg ${
                    location.pathname.startsWith(item.path)
                      ? "bg-gray-800 text-white"
                      : "text-gray-500 hover:bg-gray-100 transition-colors duration-300"
                  } `}
                  title={!isExpanded ? item.name : ""}
                >
                  {renderIcon(item.icon, `h-5 w-5 ${isExpanded ? "mr-3" : "mx-auto"}`)}
                  {isExpanded && (
                    <span className="transition-opacity duration-300">
                      {item.name}
                    </span>
                  )}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Profile Section */}
      <div className="p-4 border-t border-gray-200 relative">
        <div
          className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 rounded-lg p-2 transition-colors"
          onClick={() => setShowProfileMenu(!showProfileMenu)}
        >
          {/* Profile Picture */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {admin?.name?.charAt(0).toUpperCase() || "A"}
            </span>
          </div>

          {/* Profile Info */}
          {isExpanded && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {admin?.name || "Admin"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {admin?.email || "admin@mprompto.in"}
              </p>
            </div>
          )}

          {/* Dropdown Icon */}
          {isExpanded && (
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                showProfileMenu ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          )}
        </div>

        {/* Profile Dropdown Menu */}
        {isExpanded && showProfileMenu && (
          <div className="absolute bottom-16 left-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <button
              onClick={async () => {
                await logout();
                navigate("/login");
              }}
              className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <HiOutlineLogout className="h-4 w-4 mr-3" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
