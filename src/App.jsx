import React, { useEffect } from 'react';
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate
} from 'react-router-dom';
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile } from './action/UserProfile';


import './css/style.css';
import './css/global.css';

import './lib/charts/ChartjsConfig';

// Import pages
import Dashboard from './pages/Dashboard';
import GameList from './components/GameList';
import CustomReport from './pages/CustomReport';
import CustomReportItem from './pages/CustomReport/ItemView';
import AbTestOverview from './pages/AbTestOverview';
import BlankPage from './pages/Blank';
import Header from './layout/Header';
import Tabs from './layout/Tabs';
import AbTestItemOverviewPage from './pages/AbTestOverview/ItemOverview';
import LoginPage from './pages/Auth/Login';
import ProjectList from './pages/ProjectList/index';
import ProjectManagementList from './pages/ProjectManagement/ProjectList';
import ProjectDetail from './pages/ProjectManagement/ProjectDetail';
import InvitationPage  from './pages/Auth/Invitation';
import AdminPage from './pages/Admin';
import UserPathPage from './pages/UserPath';
import UserPersona from './pages/UserPersona';
import UserPersonaDetailPage from './pages/UserPersona/UserDetail';
 
function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const onLaunchNotLoggedIn = () => {
    const guestViews = [
      '/login',
      '/invitation',
    ];
    if (guestViews.includes(location.pathname)) {
      return;
    } else {
      navigate('/login');
    }
  }

  useEffect(() => {
    const fetchAccountInfo = async () => {
      try {
        const token = localStorage.getItem("userToken")
        if (!token) {
          onLaunchNotLoggedIn()
        }
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/auth/me/`
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`
          }
        });
        const data = await response.json();
        if (!response.ok) {
          onLaunchNotLoggedIn()
          return;
        } else {
          dispatch(setUserProfile(data))
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchAccountInfo();
  }, []);

  return (
    <>
      <Header />
      <div className='h-[70px]'></div>
      <Tabs />
      <Routes>
        <Route exact path="/" element={<BlankPage />} />

        <Route exact path="/login" element={<LoginPage />} />
        <Route exact path="/invitation" element={<InvitationPage />} />

        <Route exact path="/admin" element={<AdminPage />} />

        <Route exact path="/project-list" element={<ProjectList />} />
        <Route exact path="/projects" element={<Navigate to="/projects/list" replace />} />
        <Route exact path="/projects/list" element={<ProjectManagementList />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        {/* <Route path="/projects/:id/edit" element={<ProjectForm />} /> */}

        <Route exact path="/user-path" element={<UserPathPage />} />

        <Route exact path="/user-persona" element={<UserPersona />} />
        <Route path="/user-persona/detail" element={<UserPersonaDetailPage />} />

        <Route exact path="/ab-test-overview" element={<AbTestOverview />} />
        <Route path="/ab-test-overview/:id" element={<AbTestItemOverviewPage />} />
        <Route exact path="/ab-test-custom-report" element={<CustomReport />} />
        <Route path="/ab-test-custom-report/:id" element={<CustomReportItem />} />
      </Routes>
    </>
  );
}

export default App;
