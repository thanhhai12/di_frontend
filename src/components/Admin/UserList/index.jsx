import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import InsetSpinner from '../../InsetSpinner';
import { MultiSelect } from "primereact/multiselect";

function AdminUserList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [ticketList, setTicketList] = useState([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingTicketList, setFetchingTicketList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);
  const [refreshCount, setRefreshCount] = useState(0);

  const [createNew, setCreateNew] = useState(false);
  const [inviteUserForm, setInviteUserForm] = useState({
    email: "",
    role: null,
  })
  const [selectedUserForDelete, setSelectedUserForDelete] = useState(null);
  const [groups, setGroups] = useState([]);

  const roleOptions = [
    { label: "Guest", value: "guest" },
    { label: "User", value: "user" },
    { label: "Viewer", value: "viewer" },
    { label: "Editor", value: "editor" },
    { label: "Administrator", value: "admin" },
  ]

  const toggleCreateNew = () => {
    setCreateNew(!createNew);
  }

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/groups/`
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
          setGroups(data);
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

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        setFetchingTicketList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/users/`
        url_builder += `?page=${page}`
        url_builder += `&limit=${ticketPerPage}`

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
          setTicketList(data.results);
          setTotalTickets(data.total)
          setFetchingTicketList(false);
        } else {
          const errorData = await response.json();
          setError(errorData);
          setFetchingTicketList(false);
          return;
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        setError(error);
      }
    };

    fetchTickets(page, ticketPerPage);
  }, [page, ticketPerPage, refreshCount]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  const roleLabel = (rowData) => {
    return roleOptions.find(option => option.value === rowData.role).label
  }
  const roleEditor = (options) => {
    return (
      <Dropdown
        value={options.value}
        options={roleOptions.filter(x => x.value != "user")} // user depricated
        placeholder='Select a role'
        onChange={(e) => options.editorCallback(e.value)}
      />
    )
  }

  const onRowEditComplete = async (e) => {
    console.log(e);
    if ((e.data.role == e.newData.role)
      && (JSON.stringify(e.data.groups) == JSON.stringify(e.newData.groups))
    ) {
      return
    }
    try {
      setFetchingTicketList(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/admin/users/${e.data.id}/role/`
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, {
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
        const data = await response.json();
        setRefreshCount(refreshCount + 1)
      } else {
        const errorData = await response.json();
        setError(errorData);
        setFetchingTicketList(false);
        return;
      }
    } catch (error) {
      console.error('Error setting new role:', error);
      setError(error);
    }
  }

  const deleteAction = rowData => {
    return (
      <Button label='╳' rounded text severity="danger" onClick={() => confirmDelete(rowData)} />
    )
  }
  const confirmDelete = (user) => {
    setSelectedUserForDelete(user)
  };
  const handleUserDelete = async () => {
    try {
      setFetchingTicketList(true);
      setSelectedUserForDelete(null);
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
        setFetchingTicketList(false);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError(error);
    }
  };

  const handleUserInvite = async () => {
    try {
      setFetchingTicketList(true);
      setCreateNew(false);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/users/send-invite`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(inviteUserForm)
      });
      if (response.ok) {
        setFirst(0)
        setPage(1)
        setRefreshCount(refreshCount + 1);
      } else {
        const errorData = await response.json();
        setError(errorData);
        setFetchingTicketList(false);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError(error);
    }
  }

  // Helper to render colored role badges
  const roleBadge = (rowData) => {
    let colorClass = "";
    switch (rowData.role) {
      case "admin":
        colorClass = "bg-blue-100 text-blue-800";
        break;
      case "user":
        colorClass = "bg-purple-100 text-purple-800";
        break;
      case "guest":
        colorClass = "bg-gray-100 text-gray-700";
        break;
      default:
        colorClass = "bg-gray-100 text-gray-700";
    }
    return (
      <span className={`px-2 py-1 rounded font-medium text-xs ${colorClass}`}>
        {roleLabel(rowData)}
      </span>
    );
  };

  // Local search state
  const [searchTerm, setSearchTerm] = useState("");

  // Filtered list based on search term (name or email, case-insensitive)
  const filteredTicketList = ticketList.filter(
    (user) =>
      user.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">User Management</h2>
        <Button
          label="Invite User"
          icon="pi pi-user-plus"
          onClick={toggleCreateNew}
          className="p-button-info"
        />
      </div>

      <div className="flex items-center gap-2 mb-2">
        <span className="p-input-icon-left w-full max-w-xs">
          <InputText
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email"
            className="w-full"
          />
          <i className="pi pi-search ml-3" />
        </span>
      </div>

      <div className='relative'>

        <InsetSpinner loading={fetchingTicketList} />
        <DataTable
          value={filteredTicketList}
          editMode="row"
          dataKey="id"
          onRowEditComplete={onRowEditComplete}
          size="small"
          paginator={false}
          responsiveLayout="scroll"
          emptyMessage="No users found."
          className="shadow rounded"
        >
          <Column field="id" header="#" style={{ width: 60 }} />
          <Column field="display_name" header="Name" sortable />
          <Column field="email" header="Email" sortable />
          <Column
            field="role"
            header="Role"
            body={roleBadge}
            editor={roleEditor}
            style={{ width: 180 }}
          />
          <Column
            field="groups"
            header="Groups"
            body={(rowData) => {
              if (rowData.groups.length == 0 || groups.length == 0) {
                return (
                  <span className={`px-2 py-1 rounded font-medium text-xs`}>
                    No groups
                  </span>
                )
              }
              const firstGroup = rowData.groups[0]
              const firstGroupName = groups.filter(x => x.id == firstGroup)[0].name
              const remainingGroups = rowData.groups.length - 1
              return (
                <span className={`flex flex-wrap items-center px-2 py-1 rounded font-medium text-xs`}>
                  {firstGroupName}
                  <div className='bg-gray-200 px-1 rounded ml-1'>
                    {remainingGroups ? `+${remainingGroups}` : null}
                  </div>
                </span>
              )
            }}
            editor={(options) => {
              return (
                <MultiSelect
                  value={options.value}
                  options={groups.map(item => ({ value: item.id, label: item.name }))}
                  placeholder='Select groups'
                  onChange={(e) => options.editorCallback(e.value)}
                  maxSelectedLabels={0}
                />
              )
            }}
          />
          <Column
            field="last_login"
            body={rowData => (
              <span
                className={
                  rowData.last_login
                    ? "px-2 py-1 rounded text-green-700 bg-green-100 font-medium"
                    : "px-2 py-1 rounded text-yellow-800 bg-yellow-100 font-medium"
                }
              >
                {rowData.last_login ? "Live" : "Pending"}
              </span>
            )}
            header="Status"
            style={{ width: 100 }}
          />
          <Column
            rowEditor
            bodyStyle={{ textAlign: "center" }}
            style={{ width: 60 }}
          />
          <Column
            body={deleteAction}
            style={{ width: 60, textAlign: "center" }}
          />
        </DataTable>

        <div className="flex justify-end">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalTickets}
            rowsPerPageOptions={[10, 20, 30]}
            onPageChange={onPageChange}
            template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
          />
        </div>
      </div>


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
      >
        <div className="text-center">
          <i className="pi pi-exclamation-triangle text-3xl text-red-400 mb-3" />
          <p>
            Are you sure you want to delete user{" "}
            <span className="font-bold">{selectedUserForDelete?.email}</span>?
          </p>
        </div>
      </Dialog>

      <Dialog
        visible={createNew}
        onHide={() => setCreateNew(false)}
        header="Invite a User"
        footer={
          <div className="flex gap-2 justify-end">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setCreateNew(false)}
              className="p-button-text"
            />
            <Button
              label="Invite"
              icon="pi pi-send"
              onClick={handleUserInvite}
              disabled={
                !inviteUserForm.email ||
                !inviteUserForm.role ||
                fetchingTicketList
              }
              className="p-button-info"
            />
          </div>
        }
        className="w-full max-w-md"
        modal
      >
        <div className="flex flex-col gap-4">
          <span className="p-float-label">
            <InputText
              id="invite-email"
              value={inviteUserForm.email}
              onChange={(e) =>
                setInviteUserForm({ ...inviteUserForm, email: e.target.value })
              }
              className="w-full"
              autoFocus
              type="email"
              required
            />
            <label htmlFor="invite-email">Email</label>
          </span>
          <span className="p-float-label">
            <Dropdown
              id="invite-role"
              value={inviteUserForm.role}
              options={roleOptions}
              placeholder="Select a role"
              onChange={(e) =>
                setInviteUserForm({ ...inviteUserForm, role: e.value })
              }
              className="w-full"
            />
            <label htmlFor="invite-role">Role</label>
          </span>
        </div>
      </Dialog>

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

export default AdminUserList;