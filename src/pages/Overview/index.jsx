import React, { useState, useEffect } from 'react';
import Overview from '../../components/Overview';
import { useNavigate } from "react-router-dom";

function OverviewPage() {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = "Overview";
  }, []);

  return (
    <div className="flex w-full">
      {/* Content area */}
      <div className="relative flex flex-col flex-1 pt-4">
        {/* Content */}
        <Overview />

      </div>
    </div>
  );
}

export default OverviewPage;