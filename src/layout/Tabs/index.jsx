import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { NavLink } from "react-router-dom";
import ExperimentSelector from "./ExperimentSelector";
import TicketSelector from "./TicketSelector";
import { useSelector } from "react-redux";
import './tabs.css'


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
    const navItems = [
    ];
    const isAdmin = userProfile?.role == "Administrator"
    const permissions = userProfile?.permissions || []
    if (true || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/exploration`,
          glow: "/exploration",
          label: "Exploration",
        }
      )
    }
    if (permissions.includes("v_funnel") || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/funnel`,
          glow: "/funnel",
          label: "Funnel",
        }
      )
    }
    if (permissions.includes("v_user_path") || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/user-path`,
          glow: "/user-path",
          label: "User Path",
        }
      )
    }
    if (permissions.includes("v_user_persona") || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/user-persona`,
          glow: "/user-persona",
          label: "Users Persona",
        }
      )
    }
    if (permissions.includes("v_user_flow") || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/user-flow`,
          glow: "/user-flow",
          label: "User Flow",
        }
      )
    }
    const abTestSubItems = []
    if (permissions.includes("v_ab_overview") || isAdmin) {
      abTestSubItems.push(
        { to: `/${selectedGame?.app_id}/ab-test-overview`, label: "Overview" }
      )
    }
    if (permissions.includes("v_ab_custom") || isAdmin) {
      abTestSubItems.push(
        { to: `/${selectedGame?.app_id}/ab-test-custom-report`, label: "Custom Report" }
      )
    }
    if (abTestSubItems.length > 0) {
      navItems.push(
        {
          glow: "/ab-test",
          label: "A/B tests",
          subItems: abTestSubItems
        }
      )
    }
    if (permissions.includes("v_project_mnmgt") || isAdmin) {
      navItems.push(
        {
          to: `/${selectedGame?.app_id}/config-custom-events`,
          glow: "/config",
          label: "Configuration",
          subItems: [
            { to: `/${selectedGame?.app_id}/config-custom-events`, label: "Custom events" },
          ],
        }
      )
    }
    setNavItems(navItems)
  }, [userProfile]);


  const visible = !["/login", "/invitation"].includes(pathname);

  if (!visible) return null;
  return (
    <>
      <div
        className={`fixed top-16 left-0 right-0 z-30 bg-blue-500 shadow-sm transition-transform duration-300 ease-in-out ${isTabsVisible ? "translate-y-0" : "-translate-y-full"
          }`}
      >
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-0">
            {" "}
            {navItems.map((item) => (
              <div
                key={item.label}
                className="relative tab-item"
                onMouseEnter={() => setHoveredItem(item.label)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                {" "}
                <NavLink to={item.to} className="block">
                  <div
                    className={`px-6 py-3 text-sm font-medium transition-all duration-200 border-b-2 
                ${pathname.includes(item.glow)
                        ? "text-white bg-blue-600 border-white"
                        : "text-blue-100 hover:text-white border-transparent"
                      }
              `}
                  >
                    {item.label}
                  </div>
                </NavLink>
                {/* Dropdown Menu */}
                {hoveredItem === item.label && item.subItems && (
                  <div className="absolute top-full left-0 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                    {item.subItems.map((subItem) => (
                      <NavLink
                        key={subItem.label}
                        to={subItem.to}
                        className="block px-4 py-2 text-gray-800 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 text-sm"
                      >
                        {subItem.label}
                      </NavLink>
                    ))}
                  </div>
                )}{" "}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-x-3 tab-selectors">
            {" "}
            {pathname.includes("/ab-test-custom-report/") && (
              <div className="rounded py-1">
                <TicketSelector />
              </div>
            )}
            {pathname.includes("/ab-test") && (
              <div className="rounded py-1">
                <ExperimentSelector />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Tabs;
