import { useState, useEffect } from 'react';
import { userApi } from '../api';

export const useUsers = (page = 1, limit = 10) => {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await userApi.getUsers(page, limit);
        setUsers(data.results || []);
        setTotalUsers(data.total || 0);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [page, limit, refreshCount]);

  const refreshUsers = () => {
    setRefreshCount(prev => prev + 1);
  };

  const updateUserRole = async (userId, roleData) => {
    try {
      setLoading(true);
      await userApi.updateUserRole(userId, roleData);
      refreshUsers();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    try {
      setLoading(true);
      await userApi.deleteUser(userId);
      refreshUsers();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const inviteUser = async (userData) => {
    try {
      setLoading(true);
      await userApi.inviteUser(userData);
      refreshUsers();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    users,
    totalUsers,
    loading,
    error,
    refreshUsers,
    updateUserRole,
    deleteUser,
    inviteUser,
    setError
  };
};
