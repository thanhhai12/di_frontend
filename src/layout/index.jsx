import { useState } from "react";
import Header from "./Header";
import Tabs from "./Tabs";
import { Outlet, useLocation } from "react-router-dom";

function GeneralLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        showProjectSelector={true}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <Tabs />
      <main className="flex-1 pt-[80px] md:pt-[96px] lg:pt-[100px]">
        <Outlet />
      </main>
    </div>
  );
}

export default GeneralLayout;