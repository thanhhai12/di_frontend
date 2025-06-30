import React, { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import { Button } from "primereact/button";
import { Avatar } from "primereact/avatar";
import { Divider } from "primereact/divider";
import { Tooltip } from "primereact/tooltip";
import { InputText } from "primereact/inputtext";

// import SearchModal from '../lib/ModalSearch';
// import Notifications from '../lib/DropdownNotifications';
// import Help from '../lib/DropdownHelp';
// import ThemeToggle from '../lib/ThemeToggle';
import UserMenu from "./DropdownProfile";
import AppSelector from "./AppSelector";
import logo from "../../images/Logo.png";

function Header({ sidebarOpen = false, setSidebarOpen = () => {}, variant = "default" }) {
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const location = useLocation();
  const hideAppSelector = ["/projects", "/admin"].includes(location.pathname);  
  
  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 z-40 shadow-sm">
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
