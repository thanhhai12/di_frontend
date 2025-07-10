import MyDateRangePicker from "../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useMemo, useEffect } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { MultiSelect } from "primereact/multiselect";
import { useNavigate } from 'react-router-dom';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

const groupByOptions = [
  { label: 'Project', value: 'app_full_name' },
  { label: 'Channel', value: 'channel_id' },
  { label: 'Campaign', value: 'campaign_network' },
]
const defaultGroupBy = 'app_full_name';

function OverviewFilterPanel({ onClose, filtersLoaded, localKey, appliedAdvancedFilterCount, projectList }) {
  const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue))

  // Default: 7 ngày gần nhất, không tính hôm nay
  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1); // hôm qua
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
    return { start, end };
  }
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [groupBy, setGroupBy] = useState(defaultGroupBy)
  useEffect(() => {
    const defaultRange = getDefaultDateRange();
    setStartDate(savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : defaultRange.start);
    setEndDate(savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : defaultRange.end);
    setSelectedProjects((savedFilterValues?.appBundleIds || []).map(item => ({ app_bundle_id: item })))
    setGroupBy(savedFilterValues?.groupBy ?? defaultGroupBy);
  }, [filtersLoaded]);

  const [myProjectList, setMyProjectList] = useState([]);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await fetch(`${window.env.API_URL}/api/game-list/project-platforms/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setMyProjectList(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching games:", error);
      }
    };
    fetchGames();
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
    <div className="w-full bg-white p-5 rounded-2xl shadow ring-1 ring-gray-200 text-xs">
      <div className="">
        <h2 className="text-base font-bold text-gray-700">Filter panel</h2>
      </div>

      <div className="flex mb-4 justify-end items-center gap-4">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
          <i className="pi pi-calendar text-indigo-500 text-lg mr-2" />
          <div className="text-xs">
            <div className="text-[10px] text-gray-500 font-semibold mb-1">Date range</div>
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

      <DataTable
        value={projectList}
        size="small"
        emptyMessage="No project found."
        className="shadow rounded"
        scrollable
        scrollHeight="250px"
        selectionMode="checkbox"
        dataKey="app_bundle_id"
        selection={selectedProjects}
        onSelectionChange={(e) => setSelectedProjects(e.value)}
        showGridlines
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
        <Column field="app_full_name" header="Project" sortable
          body={(rowData) => {
            const iconSrc = myProjectList.find(game => game.app_bundle_id === rowData.app_bundle_id)?.project?.icon_url;
            return (
              <span className='flex items-center'>
                {iconSrc && (
                  <img src={iconSrc} alt={rowData.app_full_name} className="w-9 h-9 rounded-full mr-2" />
                )}
                {rowData.app_full_name}
              </span>
            )
          }}
        />
        <Column field="gross" header="Gross (IAP)" sortable />
        <Column field="new_users" header="New Users" sortable />
        <Column field="active_users" header="Active Users" sortable />
        <Column field="arpu" header="ARPU (IAP)" sortable />
      </DataTable>

      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
          <i className="pi pi-database text-indigo-500 text-lg mr-2" />
          <div className="text-xs">
            <div className="text-[10px] text-gray-500 font-semibold mb-1">Group by</div>
            <Dropdown
              className="flex items-center gap-2 px-2 bg-white rounded-lg shadow border border-gray-300 hover:border-blue-400 transition min-w-[200px] text-xs"
              options={groupByOptions}
              value={groupBy}
              valueTemplate={(option) => (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-700 text-sm">{option.label}</span>
                </div>
              )}
              itemTemplate={(option) => (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-700 text-sm">{option.label}</span>
                </div>
              )}
              onChange={e => { setGroupBy(e.value) }}
              placeholder="Select..."
              panelClassName="z-50 text-sm"
            />
          </div>
        </div>
        <Button
          label="Refresh"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-sm rounded-lg shadow-sm text-sm"
          onClick={onRefresh}
        />
      </div>
    </div>
  )

}

export default OverviewFilterPanel