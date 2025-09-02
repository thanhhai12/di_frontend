import React, { useEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile } from "./action/UserProfile";

import "./css/style.css";
import "./css/global.css";
import "primeicons/primeicons.css";

// Import pages
import CustomReport from "./pages/CustomReport";
import CustomEventMngmtPage from "./pages/CustomEventMngmt";
import CustomReportItem from "./pages/CustomReport/ItemView";
import IntegrationStatusPage from "./pages/IntegrationStatus";
import ExperimentTicketPage from "./pages/AbTestOverview/ExperimentTicket";
import BlankPage from "./pages/Blank";
import AbTestItemOverviewPage from "./pages/AbTestOverview/ItemOverview";
import ExperimentConfig from "./pages/AbTestOverview/ExperimentConfig";
import LoginPage from "./pages/Auth/Login";
import ProjectListPage from "./pages/ProjectList/index";
import ProjectManagementPage from "./pages/ProjectManagement";
import InvitationPage from "./pages/Auth/Invitation";
import AdminPage from "./pages/Admin";
import UserPathPage from "./pages/UserPath";
import UserPersona from "./pages/UserPersona";
import UserPersonaDetailPage from "./pages/UserPersona/UserDetail";
import GeneralLayout from "./layout";
import ContactAdminPage from "./pages/Blank/ContactAdmin";
import GoogleAuthCallback from "./components/GoogleLogin/GoogleAuthCallback";
import ProjectDetailPage from "./pages/Blank/ProjectDetail";
import UserGroupPage from "./pages/Admin/Groups";
import AdminGroupDetailPage from "./pages/Admin/Groups/GroupDetail";
import OverviewPage from "./pages/Overview";
import FunnelChartPage from "./pages/Funnel/FunnelDetail";
import FunnelListPage from "./pages/Funnel";
import HeaderOnly from "./layout/HeaderOnly";
import MetabaseDashboardPage from "./pages/Metabase";
import MetabaseDashboardEmbedPage from "./pages/Metabase/MetabaseEmbed";
import { setFilters, clearFilters } from "./action/FilterSelect";
import ExplorationListPage from "./pages/Exploration";
import DynamicTablePage from "./pages/Exploration/DynamicTable";
import UserFlowDetail2 from "./components/Exploration/UserFlow";
import FTUEAnalysisChart from "./components/Exploration/FTUEAnalysis";
import TimelineAnalysisPage from "./pages/Exploration/TimelineAnalysis";
import Text2SQLPage from "./pages/Text2SQL";

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const guestViews = ["/login", "/invitation"];
  const selectedGame = useSelector((state) => state.game.selectedGame);

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        dispatch(clearFilters());
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`;
        url_builder += `?project_id=${selectedGame?.id}`;
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          headers: token ? { Authorization: `Token ${token}` } : {},
        });
        if (response.ok) {
          const data = await response.json();
          dispatch(setFilters(data));
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error("Error fetching filters:", error);
      }
    };

    if (selectedGame) {
      fetchFilterValues();
    }
  }, [selectedGame]);

  const onLaunchNotLoggedIn = () => {
    if (guestViews.includes(location.pathname)) {
      return;
    } else {
      navigate("/login");
    }
  };

  useEffect(() => {
    const fetchAccountInfo = async () => {
      try {
        const token = localStorage.getItem("userToken");
        if (!token) {
          onLaunchNotLoggedIn();
        }
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/auth/me/`;
        const response = await fetch(url_builder, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          dispatch(setUserProfile(data));
          // if (data.role == "Guest") {
          //   navigate('/lack-permissions');
          // }
        } else {
          onLaunchNotLoggedIn();
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    if ("/google-callback" != location.pathname) {
      fetchAccountInfo();
    }
  }, []);

  return (
    <>
      <Routes>
        <Route exact path="/login" element={<LoginPage />} />
        <Route exact path="/invitation" element={<InvitationPage />} />
        <Route exact path="/lack-permissions" element={<ContactAdminPage />} />
        <Route exact path="/google-callback" element={<GoogleAuthCallback />} />

        <Route path="/" element={<HeaderOnly />}>
          <Route index element={<ProjectListPage />} />

          <Route path="metabase-dashboard" element={<MetabaseDashboardPage />}>
            <Route path=":id" element={<MetabaseDashboardEmbedPage />} />
          </Route>

          <Route exact path="overview" element={<OverviewPage />} />
          {/* Admin Routes */}
          <Route path="admin/*" element={<AdminPage />} />

          {/* Project List Route */}
          <Route exact path="project-list" element={<ProjectListPage />} />

          {/* Project Management Routes */}
          <Route path="projects/*" element={<ProjectManagementPage />} />

          {/* Text to SQL Route */}
          <Route path="text2sql" element={<Text2SQLPage />} />
        </Route>

        <Route path="/:projectId" element={<GeneralLayout />}>
          {/* Custom Metrics List Route */}
          <Route
            path="config-custom-events"
            element={<CustomEventMngmtPage />}
          />

          <Route index element={<BlankPage />} />
          <Route path="settings" element={<BlankPage />} />

          <Route path="exploration" element={<ExplorationListPage />}>
            <Route index element={<></>} />
            <Route path="dynamictable/:id" element={<DynamicTablePage />} />
            <Route path="funnel/:id" element={<FunnelChartPage />} />
            <Route path="user-flow/:id" element={<UserFlowDetail2 />} />
            <Route path="ftue-analysis/:id" element={<FTUEAnalysisChart />} />
            <Route
              path="timeline-analysis/:id"
              element={<TimelineAnalysisPage />}
            />
          </Route>

          <Route path="funnel" element={<FunnelListPage />}>
            <Route index element={<></>} />
            <Route path=":id" element={<FunnelChartPage />} />
          </Route>

          <Route exact path="user-path" element={<UserPathPage />} />
          <Route path="user-persona" element={<UserPersona />}>
            <Route index element={<></>} />
            <Route path="detail" element={<UserPersonaDetailPage />} />
          </Route>
          <Route path="ab-test-experiments" element={<ExperimentTicketPage />}>
            <Route index element={<></>} />
            <Route path=":id" element={<AbTestItemOverviewPage />} />
          </Route>
          <Route
            path="ab-test/experiment-config/:id"
            element={<ExperimentConfig />}
          />
          <Route path="ab-test-advanced-analysis" element={<CustomReport />}>
            <Route index element={<></>} />
            <Route path=":id" element={<CustomReportItem />} />
          </Route>
          <Route
            path="ab-test/custom-metrics"
            element={<CustomEventMngmtPage />}
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
