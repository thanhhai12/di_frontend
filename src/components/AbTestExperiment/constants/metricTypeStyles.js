export const METRIC_TYPE_STYLES = {
  firebase_metric: {
    colorClass: 'bg-orange-100 text-orange-800 border border-orange-200',
    iconClass: 'pi pi-chart-line text-orange-600',
    label: 'Firebase Metric',
  },
  manual_metric: {
    colorClass: 'bg-green-100 text-green-800 border border-green-200',
    iconClass: 'pi pi-cog text-green-600',
    label: 'Manual Metric',
  },
  event_metric: {
    colorClass: 'bg-purple-100 text-purple-800 border border-purple-200',
    iconClass: 'pi pi-mobile text-purple-600',
    label: 'In-App Event',
  },
  default: {
    colorClass: 'bg-gray-100 text-gray-800 border border-gray-200',
    iconClass: 'pi pi-question text-gray-600',
    label: 'Unknown',
  },
}; 