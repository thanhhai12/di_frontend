import { useState, useEffect } from "react";
import Header from "./Header";
import Tabs from "./Tabs";
import { Outlet, useLocation } from "react-router-dom";

function GeneralLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Header
        showProjectSelector={true}
        sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <Tabs />
      <div className={`main-content pt-[112px]`}>
        <Outlet />
      </div>
    </>
  );
}

export default GeneralLayout;
