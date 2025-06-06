import React from 'react';
import CustomMetricReportStatus from '../../components/AbTestTicket/CustomMetricReportStatus';
import { Card } from 'primereact/card';

const CustomMetricStatus = () => {
  return (
    <div className="p-4">
      <Card className="shadow-none border-none">
        <CustomMetricReportStatus />
      </Card>
    </div>
  );
};

export default CustomMetricStatus; 