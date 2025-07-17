import { useState, useEffect } from "react";
import Header from "./Header";
import { Outlet, useLocation } from "react-router-dom";

function HeaderOnly() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Header 
        showProjectSelector={false}
      sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className={`main-content pt-16`}>
        <Outlet />
      </div>
    </>
  );
}

export default HeaderOnly;
