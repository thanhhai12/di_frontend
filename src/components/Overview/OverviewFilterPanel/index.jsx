import React from 'react';
import MyDateRangePicker from "../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useMemo, useEffect } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { MultiSelect } from "primereact/multiselect";
import { useNavigate } from 'react-router-dom';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Link } from 'react-router-dom';
import { Card } from 'primereact/card';
import InsetSpinner from "../../InsetSpinner";

const groupByOptions = [
  { label: 'Project', value: 'app_full_name' },
  { label: 'Channel', value: 'channel_id' },
  { label: 'Campaign', value: 'campaign_network' },
]
const defaultGroupBy = 'app_full_name';

// Default: 7 ngày gần nhất, không tính hôm nay
function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

const OverviewFilterPanel = React.memo(function OverviewFilterPanel({ fetchingChartData, onClose, filtersLoaded, localKey, appliedAdvancedFilterCount, projectList }) {
  const savedFilterValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return {};
    }
  }, [localKey.filterValue, filtersLoaded]);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [groupBy, setGroupBy] = useState(defaultGroupBy);
  useEffect(() => {
    const defaultRange = getDefaultDateRange();
    setStartDate(savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : defaultRange.start);
    setEndDate(savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : defaultRange.end);
    setSelectedProjects((savedFilterValues?.appBundleIds || []).map(item => ({ app_bundle_id: item })));
    setGroupBy(savedFilterValues?.groupBy ?? defaultGroupBy);
  }, [savedFilterValues, filtersLoaded]);

  const [myProjectList, setMyProjectList] = useState([]);

  useEffect(() => {
    let ignore = false;
    const fetchGames = async () => {
      try {
        const response = await fetch(`${window.env.API_URL}/api/game-list/project-platforms/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (!ignore) setMyProjectList(Array.isArray(data) ? data : []);
      } catch (error) {
        if (!ignore) console.error("Error fetching games:", error);
      }
    };
    fetchGames();
    return () => { ignore = true; };
  }, []);

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      startDate: startDate,
      endDate: endDate,
      appBundleIds: selectedProjects.filter(x => x).map((item) => item.app_bundle_id),
      groupBy: groupBy
    }

    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedFilterValues &&
        JSON.stringify(savedFilterValues[key]) != JSON.stringify(value)
      ) {
        change = true
      }
    })

    if (!change && savedFilterValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL"
      }
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK"
    }
  }
  const onRefresh = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "SAVED" })
      return
    }
    // console.log('data:', data);
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket))
    const timestamp = JSON.stringify(Date.now())
    localStorage.setItem(localKey.filterId, timestamp)
    const params = new URLSearchParams(window.location.search);
    params.set(localKey.filterValue, JSON.stringify(data.ticket));
    params.set(localKey.filterId, timestamp);
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
    onClose({ status: "SAVED" })
  }


  return (
    <Card className="w-full text-xs">
      <h2 className="text-base font-bold text-gray-700">Filter panel</h2>
      <div className="flex mb-4 justify-end items-center gap-4">
        <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs">
          <div className="flex flex-col items-center">
            <i className="pi pi-calendar text-indigo-500 text-lg mr-2" />
            <div className="text-[10px] text-gray-500 font-semibold mb-1">Date range</div>
          </div>
          <div className="text-xs mr-2">
            <MyDateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              className="text-xs"
              vertical
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            icon="pi pi-filter"
            label="More filters"
            outlined
            className="flex items-center"
            onClick={() => onClose({ status: 'MORE_FILTERS' })}
          />
          {appliedAdvancedFilterCount >= 0 && (
            <span className="ml-2 text-xs text-grey-600 whitespace-nowrap">{appliedAdvancedFilterCount} filters applied</span>
          )}
        </div>
      </div>

      <div className="shadow ring ring-gray-200 rounded overflow-hidden relative ">
        <InsetSpinner loading={fetchingChartData} />
        <DataTable
          value={projectList}
          size="small"
          emptyMessage="No project found."
          // className="shadow rounded"
          scrollable
          scrollHeight="300px"
          selectionMode="checkbox"
          dataKey="app_bundle_id"
          selection={selectedProjects}
          onSelectionChange={(e) => setSelectedProjects(e.value)}
          showGridlines
        >
          <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
          <Column field="app_full_name" header="Project" sortable
            body={(rowData) => {
              const project = myProjectList.find(game => game.app_bundle_id === rowData.app_bundle_id)
              const iconSrc = project?.project?.icon_url;
              const url = project?.app_id ? `/${project?.app_id}` : null
              return (
                <span className='flex items-center'>
                  {iconSrc && (
                    <img src={iconSrc} alt={rowData.app_full_name} className="w-9 h-9 rounded-full mr-2" />
                  )}
                  <Link to={url} className={`${url ? "text-blue-700" : null}`}>
                    {rowData.app_full_name}
                  </Link>
                </span>
              )
            }}
          />
          <Column field="ad_revenue" header="Ad rev" sortable
            body={(rowData) => (
              <span>
                {(rowData.ad_revenue || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="cost" header="Cost" sortable
            body={(rowData) => (
              <span>
                {(rowData.cost || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="daily_active_users" header="DAU" sortable />
          <Column field="eCPI" header="eCPI" sortable
            body={(rowData) => (
              <span>
                {(rowData.eCPI || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="eCPM" header="eCPM" sortable
            body={(rowData) => (
              <span>
                {(rowData.eCPM || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="iap_count" header="IAP count" sortable />
          <Column field="iap_revenue" header="IAP rev" sortable
            body={(rowData) => (
              <span>
                {(rowData.iap_revenue || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="installs" header="Installs" sortable />
          <Column field="pay_rate" header="Pay rate" sortable
            body={(rowData) => (
              <span>
                {((rowData.pay_rate || 0) * 100).toFixed(1)}%
              </span>
            )}
          />
          <Column field="profit" header="Profit" sortable
            body={(rowData) => (
              <span>
                {(rowData.profit || 0).toFixed(1)}
              </span>
            )}
          />
          <Column field="revenue" header="Rev" sortable
            body={(rowData) => (
              <span>
                {(rowData.revenue || 0).toFixed(1)}
              </span>
            )}
          />
        </DataTable>
      </div>

      <div className="flex justify-end items-center mt-4">
        <Button
          label="Refresh"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-sm rounded-lg shadow-sm text-sm"
          onClick={onRefresh}
        />
      </div>
    </Card>
  )

});

export default OverviewFilterPanel