export const conditionOptions = [
    { label: 'exacly matches', value: 'em' },
    { label: 'begins with', value: 'bw' },
    { label: 'ends with', value: 'ew' },
    { label: 'contains', value: 'c' },
    { label: 'does not exacly match', value: 'nem' },
    { label: 'does not begin with', value: 'nbw' },
    { label: 'does not ends with', value: 'new' },
    { label: 'does not contain', value: 'nc' },
    { label: '=', value: '=' },
    { label: '<', value: '<' },
    { label: '>', value: '>' },
    { label: '>=', value: '>=' },
    { label: '<=', value: '<=' },
    // { label: 'is one of', value: 'ioo' }, // value is multiple selection
  ];

export const METRIC_TYPE_STYLES = {
  firebase_metric: {
    colorClass: 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700/30',
    iconClass: 'pi pi-chart-line text-orange-600 dark:text-orange-400',
    label: 'Firebase Metric',
  },
  manual_metric: {
    colorClass: 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700/30',
    iconClass: 'pi pi-cog text-green-600 dark:text-green-400',
    label: 'Manual Metric',
  },
  event_metric: {
    colorClass: 'bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-700/30',
    iconClass: 'pi pi-mobile text-purple-600 dark:text-purple-400',
    label: 'In-App Event',
  },
  default: {
    colorClass: 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
    iconClass: 'pi pi-question text-gray-600 dark:text-gray-400',
    label: 'Unknown',
  },
};

export const METRIC_ROLE_STYLES = {
  primary: {
    colorClass: 'bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 dark:from-indigo-900/20 dark:to-blue-900/20 dark:border-indigo-700/30',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    iconClass: 'pi pi-star text-indigo-600 dark:text-indigo-400',
    badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    label: 'Primary Metric',
  },
  secondary: {
    colorClass: 'bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 dark:from-gray-800 dark:to-slate-800 dark:border-gray-600',
    textClass: 'text-gray-700 dark:text-gray-300',
    iconClass: 'pi pi-chart-bar text-gray-600 dark:text-gray-400',
    badgeClass: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    label: 'Secondary Metric',
  },
};