import React from 'react';
import { Badge } from 'primereact/badge';

/**
 * Project Status Component - SRP: Only displays project status
 */
const ProjectStatus = ({ status, size = 'normal' }) => {
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return { severity: 'success', label: 'Active' };
      case 'inactive':
        return { severity: 'secondary', label: 'Inactive' };
      case 'archived':
        return { severity: 'warning', label: 'Archived' };
      case 'deleted':
        return { severity: 'danger', label: 'Deleted' };
      default:
        return { severity: 'info', label: status || 'Unknown' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Badge
      value={config.label}
      severity={config.severity}
      size={size}
    />
  );
};

export default ProjectStatus;
