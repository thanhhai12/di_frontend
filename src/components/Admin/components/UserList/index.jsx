import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Paginator } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { MultiSelect } from "primereact/multiselect";
import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';
import InsetSpinner from '@/components/InsetSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import InviteUserForm from './InviteUserForm';

function UserList() {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const [refreshCount, setRefreshCount] = useState(0);

  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const roleOptions = [
    { label: "Guest", value: "guest" },
    { label: "Viewer", value: "viewer" },
    { label: "Editor", value: "editor" },
    { label: "Administrator", value: "admin" },
  ];

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const base_url = window.env.API_URL;
        const url = `${base_url}/api/admin/groups/`;
        const token = localStorage.getItem('userToken');
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          }
        });
        if (response.ok) {
          const data = await response.json();
          // Handle paginated response from Django REST Framework
          const groupsArray = data.results || data;
          setGroups(Array.isArray(groupsArray) ? groupsArray : []);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error('Error fetching groups:', error);
        setError(error);
      }
    };
    fetchGroups();
  }, []);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async (page, usersPerPage) => {
      try {
        setLoading(true);
        const base_url = window.env.API_URL;
        const url = `${base_url}/api/admin/users/?page=${page}&limit=${usersPerPage}`;
        const token = localStorage.getItem('userToken');
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUsers(data.results);
          setTotalUsers(data.total);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        setError(error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers(page, usersPerPage);
  }, [page, usersPerPage, refreshCount]);


  const onPageChange = (e) => {
    setFirst(e.first);
    setPage(e.page + 1);
    setUsersPerPage(e.rows);
  };

  const roleLabel = (rowData) => {
    return roleOptions.find(option => option.value === rowData.role)?.label || rowData.role;
  };

  const roleEditor = (options) => {
    return (
      <Dropdown
        value={options.value}
        options={roleOptions}
        placeholder='Select a role'
        onChange={(e) => options.editorCallback(e.value)}
      />
    );
  };

  const groupsEditor = (options) => {
    // Ensure groups is an array before mapping
    const groupOptions = Array.isArray(groups) ? groups.map(item => ({ value: item.id, label: item.name })) : [];

    return (
      <MultiSelect
        value={options.value}
        options={groupOptions}
        placeholder='Select groups'
        onChange={(e) => options.editorCallback(e.value)}
        maxSelectedLabels={2}
        className="w-full"
      />
    );
  };

  const onRowEditComplete = async (e) => {
    if ((e.data.role === e.newData.role) &&
      (JSON.stringify(e.data.groups) === JSON.stringify(e.newData.groups))) {
      setEditingUserId(null);
      return;
    }
    try {
      setLoading(true);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/users/${e.data.id}/role/`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify({
          role: e.newData.role,
          groups: e.newData.groups
        })
      });
      if (response.ok) {
        setRefreshCount(refreshCount + 1);
        setEditingUserId(null);
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserDelete = async () => {
    try {
      setLoading(true);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/users/${selectedUserForDelete.id}`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        }
      });
      if (response.ok) {
        setRefreshCount(refreshCount + 1);
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError(error);
    } finally {
      setLoading(false);
      setSelectedUserForDelete(null);
    }
  };

  const handleUserInvite = async (inviteData) => {
    try {
      setLoading(true);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/users/send-invite`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(inviteData)
      });
      if (response.ok) {
        setFirst(0);
        setPage(1);
        setRefreshCount(refreshCount + 1);
        setShowInviteDialog(false);
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      console.error('Error inviting user:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to render group badges
  const groupsBadge = (rowData) => {
    if (!rowData.groups || rowData.groups.length === 0) {
      return <span className="text-gray-500 text-sm">No groups</span>;
    }

    // Ensure groups is an array before finding group names
    const groupsArray = Array.isArray(groups) ? groups : [];
    const groupNames = rowData.groups
      .map(groupId => groupsArray.find(g => g.id === groupId)?.name)
      .filter(name => name);

    if (groupNames.length === 0) return <span className="text-gray-500 text-sm">No groups</span>;

    return (
      <div className="flex flex-wrap gap-1">
        {groupNames.slice(0, 2).map(name => (
          <span key={name} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
            {name}
          </span>
        ))}
        {groupNames.length > 2 && (
          <span className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs">
            +{groupNames.length - 2}
          </span>
        )}
      </div>
    );
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      user.display_name?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="h-full relative">
      <InsetSpinner loading={loading} />
      <div className="flex justify-between items-center mb-4 p-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">User Management</h2>
          <small className="text-gray-500">Manage users, roles and group assignments</small>
        </div>
      </div>

      <div className="px-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email"
                className="w-80"
              />
            </div>
          </div>
          <Button
            label="Invite User"
            icon="pi pi-user-plus"
            onClick={() => setShowInviteDialog(true)}
            className="p-button-primary"
          />
        </div>

        <DataTable
          value={filteredUsers}
          editMode="row"
          dataKey="id"
          onRowEditComplete={onRowEditComplete}
          editingRows={editingUserId ? { [editingUserId]: true } : {}}
          onRowEditChange={(e) => setEditingUserId(Object.keys(e.newValue)[0] || null)}
          paginator={false}
          emptyMessage="No users found."
          className="p-datatable-sm"
          stripedRows
          showGridlines
        >
          <Column
            field="id"
            header="#"
            style={{ width: '60px' }}
            className="text-gray-600"
          />
          <Column
            field="display_name"
            header="Name"
            sortable
            style={{ minWidth: '150px' }}
            className="font-medium text-gray-900"
          />
          <Column
            field="email"
            header="Email"
            sortable
            style={{ minWidth: '200px' }}
            className="text-gray-600"
          />
          <Column
            field="groups"
            header="Groups"
            body={groupsBadge}
            editor={groupsEditor}
            style={{ minWidth: '200px' }}
          />
          <Column
            field="role"
            header="Role"
            body={(rowData) => (
              <span className="capitalize font-medium text-gray-700">
                {roleLabel(rowData)}
              </span>
            )}
            editor={roleEditor}
            style={{ width: '120px' }}
          />
          <Column
            field="last_login"
            body={rowData => (
              <span className={
                rowData.last_login
                  ? "px-2 py-1 rounded text-green-700 bg-green-100 text-xs font-medium"
                  : "px-2 py-1 rounded text-yellow-800 bg-yellow-100 text-xs font-medium"
              }>
                {rowData.last_login ? "Active" : "Pending"}
              </span>
            )}
            header="Status"
            style={{ width: '100px' }}
          />
          <Column
            header="Actions"
            body={(rowData) => {
              const isEditing = editingUserId === rowData.id;
              
              if (isEditing) {
                return (
                  <div className="flex gap-1 justify-center">
                    <Button
                      icon="pi pi-check"
                      rounded
                      text
                      size="small"
                      severity="success"
                      onClick={() => {
                        // This will trigger onRowEditComplete
                        setEditingUserId(null);
                      }}
                      tooltip="Save changes"
                    />
                    <Button
                      icon="pi pi-times"
                      rounded
                      text
                      size="small"
                      severity="secondary"
                      onClick={() => setEditingUserId(null)}
                      tooltip="Cancel edit"
                    />
                  </div>
                );
              }
              
              return (
                <div className="flex gap-1 justify-center">
                  <Button
                    icon="pi pi-pencil"
                    rounded
                    text
                    size="small"
                    onClick={() => setEditingUserId(rowData.id)}
                    tooltip="Edit user"
                  />
                  <Button
                    icon="pi pi-trash"
                    rounded
                    text
                    severity="danger"
                    size="small"
                    onClick={() => setSelectedUserForDelete(rowData)}
                    tooltip="Delete user"
                  />
                </div>
              );
            }}
            style={{ width: '120px', textAlign: "center" }}
          />
        </DataTable>

        <div className="flex justify-end mt-4">
          <Paginator
            first={first}
            rows={usersPerPage}
            totalRecords={totalUsers}
            rowsPerPageOptions={[10, 20, 30]}
            onPageChange={onPageChange}
            template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
          />
        </div>
      </div>


      {/* Delete Confirmation Dialog */}
      <Dialog
        visible={!!selectedUserForDelete}
        onHide={() => setSelectedUserForDelete(null)}
        header="Confirm Delete"
        footer={
          <div className="flex gap-2 justify-end">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setSelectedUserForDelete(null)}
              className="p-button-text"
            />
            <Button
              label="Delete"
              icon="pi pi-trash"
              onClick={handleUserDelete}
              severity="danger"
              autoFocus
            />
          </div>
        }
        className="w-full max-w-md"
      >
        <div className="text-center">
          <i className="pi pi-exclamation-triangle text-3xl text-red-400 mb-3" />
          <p>
            Are you sure you want to delete user{" "}
            <span className="font-bold">{selectedUserForDelete?.email}</span>?
          </p>
          <p className="text-sm text-gray-600 mt-2">This action cannot be undone.</p>
        </div>
      </Dialog>

      {/* Invite User Form */}
      <InviteUserForm
        visible={showInviteDialog}
        onHide={() => setShowInviteDialog(false)}
        onSubmit={handleUserInvite}
        loading={loading}
      />

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default UserList;