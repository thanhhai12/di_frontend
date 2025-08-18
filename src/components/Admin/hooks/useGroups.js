import { useState, useEffect } from 'react';
import { groupApi } from '../api/groupApi';
import { userApi } from '../api/userApi';

export const useGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await groupApi.getGroups();
        
        // Ensure data is an array
        const groupsArray = Array.isArray(data) ? data : [];
        
        // Fetch detailed group info for each group to get page_roles and users
        const groupsWithDetails = await Promise.all(
          groupsArray.map(async (group) => {
            try {
              const details = await groupApi.getGroupDetail(group.id);
              return details;
            } catch (err) {
              console.error(`Error fetching details for group ${group.id}:`, err);
              return group; // fallback to basic group data
            }
          })
        );
        
        setGroups(groupsWithDetails || []);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching groups:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, [refreshCount]);

  const refreshGroups = () => {
    setRefreshCount(prev => prev + 1);
  };

  const createGroup = async (groupData) => {
    try {
      setLoading(true);
      await groupApi.createGroup(groupData);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateGroup = async (groupId, groupData) => {
    try {
      setLoading(true);
      await groupApi.updateGroup(groupId, groupData);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteGroup = async (groupId) => {
    try {
      setLoading(true);
      await groupApi.deleteGroup(groupId);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addUserToGroup = async (groupId, userId) => {
    try {
      setLoading(true);
      await groupApi.addUserToGroup(groupId, userId);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeUserFromGroup = async (groupId, userId) => {
    try {
      setLoading(true);
      await groupApi.removeUserFromGroup(groupId, userId);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePageRole = async (groupId, pageCode, role) => {
    try {
      setLoading(true);
      await groupApi.updatePageRole(groupId, pageCode, role);
      refreshGroups();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    groups,
    loading,
    error,
    refreshGroups,
    createGroup,
    updateGroup,
    deleteGroup,
    addUserToGroup,
    removeUserFromGroup,
    updatePageRole,
    setError
  };
};

export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await userApi.getUsers(1, 1000); // Get all users for group management
        setUsers(data.results || []);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return { users, loading, error };
};
