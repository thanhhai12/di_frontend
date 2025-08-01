import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner'
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { getDefaultDateRange, formatLocalDate } from '../../utils/datetime';

const reportTypeLabels = {
  dynamictable: { label: "Metric Exploration", color: "bg-blue-100" },
  funnel: { label: "Funnel", color: "bg-red-100" },
  ftueanalysis: { label: "FTUE Analysis", color: "bg-green-100" },
  timelineanalysis: { label: "Timeline Analysis", color: "bg-green-100" },
  userflow: { label: "User Flow", color: "bg-yellow-100" },
}

function ExplorationTicketList() {
  const { id } = useParams();  // Get ticket ID from URL
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [itemList, setItemList] = useState([{}, {}, {}, {}, {},]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [formData, setFormData] = useState(null); // create new
  const [creating, setCreating] = useState(false)
  const editing = formData?.id

  const [refreshCount, setRefreshCount] = useState(0);
  const isDetailView = pathname.includes('/exploration/');

  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();


  const navigateTo = (item) => {
    // console.log(item);
    if (item.report_type == "dynamictable") {
      navigate(`/${selectedGame.app_id}/exploration/dynamictable/${item.id}`);
    } else if (item.report_type == "funnel") {
      navigate(`/${selectedGame.app_id}/exploration/funnel/${item.id}`);
    } else if (item.report_type == "userflow") {
      navigate(`/${selectedGame.app_id}/exploration/user-flow/${item.id}`);
    } else if (item.report_type == "ftueanalysis") {
      navigate(`/${selectedGame.app_id}/exploration/ftue-analysis/${item.id}`);
    } else if (item.report_type == "timelineanalysis") {
      navigate(`/${selectedGame.app_id}/exploration/timeline-analysis/${item.id}`);
    }
  }

  useEffect(() => {
    const fetchItems = async (page, ticketPerPage) => {
      try {
        setFetchingList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/exploration/reports?`
        url_builder += `&project_id=${selectedGame.id}`
        url_builder += `&page=${page}`
        url_builder += `&limit=${ticketPerPage}`

        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`,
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
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setFetchingList(false);
      }
    };
    if (selectedGame) {
      fetchItems(page, ticketPerPage);
    }
  }, [page, ticketPerPage, refreshCount, selectedGame]);

  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        if (prevGameIdRef.current) {
          navigate(`/${selectedGame.app_id}/exploration`)
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  const defaultFiltersValue = (reportType) => {
    const defaultRange = getDefaultDateRange();
    if (reportType == "dynamictable") {
      return {
        report_type: reportType,
        general_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
        calculation: "event_count",
        pivot: "NO_PIVOT"
      }
    }
    if (reportType == "funnel") {
      return {
        report_type: reportType,
        primary_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
        funnel_type: "non_squential",
      }
    }
    if (reportType == "userflow") {
      return {
        report_type: reportType,
        general_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
        chart_type: "1"
      }
    }
    if (reportType == "ftueanalysis") {
      return {
        report_type: reportType,
        primary_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
      }
    }
    if (reportType == "timelineanalysis") {
      return {
        report_type: reportType,
        primary_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
        minute_group_by: 1,
        time_limit: 3600
      }
    }
  }
  const [formErrors, setFormErrors] = useState({ name: false, reportType: false, message: "" });

  const validateForm = () => {
    const errors = {
      name: !formData?.name,
      reportType: !formData?.reportType,
      message: "",
    };
    if (errors.name || errors.reportType) {
      errors.message = "Please fill in all required fields.";
      setFormErrors(errors);
      return false;
    }
    setFormErrors({ name: false, reportType: false, message: "" });
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setCreating(true)
      const reportType = formData.reportType
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const data = {
        name: formData.name,
        project_id: selectedGame.id,
        report_type: reportType,
        filters: defaultFiltersValue(reportType)
      }

      const response = await fetch(`${base_url}/api/exploration/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const data = await response.json();
        removeFormData();
        setRefreshCount(c => c + 1);
        navigateTo(data)
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Create failed');
      }
    } catch (err) {
      setError('Create failed');
    } finally {
      setCreating(false)
    }
  };
  const handleEdit = async () => {
    if (!validateForm()) return;
    try {
      setCreating(true)
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const data = {
        name: formData.name,
        report_type: "",
        project_id: selectedGame.id,
      }
      const response = await fetch(`${base_url}/api/exploration/reports/${formData.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const data = await response.json();
        removeFormData();
        setRefreshCount(c => c + 1);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Edit failed');
      }
    } catch (err) {
      setError('Edit failed');
    } finally {
      setCreating(false)
    }
  };

  const handleDelete = async (rowData) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        const base_url = window.env.API_URL;
        const token = localStorage.getItem('userToken');
        const response = await fetch(
          `${base_url}/api/exploration/reports/${rowData?.id}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }
        );
        if (response.ok) {
          setRefreshCount(c => c + 1);
        } else {
          const errorData = await response.json();
          setError(errorData?.detail || 'Delete failed');
        }
      } catch (err) {
        setError('Delete failed');
      }
    }
  }

  if (isDetailView) return (
    null
  );

  const removeFormData = () => {
    setFormData(null);
    setFormErrors({ name: false, reportType: false, message: "" });
  }


  return (
    <div className="w-full px-4 mx-auto">
      <Dialog
        dismissableMask
        header={editing ? "Edit Report" : "Add new exploration"}
        visible={formData}
        style={{ width: '600px' }}
        onHide={() => removeFormData()}
        footer={
          <div className="flex justify-end gap-2">
            <Button label="Cancel" onClick={() => removeFormData()} className="p-button-text" />
            <Button
              label={creating ? "Loading..." : editing ? "Save" : "Create"}
              onClick={editing ? handleEdit : handleCreate}
              // disabled={creating || !formData?.name || !formData?.reportType}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {formErrors.message && (
            <div className="text-red-500 font-medium">{formErrors.message}</div>
          )}
          <div>
            <label className="block mb-1 font-semibold text-sm">
              Name <span className='text-red-500'>*</span>
            </label>
            <InputText
              value={formData?.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full ${formErrors.name ? "ring-1 ring-red-500" : ""}`}
              placeholder="Report name"
            />
          </div>
          <label className="block mb-1 font-semibold text-sm">
            Report type <span className='text-red-500'>*</span>
          </label>
          <div className='flex flex-wrap justify-center gap-4'>
            {
              [
                {
                  reportType: "dynamictable",
                  content: (
                    <div>
                      Metric Exploration
                    </div>
                  )
                },
                {
                  reportType: "funnel",
                  content: (
                    <div>
                      Funnel
                    </div>
                  )
                },
                {
                  reportType: "ftueanalysis",
                  content: (
                    <div>
                      FTUE analysis
                    </div>
                  )
                },
                {
                  reportType: "timelineanalysis",
                  content: (
                    <div>
                      Timeline Analysis
                    </div>
                  )
                },
                {
                  reportType: "userflow",
                  content: (
                    <div>
                      User flow
                    </div>
                  )
                },
              ].map(item => (
                <div
                  key={item.reportType}
                  className={`cursor-pointer w-[150px] h-[150px] flex justify-center items-center shadow ring-0 ring-blue-500 rounded
                    ${formData?.reportType == item.reportType ? "ring-3" : ""}
                    ${formErrors.reportType ? "border-2 border-red-500" : ""}`
                  }
                  onClick={e => setFormData({ ...formData, reportType: item.reportType })}
                >
                  {item.content}
                </div>
              ))
            }
          </div>
        </div>
      </Dialog>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="text-2xl font-bold text-gray-800">Exploration tools</div>
        <div className="flex gap-2">
          <Button
            icon="pi pi-plus"
            label="Add new exploration"
            outlined
            className="p-button-primary p-button-sm"
            onClick={() => setFormData({ name: "", reportType: "" })}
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
          onSelectionChange={e => navigateTo(e.value)}
          size="medium"
          className="p-datatable-sm"
          scrollable
          scrollHeight="60vh"
          emptyMessage="No embed dashboard found."
          rowClassName={rowData => (String(rowData?.id) === id ? 'bg-blue-50' : '')}
        >
          <Column
            field="id"
            header="#"
          />
          <Column
            field="name"
            header="Name"
          // style={{ width: '400px' }}
          />
          <Column
            field="report_type"
            header="Report Type"
            body={(rowData) => (
              <span className={`p-2 rounded-2xl ${reportTypeLabels[rowData.report_type]?.color}`}>
                {reportTypeLabels[rowData.report_type]?.label}
              </span>
            )}
          />
          <Column
            field="created_by"
            header="Created by"
            body={(rowData) => (
              <span>
                {rowData.created_by?.display_name}
              </span>
            )}
          />
          <Column
            field="created_at"
            header="Created At"
            body={(rowData) => (
              <span className='text-sm text-gray-500'>
                {rowData.created_at}
              </span>
            )}
          />
          <Column
            header="Actions"
            style={{ width: 1 }}
            body={rowData => (
              <div className="flex justify-center">
                <Button
                  icon="pi pi-pencil"
                  className="p-button-text p-button-sm"
                  tooltip="Edit name"
                  tooltipOptions={{ position: 'top' }}
                  onClick={() => setFormData({ name: rowData.name, id: rowData.id })}
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-text p-button-sm p-button-danger"
                  tooltip="Delete"
                  tooltipOptions={{ position: 'top' }}
                  onClick={() => handleDelete(rowData)}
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

export default ExplorationTicketList;