import { useState, useEffect, useMemo } from "react";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";

function PermissionSetter({ groupId, initialPermissions, onPermissionsUpdated }) {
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
  };

  const changed = JSON.stringify(checked.sort()) !== JSON.stringify(original.sort());

  return (
    <div>
      <h3 className="font-semibold mb-2 text-lg">Permissions</h3>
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
      {changed && (
        <div className="flex gap-2">
          <Button
            label={saving ? "Saving..." : "Save"}
            icon="pi pi-save"
            onClick={handleSave}
            disabled={saving}
            className="p-button-success"
          />
          <Button
            label="Cancel"
            icon="pi pi-times"
            onClick={handleCancel}
            disabled={saving}
            className="p-button-secondary"
          />
        </div>
      )}
    </div>
  );
}

export default PermissionSetter;