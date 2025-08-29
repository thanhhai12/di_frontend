import { useState, useEffect } from "react";
import Header from "./Header";
import ProjectTabs from "./ProjectTabs";
import { Outlet, useLocation } from "react-router-dom";

function HeaderOnly() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Show ProjectTabs on /, /project-list and /overview pages
  const showProjectTabs = ["/", "/project-list", "/overview", "/text2sql"].includes(location.pathname);

  return (
    <>
      <Header 
        showProjectSelector={false}
      sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      {showProjectTabs && <ProjectTabs />}
      <div className={`main-content ${showProjectTabs ? "pt-[100px]" : "pt-16"}`}>
        <Outlet />
      </div>
    </>
  );
}

export default HeaderOnly;
