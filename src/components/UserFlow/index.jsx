import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner'
import { selectUserPersona } from '../../action/UserPersonaSelect';
import UserFlowFilterBoard from './UserFlowFilterBoard';
import { incrementSankeyRefreshCount, resetSankeyRefreshCount } from '../../action/UserFlowSelect';

function UserFlowTicketList() {
  const { id } = useParams();  // Get ticket ID from URL
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const [itemList, setItemList] = useState([null, null, null, null, null,]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [editFilterId, setEditFilterId] = useState(null); // Thay cho createNew
  const [refreshCount, setRefreshCount] = useState(0);
  const isDetailView = pathname.includes('/user-flow/');

  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  const navigateToSankey = (item) => {
    // console.log(item);
    navigate(`/${selectedGame.app_id}/user-flow/${item.id}`);
    dispatch(resetSankeyRefreshCount())
  }

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        if (!selectedGame) return
        setFetchingList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/user-flow/`
        url_builder += `?project_id=${selectedGame.id}`
        url_builder += `&page=${page}`
        url_builder += `&limit=${ticketPerPage}`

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

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        if (!selectedGame) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`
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


    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        fetchFilterValues();
        if (prevGameIdRef.current) {
          navigate(`/${selectedGame.app_id}/user-flow`)
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
    dispatch(selectUserPersona(null))
  }, [selectedGame]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  const closeFilterBoard = e => {
    setEditFilterId(null);
    if (e.status == "SAVED") {
      setRefreshCount(refreshCount + 1)
      dispatch(incrementSankeyRefreshCount())
    } else if (e.status == "CREATED") {
      setRefreshCount(refreshCount + 1)
      navigateToSankey(e.item)
    }
  }

  if (isDetailView) return (
    <div className="relative w-[300px] bg-white rounded-xl p-3">
      <InsetSpinner loading={fetchingList} />
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-semibold">Path name</div>
        <Button
          icon="pi pi-plus"
          className="p-button-text p-button-sm"
          onClick={() => setEditFilterId('new')}
          tooltip="Create new path name"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
      <div className="max-h-[650px] overflow-y-auto">
        {itemList.map(item => (
          <div
            key={item?.id}
            className={`
              p-2 mb-2 rounded-lg cursor-pointer transition-colors
              hover:bg-gray-50
              ${String(item?.id) == id ? 'bg-blue-200' : 'bg-gray-100'}
            `}
            onClick={() => id != item?.id && navigateToSankey(item)}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{item?.name}</span>
              <div className="flex items-center gap-1">
                <Button
                  icon="pi pi-filter"
                  className="p-button-text p-button-sm"
                  onClick={e => {
                    e.stopPropagation();
                    setEditFilterId(item?.id);
                  }}
                  tooltip="Edit filter"
                  tooltipOptions={{ position: 'top' }}
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-text p-button-sm p-button-danger"
                  onClick={async e => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete ?')) {
                      try {
                        const base_url = window.env.API_URL;
                        const token = localStorage.getItem('userToken');
                        const response = await fetch(
                          `${base_url}/api/user-flow/${item?.id}`,
                          {
                            method: 'DELETE',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Token ${token}`,
                            },
                          }
                        );
                        if (response.ok) {
                          setRefreshCount(c => c + 1);
                          // If currently viewing this item, redirect away
                          if (String(item?.id) === id) {
                            navigate(`/${selectedGame.app_id}/user-flow`);
                          }
                        } else {
                          const errorData = await response.json();
                          setError(errorData?.detail || 'Delete failed');
                        }
                      } catch (err) {
                        setError('Delete failed');
                      }
                    }
                  }}
                  tooltip="Delete path name"
                  tooltipOptions={{ position: 'top' }}
                />
              </div>
            </div>
            {editFilterId === item?.id && (
              <div className='fixed inset-0 bg-gray-900/50 z-[999] flex items-center justify-center'>
                <div className='absolute z-[-1] w-full h-full' onClick={closeFilterBoard}></div>
                <div className="w-[900px]">
                  <UserFlowFilterBoard
                    onClose={closeFilterBoard}
                    filters={filters}
                    fetchingFilters={fetchingFilters}
                    currentTicket={item}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
        {editFilterId === 'new' && (
          <div className='fixed inset-0 bg-gray-900/50 z-[999] flex items-center justify-center'>
            <div className='absolute z-[-1] w-full h-full' onClick={closeFilterBoard}></div>
            <div className="w-[900px]">
              <UserFlowFilterBoard
                onClose={closeFilterBoard}
                filters={filters}
                fetchingFilters={fetchingFilters}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const handleDuplicate = async (rowData) => {
    if (window.confirm(`Duplicate ticket ${rowData.name}?`)) {
      try {
        const base_url = window.env.API_URL;
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${base_url}/api/user-flow/${rowData.id}/duplicate/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setRefreshCount(c => c + 1); // Gọi lại fetchTickets
          navigate(`/${selectedGame.app_id}/user-flow/${data.id}`);
        } else {
          const errorData = await response.json();
          setError(errorData?.detail || 'Duplicate failed');
        }
      } catch (err) {
        setError('Duplicate failed');
      }
    }
  }

  return (
    <div className="w-full px-4 mx-auto">
      {editFilterId &&
        <div className='fixed inset-0 bg-gray-900/50 z-[999] flex items-center justify-center'>
          <div className='absolute z-[-1] w-full h-full' onClick={closeFilterBoard}></div>
          <div className="w-[900px]">
            <UserFlowFilterBoard
              onClose={closeFilterBoard}
              filters={filters}
              fetchingFilters={fetchingFilters}
            />
          </div>
        </div>
      }

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="text-2xl font-bold text-gray-800">User Flow Reports</div>
        <div className="flex gap-2">
          <Button
            icon="pi pi-refresh"
            className="p-button-outlined p-button-sm"
            onClick={() => setRefreshCount(c => c + 1)}
            tooltip="Refresh"
            tooltipOptions={{ position: 'top' }}
            label="Refresh"
          />
          <Button
            icon="pi pi-plus"
            label="New Report"
            outlined
            className="p-button-primary p-button-sm"
            onClick={() => setEditFilterId('new')}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow ring-1 ring-gray-200 mb-6 relative overflow-hidden">
        <InsetSpinner loading={fetchingList} />
        <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50">
          <div className="font-medium text-gray-700">
            Total: <span className="font-bold">{totalItems}</span>
          </div>
          <div>
            {/* You can add search/filter controls here */}
          </div>
        </div>
        <DataTable
          value={itemList}
          selectionMode="single"
          onSelectionChange={e => navigateToSankey(e.value)}
          size="medium"
          className="p-datatable-sm"
          scrollable
          scrollHeight="400px"
          emptyMessage="No reports found."
          rowClassName={rowData => (String(rowData?.id) === id ? 'bg-blue-50' : '')}
        >
          <Column
            field="id"
            header="# ID"
            style={{ width: 60, textAlign: "center", justifyItems: 'center' }}
            body={(_, { rowIndex }) => first + rowIndex + 1}
          />
          <Column
            field="name"
            header="Report Name"
            style={{ minWidth: 60, paddingLeft: 80 }}
            body={rowData => (
              <span className="font-semibold flex">{rowData?.name}</span>
            )}
            sortable
          />
          <Column
            field="created_by"
            header="Created By"
            style={{ minWidth: 60 }}
            body={rowData => (
              <span className="text-gray-700 flex">{rowData?.created_by?.display_name}</span>
            )}
            sortable
          />
          <Column
            field="created_at"
            header="Created At"
            style={{ minWidth: 60 }}
            body={rowData => (
              <span className="text-gray-500 flex">
                {rowData?.created_at ? new Date(rowData.created_at).toLocaleString() : ''}
              </span>
            )}
            sortable
          />
          <Column
            field="event_id"
            header="Event"
            style={{ minWidth: 200, maxWidth: 300 }}
            body={rowData => {
              let values = Array.isArray(rowData?.event_id)
                ? rowData.event_id
                : (rowData?.event_id ? String(rowData.event_id).split(',') : []);
              // Nếu không chọn event_id nào thì hiển thị là full
              if (!values.length || (values.length === 1 && !values[0])) {
                return (
                  <span
                    className="block truncate"
                    style={{ maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.75rem' }}
                    title="full"
                  >
                    Full
                  </span>
                );
              }
              // Hiển thị tất cả value trên 1 dòng, cách nhau bởi dấu phẩy
              const displayText = values.join(', ');
              // Tooltip: mỗi dòng tối đa 8 value, tối đa 5 dòng
              const maxValuesPerLine = 5;
              const maxLines = 5;
              const maxValues = maxValuesPerLine * maxLines;
              let tooltipLines = [];
              for (let i = 0; i < Math.min(values.length, maxValues); i += maxValuesPerLine) {
                tooltipLines.push(values.slice(i, i + maxValuesPerLine).join(', '));
              }
              if (values.length > maxValues) {
                tooltipLines[tooltipLines.length - 1] += ', ..';
              }
              const tooltip = tooltipLines.join('\n');
              return (
                <span
                  className="block truncate"
                  style={{ maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.75rem' }}
                  title={tooltip}
                >
                  {displayText}
                  {values.length > maxValues && ' ...'}
                </span>
              );
            }}
          />
          <Column
            field="filters"
            header="Filter"
            style={{ minWidth: 200, maxWidth: 300 }}
            body={rowData => {
              // Nếu filters không có hoặc rỗng, tự build lại từ các trường filter liên quan
              let filtersObj = rowData?.filters;
              if (!filtersObj || Object.keys(filtersObj).length === 0) {
                // Các trường filter có thể có trong ticket
                const filterKeys = [
                  'date_diff', 'session', 'experiment', 'variant', 'version', 'country',
                  'channel', 'campaign', 'adgroup', 'creative',
                  'include_segment', 'exclude_segment', 'segment_date_diff',
                  'first_event', 'last_event'
                ];
                filtersObj = {};
                filterKeys.forEach(key => {
                  if (rowData && rowData[key] && rowData[key] !== '' && rowData[key] !== null && rowData[key] !== undefined) {
                    // Nếu là chuỗi có dấu phẩy thì tách thành mảng
                    if (typeof rowData[key] === 'string' && rowData[key].includes(',')) {
                      const arr = rowData[key].split(',').map(x => x.trim()).filter(x => x !== '');
                      if (arr.length > 0) filtersObj[key] = arr;
                    } else {
                      filtersObj[key] = rowData[key];
                    }
                  }
                });
              }
              // Lấy các filter đã chọn (bỏ qua value rỗng/null/undefined/[])
              const selectedFilters = Object.entries(filtersObj)
                .filter(([k, v]) => {
                  if (Array.isArray(v)) return v.length > 0;
                  return v !== undefined && v !== null && v !== '';
                })
                .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
              if (!selectedFilters.length) {
                return (
                  <span
                    className="block truncate"
                    style={{ maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.75rem' }}
                    title="Full"
                  >
                    No filter
                  </span>
                );
              }
              // Hiển thị tất cả filter đã chọn trên 1 dòng, cách nhau bởi dấu phẩy
              const displayText = selectedFilters.join('; ');
              // Tooltip: mỗi dòng tối đa 8 filter, tối đa 5 dòng
              const maxValuesPerLine = 3;
              const maxLines = 3;
              const maxValues = maxValuesPerLine * maxLines;
              let tooltipLines = [];
              for (let i = 0; i < Math.min(selectedFilters.length, maxValues); i += maxValuesPerLine) {
                tooltipLines.push(selectedFilters.slice(i, i + maxValuesPerLine).join(', '));
              }
              if (selectedFilters.length > maxValues) {
                tooltipLines[tooltipLines.length - 1] += ', ..';
              }
              const tooltip = tooltipLines.join('\n');
              return (
                <span
                  className="block truncate"
                  style={{ maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.75rem' }}
                  title={tooltip}
                >
                  {displayText}
                  {selectedFilters.length > maxValues && ' ...'}
                </span>
              );
            }}
          />
          <Column
            header="Actions"
            style={{ width: 120, textAlign: "center" }}
            body={rowData => (
              <div className="flex justify-center">
                <Button
                  icon="pi pi-copy"
                  className="p-button-sm p-button-text text-red-600 hover:bg-red-50"
                  tooltip="Duplicate ticket"
                  onClick={() => handleDuplicate(rowData)}
                  rounded
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-text p-button-sm p-button-danger"
                  tooltip="Delete"
                  tooltipOptions={{ position: 'top' }}
                  onClick={async e => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete this report?')) {
                      try {
                        const base_url = window.env.API_URL;
                        const token = localStorage.getItem('userToken');
                        const response = await fetch(
                          `${base_url}/api/user-flow/${rowData?.id}`,
                          {
                            method: 'DELETE',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Token ${token}`,
                            },
                          }
                        );
                        if (response.ok) {
                          setRefreshCount(c => c + 1);
                          if (String(rowData?.id) === id) {
                            navigate(`/${selectedGame.app_id}/user-flow`);
                          }
                        } else {
                          const errorData = await response.json();
                          setError(errorData?.detail || 'Delete failed');
                        }
                      } catch (err) {
                        setError('Delete failed');
                      }
                    }
                  }}
                />
              </div>
            )}
          />
        </DataTable>

        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalItems}
            rowsPerPageOptions={[20, 50, 100]}
            onPageChange={onPageChange}
            template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="{first} to {last} of {totalRecords}"
          />
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div >
  );
}

export default UserFlowTicketList;