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

  const roleOptions = [
    { label: "Guest", value: "guest" },
    { label: "User", value: "user" },
    { label: "Administrator", value: "admin" },
  ]

  const toggleCreateNew = () => {
    setCreateNew(!createNew);
  }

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
        options={roleOptions}
        placeholder='Select a role'
        onChange={(e) => options.editorCallback(e.value)}
      />
    )
  }
  const lastLoginStatus = (rowData) => {
    return rowData.last_login ? "Logged in" : "Pending"
  }

  const onRoleEditComplete = async (e) => {
    console.log(e);
    if (e.data.role == e.newData.role) {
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
          role: e.newData.role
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

  return (
    <div >
      <div className="relative" >
        <Button label="Invite user" onClick={toggleCreateNew} />
      </div>
      <div className="h-[20px] relative"></div>

      <DataTable
        value={ticketList}
        editMode="row"
        dataKey="id"
        loading={fetchingTicketList}
        onRowEditComplete={onRoleEditComplete}
        size='small'
      >
        <Column field="id" header="ID"></Column>
        <Column field="display_name" header="Display Name"></Column>
        <Column field="email" header="Email"></Column>
        <Column field="role" header="Role" body={roleLabel} editor={roleEditor} style={{ width: '300px' }}></Column>
        <Column field="last_login" body={lastLoginStatus} header="Status"></Column>
        <Column rowEditor bodyStyle={{ textAlign: 'center' }}></Column>
        <Column body={deleteAction}></Column>
      </DataTable>

      <Paginator
        first={first}
        rows={ticketPerPage}
        totalRecords={totalTickets}
        rowsPerPageOptions={[10, 20, 30]}
        onPageChange={onPageChange}
      />

      <Dialog
        visible={selectedUserForDelete}
        onHide={() => setSelectedUserForDelete(null)}
        header="Confirm Delete"
        footer={(
          <div>
            <Button
              label="Cancel"
              onClick={() => setSelectedUserForDelete(null)}
              className="p-button-text"
            />
            <Button label="Delete"
              onClick={handleUserDelete}
              severity="danger"
            />
          </div>
        )}
      >
        <p className="m-0">
          Are you sure you want to delete user{' '}
          <span className="font-bold">{selectedUserForDelete?.email}</span>?
        </p>
      </Dialog>

      <Dialog
        visible={createNew}
        onHide={() => setCreateNew(false)}
        header="Invite an user"
        footer={(
          <div>
            <Button
              label="Cancel"
              onClick={() => setCreateNew(null)}
              className="p-button-text"
            />
            <Button label="Invite"
              onClick={handleUserInvite}
            />
          </div>
        )}
      >
        <div className='flex flex-col px-10'>
          Email
          <InputText value={inviteUserForm.email}
            onChange={(e) => setInviteUserForm({ ...inviteUserForm, email: e.target.value })}
          />
          <div className='mt-6'>Role</div>
          <Dropdown
            value={inviteUserForm.role}
            options={roleOptions}
            placeholder='Select a role'
            onChange={(e) => setInviteUserForm({ ...inviteUserForm, role: e.value })}
          />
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