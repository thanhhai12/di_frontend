import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { NavLink } from "react-router-dom";
import "./project-tabs.css";

const ProjectTabs = () => {
  const location = useLocation();
  const { pathname } = location;
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isTabsVisible, setIsTabsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Tab items
  const tabItems = [
    {
      to: "/project-list",
      glow: ["/", "/project-list"], // Support both routes
      label: "Project list",
    },
    {
      to: "/overview",
      glow: "/overview",
      label: "Overview",
    },
    {
      to: "/text2sql",
      glow: "/text2sql",
      label: "Text-2-SQL",
    },
  ];

  // Helper function to check if tab is active
  const isActiveTab = (item) => {
    if (Array.isArray(item.glow)) {
      return item.glow.includes(pathname);
    }
    return pathname.includes(item.glow);
  };

  // Scroll handler for auto-hide functionality with throttling
  const handleScroll = () => {
    if (!ticking.current) {
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const scrollDirection =
          currentScrollY > lastScrollY.current ? "down" : "up";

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

  // Only show on project-list, overview, and text2sql pages
  const visible = ["/", "/project-list", "/overview", "/text2sql"].includes(
    pathname
  );

  if (!visible) return null;

  return (
    <>
      <div
        className={`fixed top-16 left-0 right-0 z-40 bg-blue-500 shadow-sm transition-transform duration-300 ease-in-out ${
          isTabsVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-0">
            {tabItems.map((item) => (
              <div
                key={item.label}
                className="relative tab-item"
                onMouseEnter={() => setHoveredItem(item.label)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <NavLink to={item.to} className="block">
                  <div
                    className={`px-6 ${
                      isActiveTab(item) ? "py-1.5" : "py-3"
                    } text-sm font-medium transition-all duration-50 border-b-2 
                      ${
                        isActiveTab(item)
                          ? "bg-white rounded-lg text-blue-500 border-white shadow"
                          : "text-blue-100 hover:text-white border-transparent"
                      }
                    `}
                  >
                    {item.label}
                  </div>
                </NavLink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectTabs;
