import React, { useEffect } from 'react';
import {
  Routes,
  Route,
  useLocation
} from 'react-router-dom';

import './css/style.css';

import './lib/charts/ChartjsConfig';

// Import pages
import Dashboard from './pages/Dashboard';
import ProjectList from './pages/ProjectList';
import CustomReport from './pages/CustomReport';
import CustomReportItem from './pages/CustomReport/ItemView';
import AbTestOverview from './pages/AbTestOverview';
import BlankPage from './pages/Blank';
import Header from './layout/Header';
import Tabs from './layout/Tabs';
import AbTestItemOverviewPage from './pages/AbTestOverview/ItemOverview';

function App() {

  const location = useLocation();

  useEffect(() => {
    document.querySelector('html').style.scrollBehavior = 'auto'
    window.scroll({ top: 0 })
    document.querySelector('html').style.scrollBehavior = ''
  }, [location.pathname]); // triggered on route change

  return (
    <>
      <Header />
      <div className='h-[70px]'></div>
      <Tabs />
      <Routes>
        <Route exact path="/" element={<BlankPage />} />
        <Route exact path="/project-list" element={<ProjectList />} />


        <Route exact path="/ab-test-overview" element={<AbTestOverview />} />
        <Route path="/ab-test-overview/:id" element={<AbTestItemOverviewPage />} />
        <Route exact path="/ab-test-custom-report" element={<CustomReport />} />
        <Route path="/ab-test-custom-report/:id" element={<CustomReportItem />} />
      </Routes>
    </>
  );
}

export default App;
