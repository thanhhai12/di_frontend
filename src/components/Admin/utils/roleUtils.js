// Role-related utilities
export const ROLE_OPTIONS = [
  { label: 'Guest', value: 'guest' },
  { label: 'Viewer', value: 'viewer' },
  { label: 'Editor', value: 'editor' },
  { label: 'Administrator', value: 'admin' },
];

export const PAGE_OPTIONS = [
  { label: 'Administration', value: 'admin_page' },
  { label: 'User Persona', value: 'user_persona' },
  { label: 'A/B Test Experiments', value: 'ab_experiments' },
  { label: 'A/B Test Custom Reports', value: 'ab_custom' },
  { label: 'Project Management', value: 'project_management' },
  { label: 'Exploration Tools', value: 'exploration' },
  { label: 'Funnel Analysis', value: 'funnel' },
  { label: 'User Flow', value: 'user_flow' },
  { label: 'Overview Dashboard', value: 'overview' }
];

export const getRoleLabel = (roleValue) => {
  const role = ROLE_OPTIONS.find(option => option.value === roleValue);
  return role ? role.label : roleValue;
};

export const getPageLabel = (pageValue) => {
  const page = PAGE_OPTIONS.find(option => option.value === pageValue);
  return page ? page.label : pageValue;
};

export const getRoleBadgeColor = (role) => {
  const colorMap = {
    "admin": "bg-red-100 text-red-800",
    "editor": "bg-blue-100 text-blue-800", 
    "viewer": "bg-green-100 text-green-800",
    "guest": "bg-gray-100 text-gray-700"
  };
  return colorMap[role] || "bg-gray-100 text-gray-700";
};
