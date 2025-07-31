import React, { useState, useEffect } from 'react'
import TimelineAnalysisChart from '../../../components/Exploration/TimelineAnalysis';

function TimelineAnalysisPage() {
  useEffect(() => {
    document.title = "Timeline Analysis";
  }, []);

  return (
    <div className="flex">
      <div className="relative flex flex-col flex-1">

        <TimelineAnalysisChart />
      </div>
    </div>
  );
}

export default TimelineAnalysisPage;