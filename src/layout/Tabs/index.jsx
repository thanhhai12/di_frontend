import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import ExperimentSelector from './ExperimentSelector'
import TicketSelector from './TicketSelector';
import './tabs.css';
import { useSelector } from "react-redux";

const Tabs = () => {
  const location = useLocation();
  const { pathname } = location;
  const [hoveredItem, setHoveredItem] = useState(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const navItems = [
    {
      to: `/${selectedGame?.app_id}/user-path`,
      glow: "/user-path",
      label: "User Path",
    },
    {
      to: `/${selectedGame?.app_id}/user-persona`,
      glow: "/user-persona",
      label: "Users & Segments"
    },
    {
      to: `/${selectedGame?.app_id}/user-flow`,
      glow: "/user-flow",
      label: "User Flow"
    },
    {
      to: `/${selectedGame?.app_id}/ab-test-overview`,
      glow: "/ab-test",
      label: "A/B tests",
      subItems: [
        { to: `/${selectedGame?.app_id}/ab-test-overview`, label: "Overview" },
        { to: `/${selectedGame?.app_id}/ab-test-custom-report`, label: "Custom report" },
      ]
    },
  ]

  const visible = !(["/login", "/invitation"].includes(pathname))

  if (!visible) return null

  return (
    <div className='relative'>
      <div className="flex items-center gap-x-2 bg-sky-600 ml-5 mr-5 pl-5 rounded-xl p-2">
        {navItems.map((item) => (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => setHoveredItem(item.label)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <NavLink to={item.to} className="block">
              <div className={`text-white flex items-center justify-center rounded-xl
              ${pathname.includes(item.glow) ? "bg-sky-900" : ""} hover:bg-sky-900 
              transition-colors duration-200 px-4 py-2
              `}
              >
                {item.label}
              </div>
            </NavLink>

            {/* Dropdown Menu */}
            {hoveredItem === item.label && item.subItems && (
              <div className="absolute top-9 left-0 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-lg mt-1 py-2 z-50 animate-fadeIn">
                {item.subItems.map((subItem) => (
                  <NavLink
                    key={subItem.label}
                    to={subItem.to}
                    className="block px-4 py-2 text-gray-800 dark:text-white hover:bg-sky-100
                    dark:hover:bg-sky-900 transition-colors duration-200
                    "
                  >
                    {subItem.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className='ml-auto flex items-center gap-x-3 mr-3 tab-selectors'>
          {pathname.includes("/ab-test-custom-report/") && (
            <TicketSelector />
          )}
          {(pathname.includes("/ab-test-overview/") || pathname.includes("/ab-test-custom-report")) && (
            <ExperimentSelector />
          )}
        </div>

      </div>
    </div>
  );
};

export default Tabs;