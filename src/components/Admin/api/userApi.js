// User API endpoints
const BASE_URL = () => window.env.API_URL;
const getToken = () => localStorage.getItem('userToken');

const headers = () => ({
  'Authorization': `Token ${getToken()}`,
  'Content-Type': 'application/json'
});

export const userApi = {
  // Get users with pagination
  getUsers: async (page = 1, limit = 10) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/?page=${page}&limit=${limit}`, {
      method: 'GET',
      headers: headers()
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },

  // Update user role and groups
  updateUserRole: async (userId, data) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/${userId}/`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update user role');
    return response.json();
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await fetch(`${BASE_URL()}/api/admin/users/${userId}/`, {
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
