import React, { useState, useEffect } from 'react'
import ExplorationTicketList from '../../components/Exploration/index.jsx';
import { Outlet } from 'react-router-dom';

function ExplorationListPage() {
  useEffect(() => {
    document.title = "Exploration";
  }, []);

  return (
    <div className="p-6">
      <ExplorationTicketList />
      <Outlet />
    </div>
  );
}

export default ExplorationListPage;