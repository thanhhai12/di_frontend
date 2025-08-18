import { getBaseUrl, getAuthHeaders } from "@/services/core";

export const groupApi = {
  // Get all groups
  getGroups: async () => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/${groupId}/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch group detail');
    return response.json();
  },

  // Create new group
  createGroup: async (groupData) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(groupData)
    });
    if (!response.ok) throw new Error('Failed to create group');
    return response.json();
  },

  // Update group
  updateGroup: async (groupId, groupData) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/${groupId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(groupData)
    });
    if (!response.ok) throw new Error('Failed to update group');
    return response.json();
  },

  // Delete group
  deleteGroup: async (groupId) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/${groupId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete group');
    return response.ok;
  },

  // Add user to group
  addUserToGroup: async (groupId, userId) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/add-user/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ user_id: userId, group_id: groupId })
    });
    if (!response.ok) throw new Error('Failed to add user to group');
    return response.json();
  },

  // Remove user from group
  removeUserFromGroup: async (groupId, userId) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/remove-user/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ user_id: userId, group_id: groupId })
    });
    if (!response.ok) throw new Error('Failed to remove user from group');
    return response.json();
  },

  // List all available page roles (new terminology)
  listPageRoles: async () => {
    const response = await fetch(`${getBaseUrl()}/api/admin/roles/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch page roles');
    const data = await response.json();
    // Handle paginated response from Django REST Framework
    return data.results || data;
  },

  // Get page roles for specific group (new terminology)
  getPageRoles: async (groupId) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/${groupId}/roles/`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch page roles');
    const data = await response.json();
    // Handle paginated response from Django REST Framework
    return data.results || data;
  },

  // Update page role for group (new terminology)
  updatePageRole: async (groupId, pageCode, role) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/update-role/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ group_id: groupId, page_code: pageCode, role })
    });
    if (!response.ok) throw new Error('Failed to update page role');
    return response.json();
  },

  // List users in group
  listUsersInGroup: async (groupId) => {
    const response = await fetch(`${getBaseUrl()}/api/admin/groups/${groupId}/users/`, {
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
  }
};
