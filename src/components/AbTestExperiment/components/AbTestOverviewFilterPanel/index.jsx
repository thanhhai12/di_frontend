import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';

// Default: 7 ngày gần nhất, không tính hôm nay
function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

function AbTestOverviewFilterPanel({ 
  onClose, 
  filtersLoaded, 
  localKey, 
  appliedAdvancedFilterCount
}) {
  const navigate = useNavigate();
  const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue))

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    const defaultRange = getDefaultDateRange();
    setStartDate(savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : defaultRange.start);
    setEndDate(savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : defaultRange.end);
  }, [filtersLoaded]);

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      startDate: startDate,
      endDate: endDate,
    }
    console.log(ticket);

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
      onClose({ status: "PANEL_REFRESH" })
      return
    }
    // console.log('data:', data);
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket))
    const timestamp = JSON.stringify(Date.now())
    localStorage.setItem(localKey.filterId, timestamp)
    const params = new URLSearchParams(window.location.search);
    params.set(localKey.filterValue, JSON.stringify(data.ticket));
    params.set(localKey.filterId, timestamp);
    navigate(`${window.location.pathname}?${params.toString()}`);
    onClose({ status: "PANEL_REFRESH" })
  }

  return (
    <div className="col-span-12 xl:col-span-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-indigo-100 dark:border-gray-700 p-4 h-full">
        <div className="mb-3">
          <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200">Filter Panel</h4>
        </div>

        {/* Row 1: Date Range */}
        <div className="grid grid-cols-1 gap-3 mb-3">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2 gap-3">
            {/* Date Range */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="text-xs min-w-0 flex-1">
                <div className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold mb-1">Date Range</div>
                <div className="min-w-0">
                  <MyDateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: More Filters */}
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Button
              icon="pi pi-filter"
              label="More filters"
              outlined
              className="flex items-center"
              onClick={() => onClose({ status: "MORE_FILTERS" })}
            />
            {appliedAdvancedFilterCount > 0 && (
              <span className="ml-2 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                {appliedAdvancedFilterCount} filters applied
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AbTestOverviewFilterPanel