import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';

function InviteUserForm({ visible, onHide, onSubmit, loading = false }) {
  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: null,
    group: null
  });
  const [groups, setGroups] = useState([]);

  const roleOptions = [
    { label: "Guest", value: "guest" },
    { label: "Viewer", value: "viewer" },
    { label: "Editor", value: "editor" },
    { label: "Administrator", value: "admin" },
  ];

  // Fetch groups when component mounts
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
          console.error('Failed to fetch groups');
          setGroups([]);
        }
      } catch (error) {
        console.error('Error fetching groups:', error);
        setGroups([]);
      }
    };

    if (visible) {
      fetchGroups();
    }
  }, [visible]);

  // Reset form when dialog is hidden
  useEffect(() => {
    if (!visible) {
      setInviteForm({
        email: "",
        role: null,
        group: null
      });
    }
  }, [visible]);

  const handleSubmit = async () => {
    if (!inviteForm.email || !inviteForm.role) {
      return;
    }

    try {
      await onSubmit(inviteForm);
      // Form will be reset by the useEffect when visible becomes false
    } catch (error) {
      console.error('Error submitting invite form:', error);
    }
  };

  const isFormValid = inviteForm.email && inviteForm.role;

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header="Invite a User"
      footer={
        <div className="flex gap-2 justify-end">
          <Button
            label="Cancel"
            icon="pi pi-times"
            onClick={onHide}
            className="p-button-text"
          />
          <Button
            label="Send Invite"
            icon="pi pi-send"
            onClick={handleSubmit}
            disabled={!isFormValid || loading}
            loading={loading}
            className="p-button-primary"
          />
        </div>
      }
      className="w-full max-w-md"
      modal
    >
      <div className="flex flex-col gap-6 p-4">
        <div className="field">
          <label htmlFor="invite-email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <InputText
            id="invite-email"
            value={inviteForm.email}
            onChange={(e) =>
              setInviteForm({ ...inviteForm, email: e.target.value })
            }
            className="w-full"
            autoFocus
            type="email"
            required
            placeholder="Enter user's email address"
          />
        </div>

        <div className="field">
          <label htmlFor="invite-role" className="block text-sm font-medium text-gray-700 mb-2">
            Role *
          </label>
          <Dropdown
            id="invite-role"
            value={inviteForm.role}
            options={roleOptions}
            placeholder="Select a role"
            onChange={(e) =>
              setInviteForm({ ...inviteForm, role: e.value })
            }
            className="w-full"
          />
        </div>

        <div className="field">
          <label htmlFor="invite-group" className="block text-sm font-medium text-gray-700 mb-2">
            Group (Optional)
          </label>
          <Dropdown
            id="invite-group"
            value={inviteForm.group}
            options={Array.isArray(groups) ? groups.map(item => ({ value: item.id, label: item.name })) : []}
            placeholder="Select a group"
            onChange={(e) =>
              setInviteForm({ ...inviteForm, group: e.value })
            }
            className="w-full"
          />
        </div>
      </div>
    </Dialog>
  );
}

export default InviteUserForm;
