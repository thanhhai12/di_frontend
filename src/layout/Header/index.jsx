import { useMemo, useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import { Button } from "primereact/button";
import { Avatar } from "primereact/avatar";
import { Divider } from "primereact/divider";
import { Tooltip } from "primereact/tooltip";
import { InputText } from "primereact/inputtext";
const FE_VERSION = import.meta.env.VITE_FE_VERSION;
const DATE_VERSION = import.meta.env.VITE_DATE_VERSION;

// import SearchModal from '../lib/ModalSearch';
// import Notifications from '../lib/DropdownNotifications';
// import Help from '../lib/DropdownHelp';
// import ThemeToggle from '../lib/ThemeToggle';
import UserMenu from "./DropdownProfile";
import AppSelector from "./AppSelector";
import logo from "../../images/logo.png";

function Header({ showProjectSelector, sidebarOpen = false, setSidebarOpen = () => {}, variant = "default" }) {
  const location = useLocation();
  const hideAppSelector = useMemo(() => {
    if (!showProjectSelector) return true
    const hideOn = ["/projects", "/admin", "/project-list", "/overview"]
    for (const path of hideOn) {
      if (location.pathname.includes(path)) {
        return true
      }
    }
  }, [location.pathname]);
  
  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 z-[99999] shadow-sm">
      <div className="px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Header: Left side */}
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="flex items-center">
              <NavLink to="/project-list" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <img src={logo} alt="Logo" className="h-12 w-auto" />
              </NavLink>
            </div>

            {/* Game Selector - only show if not on project-list page */}
            {!hideAppSelector && (
              <div className="md:block">
                <AppSelector />
              </div>
            )}
          </div>{" "}
          {/* Header: Right side */}
          <div className="flex items-center gap-2">
            {/* New version and Feedback links */}
            <div className="flex flex-col items-end mr-2 text-xs text-gray-800 dark:text-gray-300">
              <a href="https://docs.google.com/spreadsheets/d/1L23BiKP0hM2u8tWffx8GXCFragsyh-ACaYgnYiDzAWc/edit?gid=0#gid=0" className="hover:underline" target="_blank" rel="noopener noreferrer">
                New version: {FE_VERSION} at: {DATE_VERSION}
              </a>
              <a href="https://docs.google.com/spreadsheets/d/1L23BiKP0hM2u8tWffx8GXCFragsyh-ACaYgnYiDzAWc/edit?gid=1413114441#gid=1413114441" className="hover:underline" target="_blank" rel="noopener noreferrer">
                Give feedbacks
              </a>
            </div>
            {/* Divider */}
            <Divider layout="vertical" className="h-6 mx-1" />
            {/* User Menu */}
            <UserMenu align="right" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
