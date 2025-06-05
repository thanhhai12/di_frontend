import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner'
import { selectUserPersona, clearUserPersona } from '../../action/UserPersonaSelect';
import UserPersonaFilterBoard from './UserPersonaFilterBoard';

function UserPrsonaUserList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [itemList, setItemList] = useState([null, null, null, null, null,]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [createNew, setCreateNew] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  const rowSelected = (e) => {
    console.log(e);
    dispatch(selectUserPersona(e.value))
    navigate(`/user-persona/detail`);
  }

  const saveFilterKey = {
    filterValue: "savedUserPersonaFilterValues",
    filterId: "savedUserPersonaFilterId"
  }
  const getFilterValues = () => {
    const savedValues = JSON.parse(
      localStorage.getItem(saveFilterKey.filterValue)
    );
    const filterId = JSON.parse(
      localStorage.getItem(saveFilterKey.filterId)
    );

    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };

    const data = {
      project: selectedGame.id,

      start_date: formatLocalDate(savedValues?.startDate || new Date()),
      end_date: formatLocalDate(savedValues?.endDate || new Date()),

      date_diff_start: savedValues?.diffDateStart,
      date_diff_end: savedValues?.diffDateEnd,

      ab_test: savedValues?.experiment,
      variant: (savedValues?.variant || []).join(","),
      version: (savedValues?.version || []).join(","),
      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      include_segment: (savedValues?.includeSegment || []).join(","),
      exclude_segment: (savedValues?.excludeSegment || []).join(","),
      segment_date_diff: savedValues?.segmentDateDiff,
    }
    return [data, filterId]
  }

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        if (!selectedGame) return
        setFetchingList(true);
        const base_url = window.env.API_URL;
        const [body, filterId] = getFilterValues()
        let url_builder = `${base_url}/api/user-persona/user-list`
        url_builder += `?page=${page}`
        url_builder += `&limit=${ticketPerPage}`
        if (filterId) {
          url_builder += `&filterId=${filterId}`
        }

        const token = localStorage.getItem('userToken');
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
          setItemList(data.results);
          setTotalItems(data.total)
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
        setFetchingList(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchTickets(page, ticketPerPage);
    dispatch(selectUserPersona(null))
  }, [page, ticketPerPage, selectedGame, refreshCount]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  const closeFilterBoard = e => {
    console.log(e);
    setCreateNew(false)
    if (e.status == "SAVED") {
      setRefreshCount(refreshCount + 1)
    }
  }

  return (
    <div >
      {createNew &&
        <UserPersonaFilterBoard
          localKey={saveFilterKey}
          onClose={closeFilterBoard}
        />}

      <div className="flex justify-end" >
        <Button label="Edit Filters" onClick={() => setCreateNew(!createNew)} />
      </div>

      <div className='relative ring-2 rounded-xl mb-6'>
        <InsetSpinner loading={fetchingList} />
        <div className='flex bg-white rounded-xl p-3 mt-4'>
          User found: {totalItems}
        </div>
        <DataTable
          value={itemList}
          selectionMode="single"
          onSelectionChange={rowSelected}
          size='small'
          showGridlines
        >
          <Column field="user_pseudo_id" header="User Id"></Column>
          <Column field="install_date_utc_0" header="Install date" sortable></Column>
          <Column field="latest_active_date_utc_0" header="Last online" sortable></Column>
          <Column field="iap_count" header="IAP count" sortable></Column>
          <Column field="total_ad_revenue" header="Total revenue" sortable></Column>
          <Column field="total_active_days_since_install" header="Total active days" sortable></Column>
          <Column field="country" header="Country" sortable></Column>
        </DataTable>

        <Paginator
          first={first}
          rows={ticketPerPage}
          totalRecords={totalItems}
          rowsPerPageOptions={[20, 50, 100]}
          onPageChange={onPageChange}
        />
      </div>


      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default UserPrsonaUserList;