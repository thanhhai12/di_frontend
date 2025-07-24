import React, { useState, useEffect } from 'react'
import FunnelChart from '../../../components/Funnel/FunnelDetail';

function FunnelChartPage() {
  useEffect(() => {
    document.title = "Funnel";
  }, []);

  return (
    <div className="flex">
      <div className="relative flex flex-col flex-1">

        <FunnelChart />
      </div>
    </div>
  );
}

export default FunnelChartPage;