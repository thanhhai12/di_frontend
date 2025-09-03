import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';
import { Tooltip } from 'primereact/tooltip';
import ComfirmDialog from '@/components/Common/ConfirmDialog';
import InsetSpinner from '@/components/InsetSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import { useGroups, useUsers } from '../../hooks/useGroups';
import { groupApi } from '../../api/groupApi';
import { ROLE_OPTIONS, fromApiPageRole, toApiPageRole } from '../../utils/roleUtils';

function GroupManagement() {
  // Use hooks for groups and users
  const {
    groups,
    loading: groupsLoading,
    error: groupsError,
    createGroup,
    updateGroup,
    deleteGroup,
    addUserToGroup,
    removeUserFromGroup,
    updatePageRole,
    refreshGroups,
    setError: setGroupsError
  } = useGroups();

  const { users, loading: usersLoading, error: usersError } = useUsers();

  // Component state
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [pageRoles, setPageRoles] = useState([]);
  const [roleOptions, setRoleOptions] = useState(ROLE_OPTIONS); // cố định 5 role
  const [pendingRoleChanges, setPendingRoleChanges] = useState({});
  const [isSavingRoles, setIsSavingRoles] = useState(false);
  // Force re-render of page roles table when local selection changes
  const [rolesRenderTick, setRolesRenderTick] = useState(0);
  // Bulk set role for all pages
  const [bulkRole, setBulkRole] = useState(null);

  // Dialog states
  const [showGroupDialog, setShowGroupDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddUsersDialog, setShowAddUsersDialog] = useState(false);
  const [showRemoveUserDialog, setShowRemoveUserDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [userToRemove, setUserToRemove] = useState(null);
  const [selectedUsersForDelete, setSelectedUsersForDelete] = useState([]);

  // Form states
  const [groupForm, setGroupForm] = useState({
    name: '',
    description: '',
    is_active: true
  });
  const [selectedUsers, setSelectedUsers] = useState([]);

  // Fetch page catalog and keep 5 fixed role options
  useEffect(() => {
    const fetchPageCatalog = async () => {
      try {
        const pages = await groupApi.listPages();
        const rolesArray = (Array.isArray(pages) ? pages : []).map(p => ({
          page_code: p.code,
          page_name: p.description,
        }));
        setPageRoles(rolesArray);
        setRoleOptions(ROLE_OPTIONS);
      } catch (error) {
        console.error('Error fetching pages:', error);
        setGroupsError(error.message);
        setPageRoles([]);
        setRoleOptions(ROLE_OPTIONS);
      }
    };

    fetchPageCatalog();
  }, [setGroupsError]);

  // Helper function to get icon for page code
  const getPageIcon = (pageCode) => {
    const iconMap = {
      'admin_page': 'pi pi-shield',
      'user_persona': 'pi pi-user',
      'ab_experiments': 'pi pi-flag',
      'ab_custom': 'pi pi-chart-bar',
      'project_management': 'pi pi-briefcase',
      'exploration': 'pi pi-search',
      'funnel': 'pi pi-filter',
      'user_flow': 'pi pi-sitemap',
      'overview': 'pi pi-chart-line'
    };
    return iconMap[pageCode] || 'pi pi-file';
  };

  // Map page roles (catalog) to page options with icons
  const pageOptions = Array.isArray(pageRoles) ? pageRoles.map(pr => ({
    label: pr.page_name,
    value: pr.page_code,
    icon: getPageIcon(pr.page_code)
  })) : [];

  // Combined loading and error states
  const loading = groupsLoading || usersLoading;
  const error = groupsError || usersError;

  // Group CRUD operations using hooks
  const handleCreateGroup = async () => {
    try {
      await createGroup(groupForm);
      setShowGroupDialog(false);
      setGroupForm({ name: '', description: '', is_active: true });
    } catch (error) {
      console.error('Error creating group:', error);
    }
  };

  const handleUpdateGroup = async () => {
    try {
      await updateGroup(selectedGroup.id, groupForm);
      setShowGroupDialog(false);
      setSelectedGroup(null);
      setGroupForm({ name: '', description: '', is_active: true });
    } catch (error) {
      console.error('Error updating group:', error);
    }
  };

  const handleDeleteGroup = async () => {
    try {
      await deleteGroup(selectedGroup.id);
      setShowDeleteDialog(false);
      setSelectedGroup(null);
    } catch (error) {
      console.error('Error deleting group:', error);
    }
  };

  // User management for groups using hooks
  const handleAddUsersToGroup = async () => {
    try {
      for (const userId of selectedUsers) {
        await addUserToGroup(selectedGroup.id, userId);
      }
      setShowAddUsersDialog(false);
      setSelectedUsers([]);

      if (refreshGroups) {
        await refreshGroups();
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error adding users to group:', error);
    }
  };

  const handleRemoveUserFromGroup = async (userId) => {
    try {
      await removeUserFromGroup(selectedGroup.id, userId);
      setShowRemoveUserDialog(false);
      setUserToRemove(null);

      if (refreshGroups) {
        await refreshGroups();
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error removing user from group:', error);
    }
  };

  // Open remove user confirmation dialog
  const openRemoveUserDialog = (user) => {
    setUserToRemove(user);
    setShowRemoveUserDialog(true);
  };

  // Bulk delete users from group
  const handleBulkDeleteUsers = async () => {
    try {
      for (const userId of selectedUsersForDelete) {
        await removeUserFromGroup(selectedGroup.id, userId);
      }
      setShowBulkDeleteDialog(false);
      setSelectedUsersForDelete([]);

      if (refreshGroups) {
        await refreshGroups();
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error bulk deleting users from group:', error);
    }
  };

  // Open bulk delete confirmation dialog
  const openBulkDeleteDialog = () => {
    setShowBulkDeleteDialog(true);
  };

  // Cập nhật lựa chọn UI (chưa lưu) cho 1 page
  const handleUpdatePageRole = (pageCode, role) => {
    setPendingRoleChanges(prev => ({
      ...prev,
      [pageCode]: role
    }));
    setRolesRenderTick((t) => t + 1);
  };

  // Save all pending role changes (OPTIMISTIC UPDATE)
  const handleSavePageRoles = async () => {
    if (!selectedGroup || Object.keys(pendingRoleChanges).length === 0) {
      return;
    }

    try {
      setIsSavingRoles(true);

      // 1) Gọi API lưu từng thay đổi
      for (const [pageCode, uiRole] of Object.entries(pendingRoleChanges)) {
        await updatePageRole(selectedGroup.id, pageCode, uiRole);
      }

      // 2) Cập nhật ngay selectedGroup.page_roles theo kết quả vừa lưu (để dropdown hiển thị đúng ngay lập tức)
      setSelectedGroup(prev => {
        if (!prev) return prev;
        const next = { ...prev };
        const nextRoles = Array.isArray(prev.page_roles) ? [...prev.page_roles] : [];

        for (const [pageCode, uiRole] of Object.entries(pendingRoleChanges)) {
          const apiRole = toApiPageRole(uiRole); // ví dụ 'curator' -> 'curate'
          const idx = nextRoles.findIndex(pr => pr.page_code === pageCode);
          if (idx >= 0) {
            nextRoles[idx] = { ...nextRoles[idx], role: apiRole };
          } else {
            const pageMeta = pageRoles.find(p => p.page_code === pageCode);
            nextRoles.push({
              id: undefined,
              group: prev.id,
              page: undefined,
              page_code: pageCode,
              page_name: pageMeta?.page_name || pageCode,
              role: apiRole
            });
          }
        }
        next.page_roles = nextRoles;
        return next;
      });

      // 3) Xoá pending để UI dùng dữ liệu mới trong selectedGroup
      setPendingRoleChanges({});

      // 4) (Tùy chọn) sync lại với backend, nhưng tránh ghi đè page_roles mới cập nhật
      await refreshGroups?.();

      console.log('Page roles saved successfully');
    } catch (error) {
      console.error('Error saving page roles:', error);
    } finally {
      setIsSavingRoles(false);
    }
  };

  // Reset pending changes khi đổi group
  useEffect(() => {
    setPendingRoleChanges({});
    setSelectedUsersForDelete([]); // Clear selection when group changes
  }, [selectedGroup?.id]);

  // Đồng bộ selectedGroup khi groups thay đổi, NHƯNG không ghi đè page_roles/users mới vừa cập nhật cục bộ
  useEffect(() => {
    if (selectedGroup && Array.isArray(groups)) {
      const updatedSelectedGroup = groups.find(group => group.id === selectedGroup.id);
      if (updatedSelectedGroup) {
        setSelectedGroup(prev => {
          if (!prev) return updatedSelectedGroup;
          const merged = { ...prev, ...updatedSelectedGroup };
          // nếu bản từ groups thiếu page_roles/users, giữ lại bản hiện tại
          if (!updatedSelectedGroup.page_roles || updatedSelectedGroup.page_roles.length === 0) {
            merged.page_roles = prev.page_roles;
          }
          if (!updatedSelectedGroup.users || updatedSelectedGroup.users.length === 0) {
            merged.users = prev.users;
          }
          return merged;
        });
      }
    }
  }, [groups, selectedGroup?.id]);

  // Helper functions
  const openNewGroupDialog = () => {
    setSelectedGroup(null);
    setGroupForm({ name: '', description: '', is_active: true });
    setShowGroupDialog(true);
  };

  const openEditGroupDialog = (group) => {
    setSelectedGroup(group);
    setGroupForm({
      name: group.name,
      description: group.description || '',
      is_active: group.is_active
    });
    setShowGroupDialog(true);
  };

  const openDeleteDialog = (group) => {
    setSelectedGroup(group);
    setShowDeleteDialog(true);
  };

  const openAddUsersDialog = (group) => {
    setSelectedGroup(group);
    setSelectedUsers([]);
    setShowAddUsersDialog(true);
  };

  // Available users for adding to group (not already in the group)
  const availableUsers = Array.isArray(users) ? users.filter(user =>
    !selectedGroup?.users?.some(groupUser => groupUser.id === user.id)
  ) : [];

  // Get role color
  const getRoleColor = (role) => {
    const v = String(role).toLowerCase();
    const colors = {
      admin: 'bg-red-100 text-red-800 border-red-200',
      editor: 'bg-blue-100 text-blue-800 border-blue-200',
      curator: 'bg-purple-100 text-purple-800 border-purple-200',
      curate: 'bg-purple-100 text-purple-800 border-purple-200',
      viewer: 'bg-green-100 text-green-800 border-green-200',
      guest: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[v] || colors.guest;
  };

  return (
    <div className="h-full relative">
      <div className="flex justify-between items-center mb-4 p-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Group Management</h2>
          <small className="text-gray-500">Manage user groups and roles</small>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 h-full px-4">
        {/* Groups List Panel */}
        <div className="col-span-3">
          <Card className="h-full">
            <div className="relative">
              <InsetSpinner loading={groupsLoading} />
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Groups</h3>
                <div className="flex items-center gap-2">
                  <Badge value={Array.isArray(groups) ? groups.length : 0} severity="info" />
                  <Button
                    label="New"
                    icon="pi pi-plus"
                    onClick={openNewGroupDialog}
                    className="p-button-primary p-button-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {Array.isArray(groups) && groups.map((group) => (
                  <div
                    key={group.id}
                    onClick={() => setSelectedGroup(group)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${selectedGroup?.id === group.id
                      ? 'bg-blue-50 border-blue-300 shadow-sm'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-gray-900">{group.name}</h4>
                          {group.description && (
                            <>
                              <i
                                className={`pi pi-info-circle text-gray-400 text-sm cursor-help hover:text-blue-500 transition-colors group-info-${group.id}`}
                                data-pr-tooltip={group.description}
                                data-pr-position="top"
                                data-pr-at="center top-8"
                              />
                              <Tooltip target={`.group-info-${group.id}`} />
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            value={`${group.users?.length || 0} users`}
                            severity="info"
                            className="text-xs"
                          />
                          <span className={`px-2 py-1 rounded text-xs font-medium ${group.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                            }`}>
                            {group.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <Button
                          icon="pi pi-pencil"
                          rounded
                          text
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditGroupDialog(group);
                          }}
                          tooltip="Edit Group"
                        />
                        <Button
                          icon="pi pi-trash"
                          rounded
                          text
                          severity="danger"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteDialog(group);
                          }}
                          tooltip="Delete Group"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {(!Array.isArray(groups) || groups.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <i className="pi pi-users text-3xl mb-3 block"></i>
                    <p>No groups found</p>
                    <Button
                      label="Create First Group"
                      icon="pi pi-plus"
                      onClick={openNewGroupDialog}
                      className="p-button-text mt-2"
                    />
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Page Roles & Users Panel */}
        <div className="col-span-9">
          {selectedGroup ? (
            <div className="grid grid-cols-9 gap-6">
              {/* Page Roles Section */}
              <div className="col-span-5 space-y-6">
                {/* Page Roles */}
                <Card>
                  <div className="relative">
                    <InsetSpinner loading={isSavingRoles} />
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Page Roles</h4>
                    {/* Bulk set all pages role */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm text-gray-600">Set role for all pages:</span>
                      <Dropdown
                        value={bulkRole}
                        options={roleOptions}
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Select role"
                        className="w-48"
                        onChange={(e) => setBulkRole(e.value)}
                      />
                      <Button
                        label="Apply"
                        icon="pi pi-check"
                        className="p-button-sm"
                        disabled={!bulkRole}
                        onClick={() => {
                          if (!bulkRole) return;
                          const updates = {};
                          (pageOptions || []).forEach((p) => {
                            updates[p.value] = bulkRole;
                          });
                          setPendingRoleChanges((prev) => ({ ...prev, ...updates }));
                          setRolesRenderTick((t) => t + 1);
                        }}
                      />
                    </div>
                      <div className="max-h-[70vh] overflow-y-auto pr-2">
                        <DataTable
                          key={`page-roles-${rolesRenderTick}-${selectedGroup?.id ?? 'none'}`}
                          value={pageOptions}
                          className="p-datatable-sm"
                          stripedRows
                          showGridlines
                        >
                      <Column
                        field="label"
                        header="Page"
                        body={(rowData) => (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <i className={`${rowData.icon} text-blue-600 text-sm`}></i>
                            </div>
                            <div>
                              <span className="font-medium text-gray-900">{rowData.label}</span>
                              <div className="text-sm text-gray-500">({rowData.value})</div>
                            </div>
                          </div>
                        )}
                        style={{ width: '60%' }}
                      />
                      <Column
                        field="role"
                        header="Role"
                        body={(rowData) => {
                          // Role hiện tại: ưu tiên pending (UI value), nếu không có thì map từ backend value sang UI
                          const backendRole = selectedGroup.page_roles?.find(pr => pr.page_code === rowData.value)?.role;
                          const currentRole = (pendingRoleChanges && Object.prototype.hasOwnProperty.call(pendingRoleChanges, rowData.value))
                            ? pendingRoleChanges[rowData.value]
                            : (backendRole ? fromApiPageRole(backendRole) : 'guest');

                          return (
                            <Dropdown
                              key={`${rowData.value}-${currentRole}`}
                              value={currentRole}
                              options={roleOptions} // 5 role cố định (admin/editor/curator/viewer/guest)
                              optionLabel="label"
                              optionValue="value"
                              onChange={(e) => handleUpdatePageRole(rowData.value, e.value)}
                              className="w-full"
                            />
                          );
                        }}
                        style={{ width: '40%' }}
                        />
                        </DataTable>
                      </div>
                    <div className="flex justify-end mt-4">
                      <Button
                        label="Save"
                        icon="pi pi-save"
                        className="p-button-primary"
                        onClick={handleSavePageRoles}
                        disabled={Object.keys(pendingRoleChanges).length === 0 || isSavingRoles}
                        loading={isSavingRoles}
                      />
                    </div>
                  </div>
                </Card>
              </div>

              {/* Group Members Section */}
              <div className="col-span-4">
                <Card className="h-full">
                  <div className="relative">
                    <InsetSpinner loading={usersLoading} />
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">
                        Group Members ({selectedGroup.users?.length || 0})
                      </h4>
                      <div className="flex gap-2">
                        {selectedUsersForDelete.length > 0 && (
                          <Button
                            label={`Delete ${selectedUsersForDelete.length} User${selectedUsersForDelete.length !== 1 ? 's' : ''}`}
                            icon="pi pi-trash"
                            onClick={openBulkDeleteDialog}
                            className="p-button-danger p-button-sm"
                            size="small"
                          />
                        )}
                        <Button
                          label="Add Users"
                          icon="pi pi-user-plus"
                          onClick={() => openAddUsersDialog(selectedGroup)}
                          className="p-button-primary p-button-sm"
                        />
                      </div>
                    </div>

                    {selectedGroup.users && selectedGroup.users.length > 0 ? (
                      <DataTable
                        value={selectedGroup.users}
                        className="p-datatable-sm"
                        stripedRows
                        showGridlines
                        selection={selectedUsersForDelete}
                        onSelectionChange={(e) => setSelectedUsersForDelete(e.value)}
                        dataKey="id"
                        selectionMode="multiple"
                      >
                        <Column
                          selectionMode="multiple"
                          headerStyle={{ width: '3rem' }}
                        />
                        <Column
                          field="email"
                          header="Email"
                          className="text-gray-600"
                        />
                        <Column
                          header="Actions"
                          body={(rowData) => (
                            <Button
                              icon="pi pi-trash"
                              rounded
                              text
                              severity="danger"
                              size="small"
                              onClick={() => openRemoveUserDialog(rowData)}
                              tooltip="Remove from group"
                            />
                          )}
                          style={{ width: '80px' }}
                        />
                      </DataTable>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <i className="pi pi-users text-3xl mb-3 block"></i>
                        <p>No users in this group</p>
                        <Button
                          label="Add First User"
                          icon="pi pi-plus"
                          onClick={() => openAddUsersDialog(selectedGroup)}
                          className="p-button-text mt-2"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <div className="text-center text-gray-500">
                <i className="pi pi-arrow-left text-3xl mb-3 block"></i>
                <h3 className="text-lg font-medium mb-2">Select a Group</h3>
                <p>Choose a group from the left panel to manage its roles and members</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Create/Edit Group Dialog */}
      <Dialog
        visible={showGroupDialog}
        onHide={() => setShowGroupDialog(false)}
        header={selectedGroup ? "Edit Group" : "Create Group"}
        footer={
          <div className="flex gap-2 justify-end">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setShowGroupDialog(false)}
              className="p-button-text"
            />
            <Button
              label={selectedGroup ? "Update" : "Create"}
              icon="pi pi-check"
              onClick={selectedGroup ? handleUpdateGroup : handleCreateGroup}
              disabled={!groupForm.name || loading}
              className="p-button-primary"
            />
          </div>
        }
        className="w-full max-w-md"
        modal
      >
        <div className="flex flex-col gap-4 p-4">
          <div className="field">
            <label htmlFor="group-name" className="block text-sm font-medium text-gray-700 mb-2">
              Group Name *
            </label>
            <InputText
              id="group-name"
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
              className="w-full"
              autoFocus
              required
              placeholder="Enter group name"
            />
          </div>
          <div className="field">
            <label htmlFor="group-description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <InputTextarea
              id="group-description"
              value={groupForm.description}
              onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
              className="w-full"
              rows={3}
              placeholder="Enter group description (optional)"
            />
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ComfirmDialog
        visible={showDeleteDialog}
        onHide={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteGroup}
        title="Delete Group"
        message={`Are you sure you want to delete group "${selectedGroup?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
      />

      {/* Remove User Confirmation Dialog */}
      <ComfirmDialog
        visible={showRemoveUserDialog}
        onHide={() => setShowRemoveUserDialog(false)}
        onConfirm={() => handleRemoveUserFromGroup(userToRemove?.id)}
        title="Remove User from Group"
        message={`Are you sure you want to remove "${userToRemove?.display_name || userToRemove?.email}" from group "${selectedGroup?.name}"?`}
        confirmLabel="Remove"
        cancelLabel="Cancel"
        type="danger"
      />

      {/* Bulk Delete Users Confirmation Dialog */}
      <ComfirmDialog
        visible={showBulkDeleteDialog}
        onHide={() => setShowBulkDeleteDialog(false)}
        onConfirm={handleBulkDeleteUsers}
        title="Remove Users from Group"
        message={`Are you sure you want to remove ${selectedUsersForDelete.length} user${selectedUsersForDelete.length !== 1 ? 's' : ''} from group "${selectedGroup?.name}"? This action cannot be undone.`}
        confirmLabel={`Remove ${selectedUsersForDelete.length} User${selectedUsersForDelete.length !== 1 ? 's' : ''}`}
        cancelLabel="Cancel"
        type="danger"
      />

      {/* Add Users Dialog */}
      <Dialog
        visible={showAddUsersDialog}
        onHide={() => setShowAddUsersDialog(false)}
        header={`Add Users to ${selectedGroup?.name}`}
        draggable={false}
        footer={
          <div className="flex gap-2 justify-end">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setShowAddUsersDialog(false)}
              className="p-button-text"
            />
            <Button
              label={`Add ${selectedUsers.length} User${selectedUsers.length !== 1 ? 's' : ''}`}
              icon="pi pi-plus"
              onClick={handleAddUsersToGroup}
              disabled={selectedUsers.length === 0 || loading}
              className="p-button-primary"
            />
          </div>
        }
        className="w-full max-w-2xl"
        modal
      >
        <div className="space-y-4">
          <p className="text-gray-600">Select users to add to this group:</p>
          <MultiSelect
            value={selectedUsers}
            options={availableUsers.map(user => ({
              label: `${user.display_name} (${user.email})`,
              value: user.id
            }))}
            onChange={(e) => setSelectedUsers(e.value)}
            placeholder="Select users to add"
            className="w-full"
            filter
            showSelectAll
            selectAllLabel="Select All"
            maxSelectedLabels={3}
            display="chip"
          />
          {availableUsers.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              <i className="pi pi-users text-2xl mb-2 block"></i>
              <p>All users are already members of this group</p>
            </div>
          )}
        </div>
      </Dialog>

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setGroupsError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default GroupManagement;
