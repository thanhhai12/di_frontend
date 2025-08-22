// FunnelChartPage.jsx
import { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useSelector } from "react-redux";
import InsetSpinner from '../../InsetSpinner';
import ErrorMessage from '../../ErrorMessage';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import { Card } from 'primereact/card';
import { useNavigate, useParams } from 'react-router-dom';
import ComparativeFilterSelector from '../../Common/ComparativeFilterSelector';
import UserPathEventSelector from '../../Common/UserPathEventSelector';
import TimelineFilterPanel from './TimelineFilterPanel';
import { InputNumber } from 'primereact/inputnumber';
import { EventsCheckboxPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

export default function TimelineAnalysisChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  const [ticketDetail, setTicketDetail] = useState({});
  const ticketFilters = ticketDetail.filters || {};
  const [ticketNewData, setTicketNewData] = useState({});
  const hasUpdates = Object.keys(ticketNewData).length > 0;
  const [fetchingTicket, setFetchingTicket] = useState(false);

  const [chartDataWithTimePrimary, setChartDataWithTimePrimary] = useState(null);
  const [chartDataWithTimeComparative, setChartDataWithTimeComparative] = useState(null);

  const [topActionCount, setTopActionCount] = useState(3);

  const chartDataPrimaryByMin = (chartDataWithTimePrimary || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) o[mins] = [item];
    else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate);
    }
    return o;
  }, {});
  const chartDataComparativeByMin = (chartDataWithTimeComparative || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) o[mins] = [item];
    else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate);
    }
    return o;
  }, {});

  // ===== Highlight events (1 list)
  const norm = (s) => String(s ?? '').trim();
  const allEventNames = Array.from(new Set([
    ...Object.values(chartDataPrimaryByMin).flat().map(e => norm(e.event_name)),
    ...Object.values(chartDataComparativeByMin).flat().map(e => norm(e.event_name))
  ])).filter(Boolean);

  const highlightOptions = useMemo(
    () => allEventNames.map(name => ({
      value: encodeURIComponent(name), // CSV-safe
      label: name,
      group: "Default Events",
    })),
    [allEventNames]
  );

  const [highlightedEvents, setHighlightedEvents] = useState([]);      // decoded labels
  const [highlightedEventsCsv, setHighlightedEventsCsv] = useState(""); // encoded csv

  // Sync selections when options change — only when needed
  useEffect(() => {
    const valid = new Set(highlightOptions.map(o => o.value));
    const curr = (highlightedEventsCsv || "").split(",").filter(Boolean);
    const filtered = curr.filter(v => valid.has(v));
    const nextCsv = filtered.join(",");
    if (nextCsv !== highlightedEventsCsv) {
      setHighlightedEventsCsv(nextCsv);
      setHighlightedEvents(filtered.map(v => norm(decodeURIComponent(v))));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightOptions]);

  // ===== API (giữ nguyên)
  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      const url_builder = `${base_url}/api/exploration/timeline-analysis-chart/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setChartDataWithTimePrimary(data.primary_timeline_analysis_chart_data);
        setChartDataWithTimeComparative(data.comparative_timeline_analysis_chart_data);
      } else setError(data);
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
      const url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setTicketDetail(data);
      else setError(data);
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
      const url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: ticketDetail.name,
          project_id: ticketDetail.project.id,
          filters: { report_type: "timelineanalysis", ...ticketNewData }
        }),
      });
      const data = await response.json();
      if (response.ok) { setTicketDetail(data); setTicketNewData({}); }
      else setError(data);
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };

  useEffect(() => {
    if (refreshCount > 0) updateTicket();
    else fetchTicketDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshCount]);

  useEffect(() => { fetchChartData(); }, [ticketDetail]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateTicketData = (data) => setTicketNewData(prev => ({ ...prev, ...data }));

  return (
    <div className="flex flex-col gap-4">
      {/* Stacking/click fixes */}
      <style>{`
        .timeline-card { position: relative; z-index: 0; }
        .timeline-toolbar { position: relative; z-index: 50; background: transparent; }

        /* Panel của picker phải nổi hẳn và nhận click */
        .flat-highlight-picker { position: relative; z-index: 10000; overflow: visible; }
        .flat-highlight-picker :where(.absolute) { z-index: 2147483647 !important; pointer-events: auto !important; }

        /* Đừng chặn click khi spinner ẩn */
        .timeline-card .inset-overlay,
        .timeline-card .inset-spinner-overlay { pointer-events: none !important; }
      `}</style>

      <div className='flex items-center gap-4'>
        <Button
          icon="pi pi-arrow-left"
          label='Back'
          outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
        />
        <div className='font-bold text-sm'>{ticketDetail.name}</div>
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

      <Card className="timeline-card relative mb-6 shadow-2">
        <InsetSpinner loading={fetchingChartData} />
        <div className="flex flex-col gap-2 md:gap-4">
          {/* ❗ Chỉ chặn ở bubble, KHÔNG dùng *Capture* để khỏi chặn target click */}
          <div
            className="timeline-toolbar flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4"
            onMouseDown={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
            onClick={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
          >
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
                <div
                  className="relative"
                  onMouseDown={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
                  onClick={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
                >
                  <InputNumber
                    min={1}
                    max={30}
                    value={topActionCount}
                    onValueChange={e => {
                      const val = e.value || 1;
                      if (val > 30) {
                        alert('Chỉ có thể chọn tối đa 30. Giá trị bạn chọn đang vượt quá phạm vi!');
                        setTopActionCount(30);
                      } else setTopActionCount(val);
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
              </div>

              {/* ===== Highlight: EventsCheckboxPicker (1 list) ===== */}
              <div
                className="flex items-center gap-2 w-full sm:w-auto ml-0 md:ml-10 flat-highlight-picker"
                style={{ position: 'relative', zIndex: 10000, overflow: 'visible' }}
                onMouseDown={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
                onClick={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation?.(); }}
              >
                <span className="text-gray-700 text-sm whitespace-nowrap">Highlight:</span>
                <EventsCheckboxPicker
                  options={highlightOptions}
                  valueCsv={highlightedEventsCsv}
                  onChange={(csv) => {
                    const enc = String(csv || "").split(",").filter(Boolean);
                    const dec = enc.map(v => norm(decodeURIComponent(v)));
                    setHighlightedEventsCsv(csv || "");
                    setHighlightedEvents(dec);
                  }}
                  placeholder="Select events"
                  minWidth={220}
                  maxWidth={300}
                  panelMin={300}
                  panelMax={420}
                />
              </div>
            </div>
          </div>

          {/* ======= Charts rendering (giữ nguyên) ======= */}
          <div className='w-full flex justify-between'>
            <div></div>
            <span className='text-xl font-bold text-blue-600'>
              <i className="pi pi-chart-bar text-blue-500 mr-3"></i>
              Primary Cohort
            </span>
            {chartDataWithTimeComparative &&
              <span className='text-xl font-bold text-green-600'>
                <i className="pi pi-chart-line text-green-500 mr-3"></i>
                Comparative Cohort
              </span>
            }
            <div></div>
          </div>

          <div className="p-0 flex justify-center">
            <div className="flex flex-row gap-4 items-stretch justify-center">
              {/* Primary */}
              <div className="flex flex-col items-end pr-0 md:pr-2">
                {Object.keys(chartDataPrimaryByMin).map((mins) => (
                  <div key={mins} className="flex flex-col items-end mb-2">
                    <div className="relative flex flex-row items-center mb-1">
                      <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-blue-200 shadow-sm text-blue-700 font-medium gap-2">
                        <span className="font-semibold text-blue-600">Active:</span>
                        <span>{chartDataPrimaryByMin[mins][0].active_users}</span>
                        <span className="text-xs text-blue-400">
                          ({(chartDataPrimaryByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                    {[...Array(topActionCount)].map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-[50px] relative flex flex-col md:flex-row justify-end items-center hover:bg-gray-50 rounded-lg w-full transition ${highlightedEvents.includes(norm(chartDataPrimaryByMin[mins][idx]?.event_name)) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                        title={chartDataPrimaryByMin[mins][idx] ? 
                          `Event: ${chartDataPrimaryByMin[mins][idx]?.event_name}\n` +
                          `Users Triggered: ${chartDataPrimaryByMin[mins][idx]?.user_triggered?.toLocaleString()}\n` +
                          `User Rate: ${(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%\n` : ''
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
                <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1.5, background: '#4DA8DA', zIndex: 0, transform: 'translateX(-50%)' }}></div>
                {Object.keys(chartDataPrimaryByMin).map((mins) => (
                  <div key={mins} className="z-1" style={{ height: `${50 * topActionCount + 36}px` }}>
                    <span className="block text-center px-1 py-1 rounded bg-gray-100 text-gray-700 border border-gray-200 shadow-sm text-xs md:text-base"
                      style={{ minWidth: 40, background: '#fff', position: 'relative', zIndex: 2 }}>
                      {chartDataPrimaryByMin[mins][0].floor_mins}min
                    </span>
                  </div>
                ))}
              </div>

              {/* Comparative */}
              {chartDataWithTimeComparative && (
                <div className="w-full flex flex-col items-start pl-2">
                  {Object.keys(chartDataComparativeByMin).map((mins) => (
                    <div key={mins} className="w-full flex flex-col items-start mb-2">
                      <div className="flex flex-row items-center mb-1">
                        <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-green-200 shadow-sm text-green-700 font-medium gap-2">
                          <span className="font-semibold text-green-600">Active:</span>
                          <span>{chartDataComparativeByMin[mins][0].active_users}</span>
                          <span className="text-xs text-green-400">
                            ({(chartDataComparativeByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                      {[...Array(topActionCount)].map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-[50px] flex justify-start items-center hover:bg-gray-50 rounded-lg transition ${highlightedEvents.includes(norm(chartDataComparativeByMin[mins][idx]?.event_name)) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                          title={chartDataComparativeByMin[mins][idx] ? 
                            `Event: ${chartDataComparativeByMin[mins][idx]?.event_name}\n` +
                            `Users Triggered: ${chartDataComparativeByMin[mins][idx]?.user_triggered?.toLocaleString()}\n` +
                            `User Rate: ${(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%\n` : ''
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

      <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
    </div>
  );
}
