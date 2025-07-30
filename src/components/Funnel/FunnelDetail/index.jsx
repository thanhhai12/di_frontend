// FunnelChartPage.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import FunnelFilterPanel from './FunnelFilterPanel';
import { useSelector, useDispatch } from "react-redux";
import InsetSpinner from '../../InsetSpinner';
import ErrorMessage from '../../ErrorMessage';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import FunnelTopFilterBoard from './FunnelTopFilterPanel';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useNavigate, useParams } from 'react-router-dom';
import './funnel-detail.css'

const savedKey = {
  filterValue: "funnel__FilterValues",
  chartData: "funnel__ChartData",
}
const conditionOptions = [
  { label: 'exacly matches', value: 'em' },
  { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' },
  { label: 'contains', value: 'c' },
  { label: 'does not exacly match', value: 'nem' },
  { label: 'does not begin with', value: 'nbw' },
  { label: 'does not ends with', value: 'new' },
  { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<=', value: '<=' },
  { label: 'is one of', value: 'ioo' }, // value is multiple selection
];


export default function FunnelChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const selectedGame = useSelector((state) => state.game.selectedGame);

  const [ticketDetail, setTicketDetail] = useState({})
  const [ticketNewData, setTicketNewData] = useState({})
  const [fetchingTicket, setFetchingTicket] = useState(false)
  const additionalCohort = useMemo(() => {
    if (ticketNewData.comparative_filter === undefined) {
      return ticketDetail.comparative_filter
    } else {
      if (ticketNewData.comparative_filter) return true
      else if (ticketNewData.comparative_filter == "") return false
    }
  }, [ticketDetail, ticketNewData])


  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/funnel/funnel-chart/${id}`;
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
        setChartData(data.primary_funnel_chart_data);
        setComparativeChartData(data.comparative_funnel_chart_data)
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
      let url_builder = `${base_url}/api/funnel/${id}`;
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
        if (data.event) {
          fetchChartData()
        }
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
      let url_builder = `${base_url}/api/funnel/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ticketNewData),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({})
        if (data.event) {
          fetchChartData()
        }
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

  const calculateChartDataFinal = useCallback((chartDataRaw, isPrimary) => {
    const chartData2 = chartDataRaw
    const labels = chartData2.map(item => (item.event_name))

    const steps = []
    try {
      for (const event of (ticketDetail.event || "").split(',').filter(x => x != "")) {
        steps.push({
          "eventName": event,
          "params": []
        })
      }
      for (const ep of (ticketDetail.event_param || "").split(';').filter(x => x != "")) {
        const [index1, epName, epCond, epVal] = ep.split(":")
        steps[index1 - 1].params.push({
          "paramName": epName,
          "condition": epCond,
          "value": epVal
        })
      }
    }
    catch { }

    const data = chartData2.map((item, itemIndex) => ({
      value: item.user_count,
      name: item.event_name,
      rate: item.user_rate,
      eventParams: steps[itemIndex]?.params || []
    }))
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#fff',
        borderColor: '#e0e7ef',
        borderWidth: 1,
        textStyle: {
          color: '#222',
          fontSize: 13,
        },
        extraCssText: 'box-shadow: 0 2px 12px rgba(0,0,0,0.08); border-radius: 10px;',
        formatter: function (params) {
          const stepIndex = params.dataIndex;
          // Fallback: use params.dataIndex and chartDataFinal.series[0].data if needed
          let dataArr = [];
          if (params.seriesData) {
            dataArr = params.seriesData;
          } else if (params.series && params.series[0] && params.series[0].data) {
            dataArr = params.series[0].data;
          } else if (chartDataFinal && chartDataFinal.series && chartDataFinal.series[0] && chartDataFinal.series[0].data) {
            dataArr = chartDataFinal.series[0].data;
          } else {
            dataArr = [];
          }
          const prevCount = stepIndex > 0 && dataArr[stepIndex - 1] ? dataArr[stepIndex - 1].value : null;
          const currCount = params.value;
          let churnRate = null;
          if (prevCount && prevCount > 0) {
            churnRate = 1 - (currCount / prevCount);
          }
          const ep = params.data.eventParams
            .filter(ep => ep.paramName && ep.value)
            .map(ep =>
              `<span style="color:#2563eb;font-weight:bold;">${ep.paramName}</span> 
              <span style="color:#64748b;">${conditionOptions.find(opt => opt.value === ep.condition)?.label || ''}</span> 
              <span style="color:#059669;">${ep.value}</span>`
            ).join('<br/>');
          return `
            <div style="padding:8px 0;">
              <div style="font-size:16px;font-weight:bold;color:#2563eb;">${params.name}</div>
              <div style="margin:4px 0;">
                <span style="color:#64748b;">👤 Users:</span> <span style="font-weight:bold;">${params.value}</span>
              </div>
              <div style="margin:4px 0;">
                <span style="color:#64748b;">📊 Rate:</span> <span style="font-weight:bold;">${(params.data.rate * 100).toFixed(2)}%</span>
              </div>
              ${churnRate !== null ? `
              <div style="margin:4px 0;">
                <span style="color:#64748b;">💔 Churn Rate:</span> <span style="font-weight:bold;color:#ef4444;">${(churnRate * 100).toFixed(2)}%</span>
              </div>
              ` : ''}
              ${ep ? `<div style="margin-top:8px;"><span style="color:#64748b;">🔎 Params:</span><br/>${ep}</div>` : ''}
            </div>
          `;
        }
      },
      // legend: {
      //   data: labels
      // },
      title: {
        text: isPrimary ? 'Primary Funnel' : 'Comparative Funnel',
        left: 'center',
        textStyle: {
          color: '#333',
          fontSize: 15,
          fontWeight: 'bold',
        },
      },
      series: [
        {
          type: 'funnel',
          left: isPrimary ? '39%' : '0',
          top: 40,
          bottom: 20,
          width: '60%',
          sort: 'descending',
          funnelAlign: isPrimary ? "right" : 'left',
          gap: 6,
          label: {
            show: true,
            position: isPrimary ? "left" : 'right',
            fontSize: 14,
            color: '#fff',
            formatter: function (params) {
              const totalEp = params.data.eventParams.filter(ep => ep.paramName && ep.value).length

              return `{name|${params.name.length > 18 ? params.name.slice(0, 18) + '...' : params.name}} {ep|+${totalEp} param${totalEp > 1 ? "s" : ""}}
{users|Users: }{users_v|${params.value}} {rate|| Rate: }{rate_v|${(params.data.rate * 100).toFixed(2)}%}`
            },
            rich: {
              name: {
                color: '#333',
                fontSize: 12,
                fontWeight: 'bold',
                lineHeight: 20,
                // textBorderColor: '#fff',
                // textBorderWidth: 2,
              },
              users: {
                color: '#666',
                fontSize: 10,
                lineHeight: 20,
                padding: [0, 0, 0, 0],
                // textBorderColor: '#fff',
                // textBorderWidth: 2,
              },
              users_v: {
                color: '#666',
                fontSize: 10,
                fontWeight: 'bold',
              },
              rate: {
                color: '#666',
                fontSize: 10,
                padding: [0, 0, 0, 0],
                // textBorderColor: '#fff',
                // textBorderWidth: 2,
              },
              rate_v: {
                color: '#666',
                fontSize: 10,
                fontWeight: 'bold',
              },
              ep: {
                color: '#666',
                fontSize: 10,
                padding: [0, 0, 0, 0],
                fontStyle: 'italic',
                // textBorderColor: '#fff',
                // textBorderWidth: 2,
              }
            }
          },
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
            shadowBlur: 5,
          },
          emphasis: {
            label: {
              fontSize: 16,
              fontWeight: 'bold',
            },
          },
          data: data,
        },
      ],
    }
  }, [ticketDetail]);

  const chartDataFinal = useMemo(() => {
    return calculateChartDataFinal(chartData || [], true)
  }, [chartData])
  const chartDataComparativeFinal = useMemo(() => {
    return calculateChartDataFinal(comparativeChartData || [], false)
  }, [comparativeChartData])
  const bottomTableData = useMemo(() => {
    // const data1 = (chartData || []).map(item => ({ ...item, type: "Primary" }))
    // const data2 = (comparativeChartData || []).map(item => ({ ...item, type: "Comparative" }))
    // return data1.concat(data2)
    return (chartData || []).map((item, idx) => ({
      ...item,
      user_count_compare: (comparativeChartData || [])[idx]?.user_count,
      user_rate_compare: (comparativeChartData || [])[idx]?.user_rate
    }))
  }, [chartData, comparativeChartData])


  const addComparativeCohort = () => {
    setTicketNewData({
      ...ticketNewData,
      comparative_filter: ticketNewData.primary_filter || ticketDetail.primary_filter || "{}"
    })
  }
  const removeComparativeCohort = () => {
    setTicketNewData({
      ...ticketNewData,
      comparative_filter: ""
    })
  }

  const updateTicketData = (data) => {
    setTicketNewData({
      ...ticketNewData,
      ...data
    })
  }

  return (
    <div className="">
      <div className='flex items-center gap-4 mb-4'>
        <Button
          icon="pi pi-arrow-left"
          label='Back'
          outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/funnel`)}
        />
        <div className='font-bold text-sm'>
          {ticketDetail.name}
        </div>
      </div>
      <Card className="relative">
        {/* <InsetSpinner loading={fetchingTicket} /> */}
        <div className="flex w-full gap-4">
          <div className="w-1/2">
            <div className="flex items-center gap-2 mb-3">
              <i className="pi pi-users text-blue-500"></i>
              <h2 className="text-xl font-semibold text-gray-800">Primary funnel</h2>
            </div>
            <FunnelTopFilterBoard
              filters={filters}
              fetchingFilters={fetchingFilters}

              filterkey="primary_filter"
              ticketDetail={ticketDetail}
              ticketNewData={ticketNewData}
              callbackUpdate={updateTicketData}
            />
          </div>

          <Divider layout="vertical" />

          <div className="w-1/2">
            <div className="flex items-center gap-2 mb-3 relative">
              <i className="pi pi-chart-line text-red-500"></i>
              <h2 className="text-xl font-semibold text-gray-800">Comparative funnel</h2>
              {additionalCohort && (
                <div style={{ position: 'relative', width: 0, height: 0 }}>
                  <Button
                    icon="pi pi-times"
                    className="p-button-rounded p-button-text p-button-danger"
                    style={{
                      position: 'absolute',
                      right: '-40px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 2,
                    }}
                    onClick={removeComparativeCohort}
                    tooltip="Remove Comparative path"
                    tooltipOptions={{ position: 'top' }}
                  />
                </div>
              )}
            </div>
            {additionalCohort ? (
              <FunnelTopFilterBoard
                filters={filters}
                fetchingFilters={fetchingFilters}

                filterkey="comparative_filter"
                ticketDetail={ticketDetail}
                ticketNewData={ticketNewData}
                callbackUpdate={updateTicketData}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <i className="pi pi-plus-circle text-4xl text-gray-400 mb-3"></i>
                <Button
                  label="Add Comparative Cohort"
                  icon="pi pi-plus"
                  onClick={addComparativeCohort}
                  className="p-button-outlined"
                />
                <p className="text-gray-500 mt-2 text-sm">Compare with another cohort to analyze differences</p>
              </div>
            )}
          </div>
        </div>
      </Card>
      <div className='flex justify-end mt-2 mb-2'>
        <div className='bg-white rounded-xl'>
          <Button
            label="Refresh"
            // outlined
            icon="pi pi-refresh"
            onClick={() => setRefreshCount(refreshCount + 1)}
          />
        </div>
      </div>
      <div className="flex gap-4 w-full shadow-2xl rounded-3xl p-6 transition-all duration-300">

        <div className='relative w-[35%]'>
          {/* <InsetSpinner loading={fetchingTicket} />  */}
          <FunnelFilterPanel
            filters={filters}
            localKey={savedKey}

            ticketDetail={ticketDetail}
            callbackUpdate={updateTicketData}
          />
        </div>

        <div className="hidden md:block border-l border-gray-200 mx-4"></div>

        <div className="flex-1 flex flex-col relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <InsetSpinner loading={fetchingChartData} />
          </div>
          <div className="rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-4 md:p-8 flex items-center justify-center transition-all duration-300 hover:shadow-2xl">

            {chartDataFinal?.series[0].data.length == 0 ?
              (
                <div className='font-bold text-xl'>Empty
                </div>
              ) : null}
            <ReactECharts
              option={chartDataFinal}
              style={{ height: '70vh', width: comparativeChartData?.length ? "50%" : '100%' }}
            />
            {comparativeChartData?.length ?
              <ReactECharts
                option={chartDataComparativeFinal}
                style={{ height: '70vh', width: '50%' }}
              /> : null
            }

          </div>

          <div className="funnel-table flex rounded-xl shadow max-w-screen overflow-x-auto justify-center bg-white mt-5">
            <DataTable
              value={bottomTableData}
              size="small"
              className='w-full'
              headerColumnGroup={
                comparativeChartData?.length > 0 ?
                  <ColumnGroup>
                    <Row>
                      <Column
                        header="Name"
                        rowSpan={2}
                      />
                      <Column header="Primary" colSpan={2}
                      />
                      <Column header="Comparative" colSpan={2}
                      />
                    </Row>
                    <Row>
                      <Column header="User Count" />
                      <Column header="User Rate" />
                      <Column header="User Count" />
                      <Column header="User Rate" />
                    </Row>
                  </ColumnGroup>
                  : null
              }
            >
              <Column field="event_name" header="Event Name"
                body={(rowData) => {
                  return (
                    <span className='flex justify-center'>
                      {rowData.event_name}
                    </span>
                  )
                }}
              />
              <Column field="user_count" header="User Count" sortable
                body={(rowData) => {
                  return (
                    <span className='flex justify-center'>
                      {rowData.user_count}
                    </span>
                  )
                }}
              />
              <Column field="user_rate" header="User Rate" sortable
                body={(rowData) => {
                  return (
                    <span className='flex justify-center'>
                      {(rowData.user_rate * 100).toFixed(2)}%
                    </span>
                  )
                }}
              />
              <Column field="user_count_compare"
                body={(rowData) => {
                  return (
                    <span className='flex justify-center'>
                      {rowData.user_count_compare}
                    </span>
                  )
                }}
              />
              <Column field="user_rate_compare"
                body={(rowData) => {
                  if (!rowData.user_rate_compare) return null
                  return (
                    <span className='flex justify-center'>
                      {(rowData.user_rate_compare * 100).toFixed(2)}%
                    </span>
                  )
                }}
              />
            </DataTable>
          </div>
          <div>

          </div>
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
