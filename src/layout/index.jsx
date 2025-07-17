import { useState, useEffect } from "react";
import Header from "./Header";
import Tabs from "./Tabs";
import { Outlet, useLocation } from "react-router-dom";

function GeneralLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Hide Tabs on /project-list
  const hideTabs = ["/project-list", "/overview"].includes(location.pathname);

  // useEffect(() => {
  //   const fetchFilterValues = async () => {
  //     try {
  //       setFetchingFilters(true);
  //       const base_url = window.env.API_URL;
  //       let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`
  //       url_builder += `?project_id=${selectedGame?.id}`;
  //       const response = await fetch(url_builder);
  //       if (response.ok) {
  //         const data = await response.json();
  //         setFilters(data);
  //       } else {
  //         const errorData = await response.json();
  //         setError(errorData);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching projects:", error);
  //     }
  //   };

  //   if (selectedGame) {
  //     fetchFilterValues()
  //   }
  // }, [selectedGame]);

  return (
    <>
      <Header
        showProjectSelector={true}
        sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      {!hideTabs && <Tabs />}{" "}
      <div className={`main-content ${hideTabs ? "pt-16" : "pt-[112px]"}`}>
        <Outlet />
      </div>
    </>
  );
}

export default GeneralLayout;
