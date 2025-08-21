import React from 'react';
import { Button } from 'primereact/button';

/**
 * Project Actions Component - SRP: Only handles project action buttons
 */
const ProjectActions = ({ 
  project, 
  onEdit, 
  onDelete, 
  onDuplicate, 
  onViewMetrics,
  disabled = false 
}) => {
  return (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        size="small"
        severity="secondary"
        tooltip="Edit Project"
        tooltipOptions={{ position: 'top' }}
        onClick={() => onEdit?.(project)}
        disabled={disabled}
      />
      <Button
        icon="pi pi-chart-line"
        size="small"
        severity="info"
        tooltip="View Metrics"
        tooltipOptions={{ position: 'top' }}
        onClick={() => onViewMetrics?.(project)}
        disabled={disabled}
      />
      <Button
        icon="pi pi-copy"
        size="small"
        severity="help"
        tooltip="Duplicate Project"
        tooltipOptions={{ position: 'top' }}
        onClick={() => onDuplicate?.(project)}
        disabled={disabled}
      />
      <Button
        icon="pi pi-trash"
        size="small"
        severity="danger"
        tooltip="Delete Project"
        tooltipOptions={{ position: 'top' }}
        onClick={() => onDelete?.(project)}
        disabled={disabled}
      />
    </div>
  );
};

export default ProjectActions;
