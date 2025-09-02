import { getBaseUrl, getAuthHeaders } from "@/services/core";

const api = () => `${getBaseUrl()}/api/admin`;

// Chuẩn hoá role theo backend:
// - PageRole dùng 'curate' (UI có thể dùng 'curator')
// - Các role khác giữ nguyên (admin/editor/viewer/guest)
const normalizePageRole = (role) => {
  if (!role) return role;
  const v = String(role).toLowerCase().trim();
  if (v === "curator") return "curate";     // UI gửi 'curator' -> BE cần 'curate'
  return v; // admin | editor | curate | viewer | guest
};

export const groupApi = {
  // Get all groups
  getGroups: async () => {
    const response = await fetch(`${api()}/groups/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch groups');
    const data = await response.json();
    // Handle paginated response from Django REST Framework
    return data.results || data;
  },

  // Get group details
  getGroupDetail: async (groupId) => {
    const response = await fetch(`${api()}/groups/${groupId}/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch group detail');
    return response.json();
  },

  // Create new group
  createGroup: async (groupData) => {
    const response = await fetch(`${api()}/groups/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(groupData)
    });
    if (!response.ok) throw new Error('Failed to create group');
    return response.json();
  },

  // Update group
  updateGroup: async (groupId, groupData) => {
    const response = await fetch(`${api()}/groups/${groupId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(groupData)
    });
    if (!response.ok) throw new Error('Failed to update group');
    return response.json();
  },

  // Delete group
  deleteGroup: async (groupId) => {
    const response = await fetch(`${api()}/groups/${groupId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete group');
    return response.ok;
  },

  // Add user to group
  addUserToGroup: async (groupId, userId) => {
    const response = await fetch(`${api()}/groups/add-user/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ user_id: userId, group_id: groupId })
    });
    if (!response.ok) throw new Error('Failed to add user to group');
    return response.json();
  },

  // Remove user from group
  removeUserFromGroup: async (groupId, userId) => {
    const response = await fetch(`${api()}/groups/remove-user/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ user_id: userId, group_id: groupId })
    });
    if (!response.ok) throw new Error('Failed to remove user from group');
    return response.json();
  },

  // List all available page roles (giữ nguyên endpoint gốc)
  listPageRoles: async () => {
    const response = await fetch(`${api()}/roles/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch page roles');
    const data = await response.json();
    // Trả lại nguyên vẹn cho UI cũ xử lý; UI sẽ suy ra options từ field 'role'
    // Lưu ý: backend nên trả đủ ['admin','editor','curate','viewer','guest'] cho PageRole
    return data.results || data;
  },

  // Get page roles for specific group (giữ nguyên endpoint gốc)
  getPageRoles: async (groupId) => {
    const response = await fetch(`${api()}/groups/${groupId}/roles/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch page roles');
    const data = await response.json();
    return data.results || data;
  },

  // Update page role for group (giữ nguyên endpoint gốc, nhưng normalize role trước khi gửi)
  updatePageRole: async (groupId, pageCode, role) => {
    const safeRole = normalizePageRole(role);
    const response = await fetch(`${api()}/groups/update-role/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ group_id: groupId, page_code: pageCode, role: safeRole })
    });
    if (!response.ok) throw new Error('Failed to update page role');
    return response.json();
  },

  // List users in group
  listUsersInGroup: async (groupId) => {
    const response = await fetch(`${api()}/groups/${groupId}/users/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch users in group');
    return response.json();
  },

  // Backward compatibility methods (using old permission terminology)
  listPermissions: async () => {
    return await groupApi.listPageRoles();
  },

  getPermissions: async (groupId) => {
    return await groupApi.getPageRoles(groupId);
  },

  // New: List all available pages as catalog (code + description)
  listPages: async () => {
    // Request a large page size to fetch all pages at once
    const response = await fetch(`${api()}/pages/?limit=1000`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch pages');
    const data = await response.json();
    const items = data.results || data;
    return (Array.isArray(items) ? items : []).map(p => ({
      code: p.code,
      description: p.description || p.code,
    }));
  }
};
