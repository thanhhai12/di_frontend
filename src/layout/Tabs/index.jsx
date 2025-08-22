import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { NavLink } from "react-router-dom";
// import ExperimentSelector from "./ExperimentSelector";
// import TicketSelector from "./TicketSelector";
import { useSelector } from "react-redux";
import "./tabs.css";

const Tabs = () => {
  const location = useLocation();
  const { pathname } = location;
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isTabsVisible, setIsTabsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const selectedGame = useSelector((state) => state.game.selectedGame); // Scroll handler for auto-hide functionality with throttling
  const userProfile = useSelector((state) => state.user.userProfile);
  const [navItems, setNavItems] = useState([]);

  const handleScroll = () => {
    if (!ticking.current) {
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const scrollDirection = currentScrollY > lastScrollY.current ? "down" : "up";

        // Show tabs when scrolling up, at the top, or scrolling direction changes
        if (scrollDirection === "up" || currentScrollY <= 50) {
          setIsTabsVisible(true);
        }
        // Hide tabs when scrolling down past threshold
        else if (scrollDirection === "down" && currentScrollY > 150) {
          setIsTabsVisible(false);
          // Close any open dropdowns when tabs are hidden
          setHoveredItem(null);
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });
      ticking.current = true;
    }
  };

  // Add scroll event listener
  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Reset tabs visibility when route changes
  useEffect(() => {
    setIsTabsVisible(true);
    lastScrollY.current = 0;
  }, [pathname]);

  useEffect(() => {
    const navItems = [];
    let configItem = null;
    let settingsItem = null;
    const isAdmin = userProfile?.role == "Administrator";
    const permissions = userProfile?.permissions || {};

    // Helper function to check if user has access to a page
    const hasPageAccess = (pageCode, requiredRole = "viewer") => {
      const userRole = permissions[pageCode];
      if (!userRole) return false;

      // Role hierarchy (higher index = higher permission)
      const roleHierarchy = ["guest", "viewer", "curate", "editor", "admin"];
      const userRoleIndex = roleHierarchy.indexOf(userRole);
      const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);

      return userRoleIndex >= requiredRoleIndex;
    };

    if (hasPageAccess("exploration") || isAdmin) {
      navItems.push({
        to: `/${selectedGame?.app_id}/exploration`,
        glow: "/exploration",
        label: "Exploration",
      });
    }
    if (hasPageAccess("user_persona") || isAdmin) {
      navItems.push({
        to: `/${selectedGame?.app_id}/user-persona`,
        glow: "/user-persona",
        label: "Users Persona",
      });
    }
    const abTestSubItems = [];
    if (hasPageAccess("ab_experiments") || isAdmin) {
      abTestSubItems.push({
        to: `/${selectedGame?.app_id}/ab-test-experiments`,
        label: "Experiments",
      });
    }
    if (hasPageAccess("ab_custom") || isAdmin) {
      abTestSubItems.push({
        to: `/${selectedGame?.app_id}/ab-test-advanced-analysis`,
        label: "Advanced analysis",
      });
    }
    if (abTestSubItems.length > 0) {
      navItems.push({
        glow: "/ab-test",
        label: "A/B Testing",
        subItems: abTestSubItems,
      });
    }
    if (hasPageAccess("project_management") || isAdmin) {
      configItem = {
        glow: "/config",
        label: "Configuration",
        icon: "pi pi-sliders-h",
        subItems: [{ to: `/${selectedGame?.app_id}/config-custom-events`, label: "Metric management" }],
      };
    }
    if (hasPageAccess("settings") || isAdmin) {
      settingsItem = {
        to: `/${selectedGame?.app_id}/settings`,
        glow: "/settings",
        label: "Settings",
        icon: "pi pi-cog",
      };
    }
    setNavItems([navItems, configItem, settingsItem].flat().filter(Boolean));
  }, [userProfile]);

  const visible = !["/login", "/invitation"].includes(pathname);

  if (!visible) return null;
  return (
    <>
      <div
        className={`fixed top-16 left-0 right-0 z-30 bg-blue-500 shadow-sm transition-transform duration-300 ease-in-out ${
          isTabsVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-0">
            {/* Render all navItems except Configuration */}
            {navItems
              .filter((item) => item.label !== "Settings" && item.label !== "Configuration")
              .map((item, idx, arr) => {
                // Insert selectors right after A/B Testing tab
                const isAbTestTab = item.label === "A/B Testing";
                return (
                  <React.Fragment key={item.label}>
                    <div
                      className="relative tab-item"
                      onMouseEnter={() => setHoveredItem(item.label)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <NavLink to={item.to} className="block">
                        <div
                          className={`px-6 ${
                            pathname.includes(item.glow) ? "py-1.5" : "py-3"
                          } text-sm font-medium transition-all duration-50 border-b-2 
                ${
                  pathname.includes(item.glow)
                    ? "bg-white rounded-lg text-blue-500 border-white shadow"
                    : "text-blue-100 hover:text-white border-transparent"
                }
              `}
                        >
                          {item.label}
                        </div>
                      </NavLink>
                      {/* Dropdown Menu */}
                      {hoveredItem === item.label && item.subItems && (
                        <div className="absolute top-full left-0 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                          {item.subItems.map((subItem) => (
                            <NavLink
                              key={subItem.label}
                              to={subItem.to}
                              className="block px-4 py-2 text-gray-800 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-10 text-sm"
                            >
                              {subItem.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Insert selectors immediately after A/B Testing tab
                    {isAbTestTab && (
                      <>
                        {pathname.includes("/ab-test") && (
                          <div className="rounded py-1 ml-2 p-5">
                            <ExperimentSelector />
                          </div>
                        )}
                        {pathname.includes("/ab-test-advanced-analysis/") && (
                          <div className="rounded py-1 ml-2">
                            <TicketSelector />
                          </div>
                        )}
                      </>
                    )} */}
                  </React.Fragment>
                );
              })}
          </div>

          {/* Configuration and Settings tabs on the far right */}
          <div className="flex items-center gap-x-3 tab-selectors">
            {navItems
              .filter((item) => item.label === "Configuration" || item.label === "Settings")
              .map((item) => (
                <div
                  key={item.label}
                  className="relative tab-item"
                  onMouseEnter={() => setHoveredItem(item.label)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <NavLink to={item.to} className="block">
                    <div
                      className={`px-6 ${
                        pathname.includes(item.glow) ? "py-1.5" : "py-3"
                      } text-sm font-medium transition-all duration-50 border-b-2 flex items-center gap-2
                        ${
                          pathname.includes(item.glow)
                            ? "bg-white rounded-lg text-blue-500 border-white shadow"
                            : "text-blue-100 hover:text-white border-transparent"
                        }
                      `}
                    >
                      {item.icon && <i className={`${item.icon} text-base`} />}
                      {item.label}
                    </div>
                  </NavLink>
                  {/* Dropdown Menu */}
                  {hoveredItem === item.label && item.subItems && item.subItems.length > 0 && (
                    <div className="absolute top-full left-0 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                      {item.subItems.map((subItem) => (
                        <NavLink
                          key={subItem.label}
                          to={subItem.to}
                          className="block px-4 py-2 text-gray-800 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-10 text-sm"
                        >
                          {subItem.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Tabs;
