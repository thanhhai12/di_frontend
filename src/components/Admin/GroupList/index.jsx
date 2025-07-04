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

function AdminGroupList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [itemList, setItemList] = useState([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingItemList, setFetchingItemList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);
  const [refreshCount, setRefreshCount] = useState(0);

  const [createNew, setCreateNew] = useState(false);
  const [inviteUserForm, setInviteUserForm] = useState({
    name: "",
    description: "",
  })
  const [selectedUserForDelete, setSelectedUserForDelete] = useState(null);

  const toggleCreateNew = () => {
    setCreateNew(!createNew);
  }

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        setFetchingItemList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/admin/groups/`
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
          setItemList(data);
          setTotalTickets(data.total)
          setFetchingItemList(false);
        } else {
          const errorData = await response.json();
          setError(errorData);
          setFetchingItemList(false);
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
      setFetchingItemList(true);
      setSelectedUserForDelete(null);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/groups/${selectedUserForDelete.id}/delete/`;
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
        setFetchingItemList(false);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError(error);
    }
  };

  const handleUserInvite = async () => {
    try {
      setFetchingItemList(true);
      setCreateNew(false);
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/admin/groups/create/`;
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
        setFetchingItemList(false);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError(error);
    }
  }


  // Local search state
  const [searchTerm, setSearchTerm] = useState("");

  // Filtered list based on search term (name or email, case-insensitive)
  const filteredItemList = itemList.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const rowSelected = (e) => {
    navigate(`/admin/people/groups/${e.value.id}`);
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Group Management</h2>
        <Button
          label="Create Group"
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
            placeholder="Search by name"
            className="w-full"
          />
          <i className="pi pi-search ml-3"/>
        </span>
      </div>

      <div className='relative'>

        <InsetSpinner loading={fetchingItemList} />
        <DataTable
          value={filteredItemList}
          editMode="row"
          dataKey="id"
          size="small"
          paginator={false}
          emptyMessage="No groups found."
          className="shadow rounded"
          selectionMode="single"
          onSelectionChange={rowSelected}
        >
          <Column field="id" header="#" style={{ width: 60 }} />
          <Column field="name" header="Name"/>
          <Column field="description" header="Description"/>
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
            Are you sure you want to delete group{" "}
            <span className="font-bold">{selectedUserForDelete?.name}</span>?
          </p>
        </div>
      </Dialog>

      <Dialog
        visible={createNew}
        onHide={() => setCreateNew(false)}
        header="Create new group"
        footer={
          <div className="flex gap-2 justify-end">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setCreateNew(false)}
              className="p-button-text"
            />
            <Button
              label="Create"
              icon="pi pi-plus"
              onClick={handleUserInvite}
              disabled={
                !inviteUserForm.name ||
                fetchingItemList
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
              value={inviteUserForm.name}
              onChange={(e) =>
                setInviteUserForm({ ...inviteUserForm, name: e.target.value })
              }
              className="w-full"
              autoFocus
              type="email"
              required
            />
            <label htmlFor="invite-email">Name</label>
          </span>
          <span className="p-float-label mt-4">
            <InputText
              id="descg"
              value={inviteUserForm.description}
              onChange={(e) =>
                setInviteUserForm({ ...inviteUserForm, description: e.target.value })
              }
              className="w-full"
              autoFocus
              type="email"
              required
            />
            <label htmlFor="descg">Description</label>
          </span>
        </div>
      </Dialog>


      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default AdminGroupList;