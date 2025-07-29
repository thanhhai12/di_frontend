import React, { useState, useEffect } from 'react'
import DynamicTable from '../../../components/Exploration/DynamicTable';

function DynamicTablePage() {
  useEffect(() => {
    document.title = "Dynamic Table";
  }, []);

  return (
    <div className="flex">
      <div className="relative flex flex-col flex-1">

        <DynamicTable />
      </div>
    </div>
  );
}

export default DynamicTablePage;