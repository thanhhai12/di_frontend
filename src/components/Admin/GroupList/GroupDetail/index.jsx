import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../../../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import InsetSpinner from '../../../InsetSpinner';
import { MultiSelect } from "primereact/multiselect";
import AddUserToGroupDialog from './AddUserToGroup';
import PermissionSetter from './PermissionSetter';

function AdminGroupDetail() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();  // Get ticket ID from URL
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


  const [detailRefreshCount, setDetailRefreshCount] = useState(0);
  const [fetchingDetail, setFetchingDetail] = useState(false);
  const [groupDetail, setGroupDetail] = useState({});


  const roleOptions = [
    { label: "Guest", value: "guest" },
    { label: "User", value: "user" },
    { label: "Viewer", value: "viewer" },
    { label: "Editor", value: "editor" },
    { label: "Administrator", value: "admin" },
  ]

  const [selectedGroupRole, setSelectedGroupRole] = useState(null);

  const toggleCreateNew = () => {
    setCreateNew(!createNew);
  }

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        setFetchingTicketList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/groups/${id}/users/`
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
          setTicketList(data);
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

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setFetchingDetail(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/groups/${id}/`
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
          setGroupDetail(data)
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        setError(error);
      } finally {
        setFetchingDetail(false);
      }
    };

    fetchDetail();
  }, [detailRefreshCount]);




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
        options={roleOptions}
        placeholder='Select a role'
        onChange={(e) => options.editorCallback(e.value)}
      />
    )
  }

  const onRowEditComplete = async (e) => {
    console.log(e);
    if ((e.data.role == e.newData.role)
      // && (JSON.stringify(e.data.groups) == JSON.stringify(e.newData.groups))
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
          // groups: e.newData.groups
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
      const url = `${base_url}/api/admin/groups/remove-user/`;
      const token = localStorage.getItem('userToken');
      const body = {
        "user_id": selectedUserForDelete.id,
        "group_id": id
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(body)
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
    }
  };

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

  const setGroupRole = async () => {
    if (!selectedGroupRole) {
      setError("Please select a role to set for the group.");
      return;
    }

    try {
      setFetchingTicketList(true);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/groups/update_role/`;
      const token = localStorage.getItem('userToken');
      const body = {
        "role": selectedGroupRole,
        "group_id": id
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(body)
      });
      if (response.ok) {
        setRefreshCount(refreshCount + 1);
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      console.error(error);
      setError(error);
    }
  }

  return (
    <div className="space-y-1">

      {/* Group detail header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-blue-800">{groupDetail.name}</h1>
        <p className="text-gray-600">{groupDetail.description}</p>
      </div>

      <div className='flex'>
        <div className='w-full'>
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Users in Group</h2>
            <Button
              label="Add User"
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
                body={deleteAction}
                style={{ width: 60, textAlign: "center" }}
              />
            </DataTable>

            {/* <div className="flex justify-end">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalTickets}
            rowsPerPageOptions={[10, 20, 30]}
            onPageChange={onPageChange}
            template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
          />
        </div> */}
          </div>
        </div>
        <div className='relative w-[500px] bg-white ml-10 rounded-xl p-4'>
          <InsetSpinner loading={fetchingDetail} />
          <PermissionSetter
            groupId={id}
            initialPermissions={groupDetail.permissions || []}
            onPermissionsUpdated={() => setDetailRefreshCount(detailRefreshCount + 1)}
          />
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
              <Button
                disabled={!selectedGroupRole || fetchingTicketList}
                label='Set Role'
                onClick={setGroupRole}
              />
            </div>
          </div>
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
              onClick={() => setSelectedUserForDelete(null)}
              className="p-button-text"
            />
            <Button
              label="Remove"
              icon="pi pi-times"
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
            Remove user{" "}
            <span className="font-bold">{selectedUserForDelete?.email}</span>
            {" "}from group{" "}
            <span className="font-bold">{groupDetail.name}</span>
            ?
          </p>
        </div>
      </Dialog>

      <AddUserToGroupDialog
        visible={createNew}
        onHide={() => setCreateNew(false)}
        onUserAdded={() => setRefreshCount(refreshCount + 1)}
        groupId={id}
      />


      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default AdminGroupDetail;