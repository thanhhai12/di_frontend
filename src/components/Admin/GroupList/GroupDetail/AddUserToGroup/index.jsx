import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";

function AddUserToGroupDialog({ visible, groupId, onHide, onUserAdded }) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [addingUserId, setAddingUserId] = useState(null);

  // Search users API
  useEffect(() => {
    if (!visible || !search) {
      setUsers([]);
      return;
    }
    setFetching(true);
    const timeout = setTimeout(async () => {
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/users/`;
        url_builder += `?search=${encodeURIComponent(search)}`
        url_builder += "&limit=10"
        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setUsers(data.results || [])
        } else {
          const errorData = await response.json();
        }
      } catch (error) {
        console.error(error);
      } finally {
        setFetching(false)
      }
    }, 400); // debounce
    return () => clearTimeout(timeout);
  }, [search, visible]);

  // Add user to group API
  const handleAddUser = async (user) => {
    setAddingUserId(user.id);
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/admin/groups/add-user/`;
      const token = localStorage.getItem('userToken');
      const body = {
        "user_id": user.id,
        "group_id": groupId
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
        onUserAdded && onUserAdded(user);
        onHide()
      } else {
        const errorData = await response.json();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAddingUserId(null)
    }
  };

  return (
    <Dialog
      header="Add User to Group"
      visible={visible}
      style={{ width: "500px" }}
      onHide={onHide}
      modal
      footer={null}
      dismissableMask
    >
      <div className="mb-3">
        <span className="p-input-icon-left w-full">
          <InputText
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user by name or email"
            className="w-full"
            autoFocus
          />
          {/* <i className="pi pi-search" /> */}
        </span>
      </div>
      {fetching ? (
        <div className="flex justify-center py-6">
          <ProgressSpinner style={{ width: 30, height: 30 }} />
        </div>
      ) : (
        <DataTable
          value={users}
          size="small"
          emptyMessage={search ? "No users found." : "Type to search users."}
          style={{ minHeight: 120 }}
        >
          <Column field="display_name" header="Name" />
          <Column field="email" header="Email" />
          <Column
            body={(rowData) => (
              <Button
                label="Add"
                icon="pi pi-user-plus"
                size="small"
                loading={addingUserId === rowData.id}
                onClick={() => handleAddUser(rowData)}
                disabled={addingUserId && addingUserId !== rowData.id}
              />
            )}
            style={{ width: 100, textAlign: "center" }}
          />
        </DataTable>
      )}
    </Dialog>
  );
}

export default AddUserToGroupDialog;