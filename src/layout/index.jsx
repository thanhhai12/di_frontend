import React, { useState } from "react";
import Header from "./Header";
import Tabs from "./Tabs";
import { Outlet, useLocation } from "react-router-dom";

function GeneralLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Hide Tabs on /project-list
  const hideTabs = ["/project-list", "/overview"].includes(location.pathname);

  return (
    <>
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      {!hideTabs && <Tabs />}{" "}
      <div className={`main-content ${hideTabs ? "pt-16" : "pt-[112px]"}`}>
        <Outlet />
      </div>
    </>
  );
}

export default GeneralLayout;
