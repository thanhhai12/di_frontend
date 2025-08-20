// FunnelChartPage.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import { useSelector, useDispatch } from "react-redux";
import InsetSpinner from '../../InsetSpinner';
import ErrorMessage from '../../ErrorMessage';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useNavigate, useParams } from 'react-router-dom';
import ComparativeFilterSelector from '../../Common/ComparativeFilterSelector';
import { Badge } from 'primereact/badge';
import Plot from "react-plotly.js";
import UserPathEventSelector from '../../Common/UserPathEventSelector';
import TimelineFilterPanel from './TimelineFilterPanel';
import { InputNumber } from 'primereact/inputnumber';


export default function TimelineAnalysisChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters


  const [ticketDetail, setTicketDetail] = useState({})
  const ticketFilters = ticketDetail.filters || {}
  const [ticketNewData, setTicketNewData] = useState({})
  const hasUpdates = Object.keys(ticketNewData).length > 0
  const [fetchingTicket, setFetchingTicket] = useState(false)

  const [chartDataWithTimePrimary, setChartDataWithTimePrimary] = useState(null);
  const [chartDataWithTimeComparative, setChartDataWithTimeComparative] = useState(null);

  const [topActionCount, setTopActionCount] = useState(3); // Số lượng event hiển thị mỗi phút

  const chartDataPrimaryByMin = (chartDataWithTimePrimary || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});
  const chartDataComparativeByMin = (chartDataWithTimeComparative || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});


  // highlight events
  const allEventNames = Array.from(new Set([
    ...Object.values(chartDataPrimaryByMin).flat().map(e => e.event_name),
    ...Object.values(chartDataComparativeByMin).flat().map(e => e.event_name)
  ]))
    .filter(Boolean);
  const highlightOptions = allEventNames.map(ev => ({ label: ev, value: ev }));
  const [highlightedEvents, setHighlightedEvents] = useState([]);
  const [highlightDropdownOpen, setHighlightDropdownOpen] = useState(false);
  const [highlightSearch, setHighlightSearch] = useState("");
  const highlightFilteredOptions = highlightOptions.filter(opt =>
    opt.label.toLowerCase().includes(highlightSearch.toLowerCase())
  );
  const highlightAllChecked = highlightedEvents.length === highlightOptions.length && highlightOptions.length > 0;
  const highlightIndeterminate = highlightedEvents.length > 0 && highlightedEvents.length < highlightOptions.length;
  const handleHighlightAll = () => {
    if (highlightAllChecked) setHighlightedEvents([]);
    else setHighlightedEvents(highlightOptions.map(opt => opt.value));
  };
  const handleHighlightChange = (val) => {
    if (highlightedEvents.includes(val)) {
      setHighlightedEvents(highlightedEvents.filter(e => e !== val));
    } else {
      setHighlightedEvents([...highlightedEvents, val]);
    }
  };
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('.custom-highlight-dropdown')) setHighlightDropdownOpen(false);
    };
    if (highlightDropdownOpen) document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [highlightDropdownOpen]);



  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/timeline-analysis-chart/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setChartDataWithTimePrimary(data.primary_timeline_analysis_chart_data)
        setChartDataWithTimeComparative(data.comparative_timeline_analysis_chart_data)
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingChartData(false);
    }
  };
  const fetchTicketDetail = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  const updateTicket = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: ticketDetail.name,
          project_id: ticketDetail.project.id,
          filters: {
            report_type: "timelineanalysis",
            ...ticketNewData
          }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({})
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  useEffect(() => {
    if (refreshCount > 0) {
      updateTicket()
    } else {
      fetchTicketDetail()
    }
  }, [refreshCount]);
  useEffect(() => {
    if (true) {
      fetchChartData()
    }
  }, [ticketDetail]);


  const updateTicketData = (data) => {
    setTicketNewData({
      ...ticketNewData,
      ...data
    })
  }


  return (
    <div className="flex flex-col gap-4">
      <div className='flex items-center gap-4'>
        <Button
          icon="pi pi-arrow-left"
          label='Back'
          outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
        />
        <div className='font-bold text-sm'>
          {ticketDetail.name}
        </div>
      </div>

      <ComparativeFilterSelector
        ticketDetail={ticketDetail}
        ticketNewData={ticketNewData}
        callbackUpdate={updateTicketData}
      />

      <UserPathEventSelector
        ticketDetail={ticketDetail}
        ticketNewData={ticketNewData}
        callbackUpdate={updateTicketData}
      />

      <div className='flex justify-end'>
        <Button
          label="Apply"
          severity={hasUpdates ? 'danger' : ''}
          icon="pi pi-refresh"
          onClick={() => setRefreshCount(refreshCount + 1)}
          disabled={fetchingTicket || fetchingChartData}
        />
      </div>


      <Card className="relative mb-6 shadow-2">
        <InsetSpinner loading={fetchingChartData} />
        <div className="flex flex-col gap-2 md:gap-4">
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4">
            <i className="pi pi-clock text-orange-500"></i>
            <h2 className="text-xl font-semibold text-gray-800">Timeline Analysis</h2>
            <Badge value="Detailed" severity="warning" className="ml-2" />
            <div className="flex flex-col sm:flex-row gap-2 md:gap-4 w-full md:w-auto mt-2 md:mt-0 ml-0 md:ml-5">
              <div className="flex items-center gap-1 w-full sm:w-auto">
                <TimelineFilterPanel
                  ticketDetail={ticketDetail}
                  ticketNewData={ticketNewData}
                  callbackUpdate={updateTicketData}
                />
                <span className="text-gray-700 text-sm whitespace-nowrap ml-3">Top Action:</span>
                <InputNumber
                  min={1}
                  max={30}
                  value={topActionCount}
                  onValueChange={e => {
                    const val = e.value || 1;
                    if (val > 30) {
                      alert('Chỉ có thể chọn tối đa 30. Giá trị bạn chọn đang vượt quá phạm vi!');
                      setTopActionCount(30);
                    } else {
                      setTopActionCount(val);
                    }
                  }}
                  showButtons
                  buttonLayout="horizontal"
                  incrementButtonIcon="pi pi-chevron-up"
                  decrementButtonIcon="pi pi-chevron-down"
                  style={{ width: 48, background: 'none', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 13, padding: 0 }}
                  inputStyle={{ textAlign: 'center', background: 'none', border: 'none', fontSize: 15, padding: 0, width: 30 }}
                  incrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
                  decrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
                  className="custom-inputnumber-no-bg"
                />
              </div>
              <div className="flex items-center gap-1 w-full sm:w-auto ml-10">
                <span className='mr-3'>|</span>
                <span className="text-gray-700 text-sm whitespace-nowrap">Highlight:</span>
                <div className="relative sm:w-56 md:w-72">
                  <button
                    type="button"
                    className={`w-full flex items-center justify-between border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition shadow-sm ${highlightDropdownOpen ? 'ring-2 ring-blue-400' : ''}`}
                    onClick={() => setHighlightDropdownOpen(v => !v)}
                    style={{ boxShadow: '0 1px 4px 0 rgba(0,0,0,0.04)' }}
                  >
                    <div className="flex flex-wrap gap-1 items-center min-h-[22px]">
                      {highlightedEvents.length === 0 ? (
                        <span className="text-gray-400 text-sm">Select events</span>
                      ) : (
                        highlightedEvents.slice(0, 2).map(ev => (
                          <span key={ev} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-medium truncate max-w-[100px]">{ev}</span>
                        ))
                      )}
                      {highlightedEvents.length > 2 && (
                        <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs font-medium">+{highlightedEvents.length - 2}</span>
                      )}
                    </div>
                    <svg className="w-4 h-4 ml-2 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </button>
                  {highlightDropdownOpen && (
                    <div className="custom-highlight-dropdown absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg max-h-80 overflow-y-auto animate-fade-in shadow-lg" style={{ minWidth: 200 }}>
                      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 sticky top-0 bg-white z-10">
                        <input
                          type="checkbox"
                          checked={highlightAllChecked}
                          ref={el => { if (el) el.indeterminate = highlightIndeterminate; }}
                          onChange={handleHighlightAll}
                          className="accent-blue-500 w-4 h-4 cursor-pointer border-gray-300 rounded focus:ring-1 focus:ring-blue-400"
                          style={{ margin: 0 }}
                          aria-label="Select all"
                        />
                        <input
                          type="text"
                          className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-gray-50"
                          placeholder="Search events"
                          value={highlightSearch}
                          onChange={e => setHighlightSearch(e.target.value)}
                          autoFocus
                          style={{ minWidth: 0 }}
                        />
                        <button className="ml-1 text-gray-400 hover:text-blue-500 p-1 rounded focus:outline-none focus:bg-gray-100" onClick={() => setHighlightDropdownOpen(false)} aria-label="Close">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {highlightFilteredOptions.length === 0 && (
                          <div className="px-4 py-2 text-gray-400 text-sm">No events found</div>
                        )}
                        {highlightFilteredOptions.map(opt => (
                          <label
                            key={opt.value}
                            className={`flex items-center px-4 py-2 cursor-pointer hover:bg-blue-50 transition ${highlightedEvents.includes(opt.value) ? 'bg-blue-50' : ''}`}
                            style={{ userSelect: 'none', fontSize: 14 }}
                          >
                            <input
                              type="checkbox"
                              checked={highlightedEvents.includes(opt.value)}
                              onChange={() => handleHighlightChange(opt.value)}
                              className="accent-blue-500 w-4 h-4 mr-2 border-gray-300 rounded focus:ring-1 focus:ring-blue-400"
                              style={{ margin: 0 }}
                            />
                            <span className="truncate text-gray-700 text-sm ml-2">{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className='w-full flex justify-between'>
            <div></div>
            <span className='text-xl font-bold text-blue-600'>
              <i className="pi pi-chart-bar text-blue-500 mr-3"></i>
              Primary Cohort
            </span>
            {chartDataWithTimeComparative &&
              <>
                <span className='text-xl font-bold text-green-600'>
                  <i className="pi pi-chart-line text-green-500 mr-3"></i>
                  Comparative Cohort
                </span>
              </>
            }
            <div></div>
          </div>

          <div className="p-0 flex justify-center">
            <div className="flex flex-row gap-4 items-stretch justify-center">
              {/* Primary Cohort Column (Left) */}
              <div className="flex flex-col items-end pr-0 md:pr-2">
                {Object.keys(chartDataPrimaryByMin).map((mins, i) => (
                  <div key={mins} className="flex flex-col items-end mb-2">
                    {/* Event + Active User (Primary) */}
                    <div className="relative flex flex-row items-center mb-1">
                      <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-blue-200 shadow-sm text-blue-700 font-medium gap-2">
                        <span className="font-semibold text-blue-600">Active:</span>
                        <span>{chartDataPrimaryByMin[mins][0].active_users}</span>
                        <span className="text-xs text-blue-400">
                          ({(chartDataPrimaryByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                        </span>
                      </div>
                      {/* <div className='absolute right-[-125px] bg-white z-2 shadow rounded p-1'>
                      {i}min
                    </div> */}
                    </div>
                    {[...Array(topActionCount)]
                      .map((event, idx) => (
                        <div
                          key={idx}
                          className={`h-[50px] relative flex flex-col md:flex-row justify-end items-center hover:bg-gray-50 rounded-lg w-full transition ${highlightedEvents.includes(chartDataPrimaryByMin[mins][idx]?.event_name) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                          title={chartDataPrimaryByMin[mins][idx] ? 
                            `Event: ${chartDataPrimaryByMin[mins][idx]?.event_name}\n` +
                            `Users Triggered: ${chartDataPrimaryByMin[mins][idx]?.user_triggered?.toLocaleString()}\n` +
                            `User Rate: ${(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%\n` +
                            // Add related fields based on calculation relationships
                            (() => {
                              const item = chartDataPrimaryByMin[mins][idx];
                              
                              // Define calculation relationships based on calculation method
                              const getCalculationRelations = (calculationMethod) => {
                                const baseRelations = {
                                  'cvr': ['user_count_numerator', 'total_users'],
                                  'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
                                  'user_rate': ['user_triggered', 'total_users'],
                                  'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
                                  'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
                                  'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
                                  'ucn_ucd': ['user_count_numerator', 'user_count_denominator']
                                };

                                if (calculationMethod === 'conversion' || calculationMethod === 'mean') {
                                  return {
                                    ...baseRelations,
                                    'avg_rate': ['event_count_numerator', 'total_users'],
                                    'ecn_ecd': ['event_count_numerator', 'total_users'],
                                    'ucn_ecd': ['user_count_numerator', 'total_users']
                                  };
                                }
                                
                                return baseRelations;
                              };

                              const calculationRelations = getCalculationRelations(item.calculation_method);
                              let relatedInfo = '';
                              Object.keys(calculationRelations).forEach(calc => {
                                if (item[calc] !== undefined) {
                                  const relatedFields = calculationRelations[calc] || [];
                                  relatedFields.forEach(field => {
                                    if (item[field] !== undefined && item[field] !== null) {
                                      const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                                      relatedInfo += `${formattedField}: ${item[field]?.toLocaleString?.() || item[field]}\n`;
                                    }
                                  });
                                }
                              });
                              return relatedInfo;
                            })()
                            : ''
                          }
                        >
                          {chartDataPrimaryByMin[mins][idx] &&
                            <>
                              <div
                                className="min-w-[280px] mr-0 md:mr-6 flex-0 relative overflow-hidden flex items-center"
                                style={{ marginRight: 'auto', zIndex: 2, fontFamily: 'monospace', fontWeight: 500, color: '#374151', fontSize: 15 }}
                              >
                                <span className="truncate">{chartDataPrimaryByMin[mins][idx]?.event_name}</span>
                                <span className="ml-2 px-2 py-0.5 rounded bg-gray-200 text-gray-600 text-xs font-semibold shadow-sm">
                                  {chartDataPrimaryByMin[mins][idx]?.user_triggered} users
                                </span>
                              </div>
                              <div className="flex justify-end items-center w-full gap-0 pointer-events-none mt-1 md:mt-0" style={{ zIndex: 1 }}>
                                <div className="w-[120px] md:w-[300px] flex justify-end items-center pr-0 md:pr-4 pointer-events-auto">
                                  <div className="relative h-[18px] bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg shadow-inner" style={{ width: `${(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%`, minWidth: 8 }}>
                                    <div className="absolute left-[100%] ml-2 text-xs font-semibold text-blue-700 drop-shadow">
                                      {(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          }
                        </div>
                      ))}
                  </div>
                ))}
              </div>
              {/* Timeline (Center) */}
              <div className="w-full md:w-1/11 flex flex-col items-center gap-2 relative min-w-[60px] md:min-w-[80px]">
                {/* Solid vertical line */}
                <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1.5, background: '#4DA8DA', zIndex: 0, transform: 'translateX(-50%)' }}></div>
                {Object.keys(chartDataPrimaryByMin).map((mins, i) => (
                  <div key={mins} className="z-1" style={{ height: `${50 * topActionCount + 36}px` }}>
                    <span className="block text-center px-1 py-1 rounded bg-gray-100 text-gray-700 border border-gray-200 shadow-sm text-xs md:text-base"
                      style={{ minWidth: 40, background: '#fff', position: 'relative', zIndex: 2 }}>
                      {chartDataPrimaryByMin[mins][0].floor_mins}min
                    </span>
                  </div>
                ))}
              </div>
              {/* Comparative Cohort Column (Right) */}
              {chartDataWithTimeComparative && (
                <div className="w-full flex flex-col items-start pl-2">
                  {Object.keys(chartDataComparativeByMin).map((mins, i) => (
                    <div key={mins} className="w-full flex flex-col items-start mb-2">
                      {/* Event + Active User (Comparative) */}
                      <div className="flex flex-row items-center mb-1">
                        <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-green-200 shadow-sm text-green-700 font-medium gap-2">
                          <span className="font-semibold text-green-600">Active:</span>
                          <span>{chartDataComparativeByMin[mins][0].active_users}</span>
                          <span className="text-xs text-green-400">
                            ({(chartDataComparativeByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                      {[...Array(topActionCount)]
                        .map((event, idx) => (
                          <div
                            key={idx}
                            className={`h-[50px] flex justify-start items-center hover:bg-gray-50 rounded-lg transition ${highlightedEvents.includes(chartDataComparativeByMin[mins][idx]?.event_name) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                            title={chartDataComparativeByMin[mins][idx] ? 
                              `Event: ${chartDataComparativeByMin[mins][idx]?.event_name}\n` +
                              `Users Triggered: ${chartDataComparativeByMin[mins][idx]?.user_triggered?.toLocaleString()}\n` +
                              `User Rate: ${(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%\n` +
                              // Add related fields based on calculation relationships
                              (() => {
                                const item = chartDataComparativeByMin[mins][idx];
                                
                                // Define calculation relationships based on calculation method
                                const getCalculationRelations = (calculationMethod) => {
                                  const baseRelations = {
                                    'cvr': ['user_count_numerator', 'total_users'],
                                    'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
                                    'user_rate': ['user_triggered', 'total_users'],
                                    'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
                                    'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
                                    'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
                                    'ucn_ucd': ['user_count_numerator', 'user_count_denominator']
                                  };

                                  if (calculationMethod === 'conversion' || calculationMethod === 'mean') {
                                    return {
                                      ...baseRelations,
                                      'avg_rate': ['event_count_numerator', 'total_users'],
                                      'ecn_ecd': ['event_count_numerator', 'total_users'],
                                      'ucn_ecd': ['user_count_numerator', 'total_users']
                                    };
                                  }
                                  
                                  return baseRelations;
                                };

                                const calculationRelations = getCalculationRelations(item.calculation_method);
                                let relatedInfo = '';
                                Object.keys(calculationRelations).forEach(calc => {
                                  if (item[calc] !== undefined) {
                                    const relatedFields = calculationRelations[calc] || [];
                                    relatedFields.forEach(field => {
                                      if (item[field] !== undefined && item[field] !== null) {
                                        const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                                        relatedInfo += `${formattedField}: ${item[field]?.toLocaleString?.() || item[field]}\n`;
                                      }
                                    });
                                  }
                                });
                                return relatedInfo;
                              })()
                              : ''
                            }
                          >
                            {chartDataComparativeByMin[mins][idx] &&
                              <>
                                <div className="flex justify-start gap-0 pointer-events-none mt-1 md:mt-0" style={{ zIndex: 1 }}>
                                  <div className="w-[300px] flex justify-start items-center pl-0 md:pl-4 pointer-events-auto">
                                    <div className="relative h-[18px] bg-gradient-to-l from-green-400 to-green-600 rounded-lg shadow-inner" style={{ width: `${(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%`, minWidth: 8 }}>
                                      <div className="absolute right-[103%] ml-2 text-xs font-semibold text-green-700 drop-shadow">
                                        {(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div
                                  className="min-w-[250px] ml-6 flex-0 overflow-hidden flex items-center"
                                  style={{ zIndex: 2, fontFamily: 'monospace', fontWeight: 500, color: '#374151', fontSize: 15 }}
                                >
                                  <span className="truncate">{chartDataComparativeByMin[mins][idx]?.event_name}</span>
                                  <span className="ml-2 px-2 py-0.5 rounded bg-gray-200 text-gray-600 text-xs font-semibold shadow-sm">
                                    {chartDataComparativeByMin[mins][idx]?.user_triggered} users
                                  </span>
                                </div>
                              </>
                            }
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}
