// User API endpoints
const BASE_URL = () => (window?.env?.API_URL || '').replace(/\/+$/, '');
const getToken = () => localStorage.getItem('userToken');

const headers = () => {
  const h = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) h['Authorization'] = `Token ${token}`; // DRF TokenAuth
  return h;
};

export const userApi = {
  // Get users with pagination
  getUsers: async (page = 1, limit = 10) => {
    // GIỮ NGUYÊN CÁCH GỌI NHƯ FILE GỐC: dùng `limit`, không đổi sang `page_size`
    const url = `${BASE_URL()}/api/admin/users/?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: headers()
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    // GIỮ NGUYÊN: trả JSON đầy đủ, không bóc .results ở đây
    return response.json();
  },

  // Update user role and groups
  updateUserRole: async (userId, data) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/${encodeURIComponent(userId)}/`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update user role');
    return response.json();
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/${encodeURIComponent(userId)}/`, {
      method: 'DELETE',
      headers: headers()
    });
    if (!response.ok) throw new Error('Failed to delete user');
    return response.ok;
  },

  // Send user invitation
  inviteUser: async (userData) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/send-invite/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(userData)
    });
    if (!response.ok) throw new Error('Failed to send invitation');
    return response.json();
  }
};
