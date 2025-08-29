// Role-related utilities
export const ROLE_OPTIONS = [
  { label: 'Guest',         value: 'guest' },
  { label: 'Viewer',        value: 'viewer' },
  { label: 'Curator',       value: 'curator' }, // ➕ thêm Curator (UI dùng 'curator')
  { label: 'Editor',        value: 'editor' },
  { label: 'Administrator', value: 'admin' },
];

export const PAGE_OPTIONS = [
  { label: 'Administration',     value: 'admin_page' },
  { label: 'User Persona',       value: 'user_persona' },
  { label: 'A/B Test Experiments', value: 'ab_experiments' },
  { label: 'A/B Test Custom Reports', value: 'ab_custom' },
  { label: 'Project Management', value: 'project_management' },
  { label: 'Exploration Tools',  value: 'exploration' },
  { label: 'Funnel Analysis',    value: 'funnel' },
  { label: 'User Flow',          value: 'user_flow' },
  { label: 'Overview Dashboard', value: 'overview' }
];

// Chuẩn hoá giữa UI và API nếu cần dùng ở nơi khác
export const toApiPageRole = (roleValue) =>
  String(roleValue).toLowerCase() === 'curator' ? 'curate' : roleValue;

export const fromApiPageRole = (roleValue) =>
  String(roleValue).toLowerCase() === 'curate' ? 'curator' : roleValue;

export const getRoleLabel = (roleValue) => {
  // Hỗ trợ cả trường hợp API trả 'curate'
  const normalized = fromApiPageRole(roleValue);
  const role = ROLE_OPTIONS.find(option => option.value === normalized);
  return role ? role.label : normalized;
};

export const getPageLabel = (pageValue) => {
  const page = PAGE_OPTIONS.find(option => option.value === pageValue);
  return page ? page.label : pageValue;
};

export const getRoleBadgeColor = (role) => {
  const v = String(role).toLowerCase();
  const colorMap = {
    "admin":    "bg-red-100 text-red-800",
    "editor":   "bg-blue-100 text-blue-800",
    "curator":  "bg-purple-100 text-purple-800", // ➕ màu cho Curator
    "curate":   "bg-purple-100 text-purple-800", // (nếu lỡ truyền trực tiếp từ API)
    "viewer":   "bg-green-100 text-green-800",
    "guest":    "bg-gray-100 text-gray-700"
  };
  return colorMap[v] || "bg-gray-100 text-gray-700";
};
