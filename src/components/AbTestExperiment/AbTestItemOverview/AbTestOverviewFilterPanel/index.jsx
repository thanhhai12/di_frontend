import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useMemo } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { MultiSelect } from "primereact/multiselect";
import { useNavigate } from 'react-router-dom';

function AbTestOverviewFilterPanel({ onClose, chartData, localKey, appliedAdvancedFilterCount, retentionDateDiff, setRetentionDateDiff }) {
  const navigate = useNavigate();
  const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue))

  const sourceDataOptions = [
    { label: 'MMP', value: 'mmp' },
    { label: 'Ingame', value: 'ingame' },
  ]
  // Default: Ingame source data
  const currentSourceData = savedFilterValues?.sourceData ?? 'ingame';
  const [sourceData, setSourceData] = useState(currentSourceData)

  // Default: 7 ngày gần nhất, không tính hôm nay
  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1); // hôm qua
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
    return { start, end };
  }
  const defaultRange = getDefaultDateRange();
  const currentStartDate = savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : defaultRange.start;
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : defaultRange.end;
  const [endDate, setEndDate] = useState(currentEndDate);


  const activityMetricOptions = [
    { name: "Ads impression", value: "ads_impression" },
    { name: "Revenue", value: "revenue" },
    { name: "Retention", value: "retention" },
    { name: "IAP", value: "iap" },
  ];
  // Default: Retention
  const [selectedActivityMetric, setSelectedActivityMetric] = useState(savedFilterValues?.selectedActivityMetric ?? 'retention');
  // Nếu là retention thì metrics mặc định là ['retention']
  const defaultMetricOptions = (savedFilterValues?.selectedActivityMetric ?? 'retention') === 'retention'
    ? ['retention']
    : (savedFilterValues?.metricOptions || []);
  const [selectedMetricOptions, setSelectedMetricOptions] = useState(defaultMetricOptions);

  const metricOptions = {
    ads_impression: [
      { name: "banner_imp", value: "banner_imp" },
      { name: "inter_imp", value: "inter_imp" },
      { name: "appopen_imp", value: "appopen_imp" },
      { name: "reward_imp", value: "reward_imp" },
    ],
    retention: [{ name: "retention", value: "retention" }],
    iap: [{ name: "iap_rate", value: "iap_count" }],
    revenue: [
      { name: "iap_rev", value: "iap_rev" },
      { name: "reward_rev", value: "reward_rev" },
      { name: "inter_rev", value: "inter_rev" },
      { name: "banner_rev", value: "banner_rev" },
      { name: "appopen_rev", value: "appopen_rev" },
    ],
  };

  // Lấy retentionOptions từ chartData nếu có, nếu không thì mặc định [1,2,3,4,5,6,7]
  const retentionOptions = useMemo(() => {
    if (!chartData || !chartData.metric_by_date_retention) return ["1", "2", "3", "4", "5", "6", "7"];
    const chartRetentionData = chartData.metric_by_date_retention;
    const variant = Object.keys(chartRetentionData)[0];
    const arr = Object.keys(chartRetentionData[variant] || {}).filter(x => x != null);
    return arr.length > 0 ? arr : ["1", "2", "3", "4", "5", "6", "7"];
  }, [chartData]);

  const setMetrics = (e) => {
    // console.log(e);
    setSelectedActivityMetric(e.value);
    const selectedChartMetric = metricOptions[e.value].map(
      (item) => item.value
    );
    setSelectedMetricOptions(selectedChartMetric);
  };

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      sourceData: sourceData,
      startDate: startDate,
      endDate: endDate,
      selectedActivityMetric: selectedActivityMetric,
      metricOptions: selectedMetricOptions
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
    navigate(`${window.location.pathname}?${params.toString()}`);
    onClose({ status: "SAVED" })
  }


  return (
    <div className="w-full bg-white p-5 rounded-2xl shadow ring-1 ring-gray-200 text-xs">
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-700">Filter panel</h2>
      </div>
      <div className="flex flex-wrap gap-4 w-full mb-3">
        {/* Date range */}
        <div className="flex min-w-[220px]">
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
              />
            </div>
          </div>
        </div>
        {/* Source */}
        <div className="flex min-w-[180px]">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
            <i className="pi pi-database text-indigo-500 text-lg mr-2" />
            <div className="text-xs">
              <div className="text-[10px] text-gray-500 font-semibold mb-1">Source</div>
              <Dropdown
                className="flex items-center gap-2 px-2 bg-white rounded-lg shadow border border-gray-300 hover:border-blue-400 transition min-w-[200px] text-xs"
                options={sourceDataOptions}
                value={sourceData}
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
                onChange={e => { setSourceData(e.value) }}
                placeholder="Select..."
                panelClassName="z-50 text-sm"
              />
            </div>
          </div>
        </div>
        {/* Metrics */}
        <div className="flex min-w-[180px]">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
            <i className="pi pi-chart-bar text-indigo-500 text-lg mr-2" />
            <div>
              <div className="text-[10px] text-gray-500 font-semibold mb-1">Metrics</div>
              <Dropdown
                value={selectedActivityMetric}
                valueTemplate={(option) => (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-700 text-sm">{option.name}</span>
                  </div>
                )}
                itemTemplate={(option) => (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-700 text-sm">{option.name}</span>
                  </div>
                )}
                onChange={setMetrics}
                options={activityMetricOptions}
                optionLabel="name"
                placeholder="Select a metric type"
                className="flex items-center gap-2 px-2 bg-white rounded-lg shadow border border-gray-300 hover:border-blue-400 transition min-w-[200px] text-xs"
                panelClassName="z-50 text-xs"
              />
            </div>
          </div>
        </div>
        {/* Breakdown by */}
        <div className="flex min-w-[180px]">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
            <i className="pi pi-sliders-h text-indigo-500 text-lg mr-2" />
            <div>
              <div className="text-[10px] text-gray-500 font-semibold mb-1">Breakdown by</div>
              {selectedActivityMetric === 'retention' ? (
                <Dropdown
                  options={retentionOptions}
                  value={retentionDateDiff}
                  valueTemplate={(option) => (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-700 text-sm">date_diff={option}</span>
                    </div>
                  )}
                  itemTemplate={(option) => (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-700 text-sm">{option}</span>
                    </div>
                  )}
                  onChange={e => setRetentionDateDiff(e.value)}
                  placeholder="Date Diff"
                  className="flex items-center gap-2 px-2 bg-white rounded-lg shadow border border-gray-300 hover:border-blue-400 transition min-w-[200px] text-xs"
                  panelClassName="z-50 text-xs"
                />
              ) : (
                <MultiSelect
                  value={selectedMetricOptions}
                  valueTemplate={(options) => (
                    <div className="flex flex-wrap gap-1 text-sm">
                      {(Array.isArray(options) ? options : []).map((option, idx) => (
                        <span key={option.value || idx} className="text-gray-800 text-sm">{option.name}</span>
                      ))}
                    </div>
                  )}
                  itemTemplate={(option) => (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-700 text-sm">{option.name}</span>
                    </div>
                  )}
                  onChange={(e) => setSelectedMetricOptions(e.value)}
                  options={metricOptions[selectedActivityMetric] || []}
                  optionLabel="name"
                  placeholder="Breakdown by"
                  maxSelectedLabels={2}
                  className="w-full xs:w-[140px] sm:w-[180px] text-xs"
                  panelClassName="z-50 text-xs"
                  style={{ fontSize: '0.875rem' }}
                  display="chip"
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center mt-2">
        <div className="flex items-center">
          <Button
            icon="pi pi-filter"
            label="More filters"
            outlined
            className="flex items-center"
            onClick={() => onClose({ status: 'MORE_FILTERS' })}
          />
          {appliedAdvancedFilterCount > 0 && (
            <span className="ml-2 text-xs text-grey-600 whitespace-nowrap">{appliedAdvancedFilterCount} filters applied</span>
          )}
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

export default AbTestOverviewFilterPanel