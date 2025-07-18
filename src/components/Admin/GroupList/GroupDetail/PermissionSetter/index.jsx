import { useState, useEffect, useMemo } from "react";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";
import { Dropdown } from 'primereact/dropdown';

const roleOptions = [
  { label: "Guest", value: "guest" },
  { label: "User", value: "user" },
  { label: "Viewer", value: "viewer" },
  { label: "Editor", value: "editor" },
  { label: "Administrator", value: "admin" },
]

function PermissionSetter({ groupId, initialPermissions, onPermissionsUpdated, setGroupRole }) {
  const [permissionList, setPermissionList] = useState([]);
  const permissionOptions = useMemo(() => {
    return permissionList.map(perm => (
      {
        value: perm.code,
        label: perm.name,
        tooltip: perm.description
      }))
  }, [permissionList]);
  const [checked, setChecked] = useState(initialPermissions);
  const [original, setOriginal] = useState(initialPermissions);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [selectedGroupRole, setSelectedGroupRole] = useState(null);

  useEffect(() => {
    setChecked(initialPermissions);
    setOriginal(initialPermissions);
  }, [initialPermissions]);


  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/permissions/`
        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          }
        });
        if (response.ok) {
          const data = await response.json();
          setPermissionList(data)
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error(error);
        setError(error);
      }
    };

    fetchPermissions()
  }, []);


  const onChange = (permKey) => {
    setChecked((prev) =>
      prev.includes(permKey)
        ? prev.filter((k) => k !== permKey)
        : [...prev, permKey]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    
    if (selectedGroupRole) {
      setGroupRole(selectedGroupRole)
      setSelectedGroupRole(null)
    }

    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/admin/groups/add-permissions/`
      const token = localStorage.getItem('userToken');
      const body = {
        "group_id": groupId,
        "permission_codes": checked
      }
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(body)
      });
      if (response.ok) {
        const data = await response.json();
        onPermissionsUpdated()
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      console.error(error);
      setError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setChecked(original);
    setSelectedGroupRole(null)
  };

  const changed = JSON.stringify(checked.sort()) !== JSON.stringify(original.sort());

  return (
    <div>
      <h3 className="font-semibold mb-2 text-xl">Permissions</h3>
      <div className="flex flex-col gap-2 mb-3">
        {permissionOptions.map((perm) => (
          <div key={perm.value} className="flex items-center gap-2">
            <Checkbox
              inputId={perm.value}
              checked={checked.includes(perm.value)}
              onChange={() => onChange(perm.value)}
            />
            <label htmlFor={perm.value}>{perm.label}</label>
            <span>
              <Button
                type="button"
                icon="pi pi-question-circle"
                className="p-button-text p-button-rounded p-0"
                tooltip={perm.tooltip}
                tooltipOptions={{ position: 'right' }}
                style={{ fontSize: 18, verticalAlign: 'middle' }}
              />
            </span>
          </div>
        ))}
      </div>
      <div className='border-b border-gray-200 my-4' />
      <div className='flex flex-col'>
        <span>Set group role</span>
        <div className='flex items-center gap-2 w-full'>
          <Dropdown
            className='w-[200px]'
            options={roleOptions.filter(option => option.value !== "user")}
            placeholder='Select role'
            value={selectedGroupRole}
            onChange={(e) => setSelectedGroupRole(e.value)}
            showClear
          />
          {/* <Button
            disabled={!selectedGroupRole || fetchingTicketList}
            label='Set Role'
            onClick={setGroupRole}
          /> */}
        </div>
      </div>
      {(true) && (
        <div className="flex gap-2 mt-4 justify-end">
          <Button
            label="Cancel"
            icon="pi pi-times"
            onClick={handleCancel}
            disabled={saving || !(changed || selectedGroupRole)}
            className="p-button-secondary"
          />
          <Button
            label={saving ? "Saving..." : "Save"}
            icon="pi pi-save"
            onClick={handleSave}
            disabled={saving || !(changed || selectedGroupRole)}
          // className="p-button-success"
          />
        </div>
      )}
    </div>
  );
}

export default PermissionSetter;