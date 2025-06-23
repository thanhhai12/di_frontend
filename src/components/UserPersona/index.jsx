import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner';
import { selectUserPersona } from '../../action/UserPersonaSelect';
import UserPersonaFilterBoard from './UserPersonaFilterBoard';
import { InputText } from 'primereact/inputtext';

function UserPersonaUserList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();

  const [itemList, setItemList] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [showFilter, setShowFilter] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const isFirstRun = useRef(true);
  const [search, setSearch] = useState('');

  const [filters, setFilters] = useState({});
  const [fetchingFilters, setFetchingFilters] = useState(false);

  const saveFilterKey = useMemo(() => ({
    filterValue: "savedUserPersonaFilterValues",
    filterId: "savedUserPersonaFilterId"
  }), []);

  const formatLocalDate = useCallback((date) => {
    const d = new Date(date);
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }, []);

  const getFilterValues = useCallback(() => {
    const savedValues = JSON.parse(localStorage.getItem(saveFilterKey.filterValue));
    const filterId = JSON.parse(localStorage.getItem(saveFilterKey.filterId));
    return [{
      project: selectedGame?.id,
      start_date: formatLocalDate(savedValues?.startDate || new Date()),
      end_date: formatLocalDate(savedValues?.endDate || new Date()),
      date_diff: (savedValues?.dateDiff || []).join(","),
      session: (savedValues?.session || []).join(","),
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
    }, filterId];
  }, [saveFilterKey, selectedGame, formatLocalDate]);

  const fetchTickets = useCallback(async (page, ticketPerPage) => {
    console.log("selectedGame");
    console.log(selectedGame);
    if (!selectedGame) return;
    setFetchingList(true);
    try {
      const base_url = window.env.API_URL;
      const [body, filterId] = getFilterValues();
      let url_builder = `${base_url}/api/user-persona/user-list?page=${page}&limit=${ticketPerPage}`;
      if (filterId) url_builder += `&filterId=${filterId}`;
      if (!isFirstRun.current) {
        url_builder += `&refresh=true`;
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
        setItemList(data.results || []);
        setTotalItems(data.total || 0);
        isFirstRun.current = false;
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      setError('Error fetching user persona list.');
    } finally {
      setFetchingList(false);
    }
  }, [selectedGame, getFilterValues, refreshCount]);

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        if (!selectedGame) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/filter-values`
        url_builder += `?project_id=${selectedGame?.id}`;
        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          setFilters(data);
          setFetchingFilters(false);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchTickets(page, ticketPerPage);
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        fetchFilterValues();
        if (prevGameIdRef.current) {
          navigate(`/${selectedGame.app_id}/user-persona`)
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
    dispatch(selectUserPersona(null));
  }, [page, ticketPerPage, selectedGame, refreshCount, fetchTickets, dispatch]);

  const onPageChange = useCallback((e) => {
    setFirst(e.first);
    setPage(e.page + 1);
    setTicketPerPage(e.rows);
  }, []);

  const closeFilterBoard = useCallback((e) => {
    setShowFilter(false);
    if (e.status === "SAVED") setRefreshCount(c => c + 1);
  }, []);

  const rowSelected = useCallback((e) => {
    dispatch(selectUserPersona(e.value));
    navigate(`/${selectedGame.app_id}/user-persona/detail?user_pseudo_id=${e.value.user_pseudo_id}&install_date=${e.value.install_date}`);
  }, [dispatch, navigate, selectedGame]);

  // Search filter
  const filteredList = useMemo(() => {
    if (!search) return itemList;
    return itemList.filter(item =>
      item?.user_pseudo_id?.toLowerCase().includes(search.toLowerCase())
    );
  }, [itemList, search]);

  // Calculate yesterday (default install date)
  const getYesterday = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d;
  };
  // Get startDate and endDate from localStorage or use yesterday
  const getInstalledAtRange = useCallback(() => {
    const savedValues = JSON.parse(localStorage.getItem(saveFilterKey.filterValue));
    let startDateObj = savedValues?.startDate ? new Date(savedValues.startDate) : getYesterday();
    let endDateObj = savedValues?.endDate ? new Date(savedValues.endDate) : getYesterday();
    // Format yyyy-mm-dd
    const start = savedValues?.startDate
      ? formatLocalDate(savedValues.startDate)
      : formatLocalDate(startDateObj);
    const end = savedValues?.endDate
      ? formatLocalDate(savedValues.endDate)
      : formatLocalDate(endDateObj);
    return start === end ? start : `${start} - ${end}`;
  }, [saveFilterKey, formatLocalDate]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">User Persona List</h2>
            <span className="text-gray-500 text-sm">Manage and search user personas</span>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <div className="text-gray-700 text-sm mr-2 flex flex-col leading-tight text-right">
            <span className='text-gray-700 text-xs'>Installed at:</span>
            <span className='text-gray-700 text-sm font-semibold'>{getInstalledAtRange()}</span>
          </div>
          <Button
            icon="pi pi-filter"
            className="p-button-outlined p-button-sm"
            onClick={() => setShowFilter(true)}
            tooltip="Edit filter"
            tooltipOptions={{ position: 'bottom' }}
            label="Filter"
          />
          <Button
            icon="pi pi-refresh"
            className="p-button-outlined p-button-sm"
            onClick={() => setRefreshCount(c => c + 1)}
            tooltip="Refresh"
            tooltipOptions={{ position: 'bottom' }}
            label="Refresh"
          />
        </div>
      </div>

      {/* Filter Board */}
      {showFilter &&
        <div className='fixed inset-0 bg-gray-900/50 z-[999] flex items-center justify-center'>
          <div className='absolute z-[-1] w-full h-full' onClick={closeFilterBoard}></div>
          <div className="w-[900px]">
            <UserPersonaFilterBoard
              localKey={saveFilterKey}
              onClose={closeFilterBoard}
              filters={filters}
              fetchingFilters={fetchingFilters}
            />
          </div>
        </div>
      }

      {/* Data Table */}
      <div className="relative ring-1 ring-gray-200 rounded-xl bg-white shadow-sm mb-8 overflow-hidden">
        <InsetSpinner loading={fetchingList} />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white px-4 py-3 border-b border-gray-100 gap-2">
          <div className="text-gray-700 text-sm font-medium">
            {totalItems > 0 ? `Users found: ${totalItems}` : 'No users found.'}
          </div>
          <div className="flex items-center">
            <span className="relative">
              <InputText
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search User ID"
                className="w-44 md:w-56 p-inputtext-sm pr-8 rounded-lg border-gray-200"
                aria-label="Search by User ID"
                style={{ fontSize: 14 }}
              />
              <span className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                <i className="pi pi-search text-gray-400" />
              </span>
            </span>
          </div>
        </div>
        <DataTable
          value={filteredList}
          selectionMode="single"
          onSelectionChange={rowSelected}
          size="small"
          showGridlines={false}
          emptyMessage="No users to display"
          className="p-datatable-sm border-0"
          scrollable
          scrollHeight="600px"
          responsiveLayout="scroll"
          style={{ borderRadius: 0, border: 'none' }}
          tableStyle={{ minWidth: '900px' }}
          rowClassName={() => 'hover:bg-blue-500 transition'}
        >
          <Column
            field="user_pseudo_id"
            header="User ID"
            sortable
            style={{ minWidth: 100, justifyItems: 'left', paddingLeft: '2rem' }}
            body={rowData => (
              <span className="text-grey-700 flex ">{rowData.user_pseudo_id}</span>
            )}
          />
          <Column
            field="install_date"
            header="Install Date"
            sortable
            style={{ minWidth: 130, justifyItems: 'center' }}
            body={rowData => (
              <span className="text-gray-700 flex">{rowData.install_date}</span>
            )}
          />
          <Column
            field="last_online"
            header="Last Online"
            sortable
            style={{ minWidth: 130, justifyItems: 'center' }}
            body={rowData => (
              <span className="text-gray-700 flex">{rowData.last_online}</span>
            )}
          />
          <Column
            field="iap_count"
            header="IAP"
            sortable
            style={{ minWidth: 100, textAlign: 'center', justifyItems: 'center' }}
            body={rowData => (
              <span className="text-gray-700 flex">{rowData.iap_count}</span>
            )}
          />
          <Column
            field="total_revenue"
            header="Revenue"
            sortable
            style={{ minWidth: 100, textAlign: 'center', justifyItems: 'center' }}
            body={rowData => (
              <span className="text-green-700 flex">
                {rowData.total_revenue}
              </span>
            )}
          />
          <Column
            field="total_active_days_since_install"
            header="Active Days"
            sortable
            style={{ minWidth: 100, textAlign: 'center', justifyItems: 'center' }}
            body={rowData => (
              <span className="text-gray-700">{rowData.total_active_days_since_install}</span>
            )}
          />
          {/* <Column
            field="country"
            header="Country"
            sortable
            style={{ minWidth: 70, textAlign: 'center' }}
            body={rowData => (
              <span className="text-gray-700">{rowData.country}</span>
            )}
          /> */}
        </DataTable>

        <div className="bg-gray-50 border-t border-gray-100 px-4 py-2">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalItems}
            rowsPerPageOptions={[20, 50, 100]}
            onPageChange={onPageChange}
            className="rounded-b-xl"
            template="RowsPerPageDropdown CurrentPageReport PrevPageLink NextPageLink"
            currentPageReportTemplate="{first} - {last} of {totalRecords}"
          />
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default UserPersonaUserList;