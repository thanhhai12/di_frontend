import React, { useState, useEffect } from 'react'
import FunnelTicketList from '../../components/Exploration/Funnel';
import { Outlet } from 'react-router-dom';

function FunnelListPage() {
  useEffect(() => {
    document.title = "Funnel";
  }, []);

  return (
    <div className="p-6">
      <FunnelTicketList />
      <Outlet />
    </div>
  );
}

export default FunnelListPage;