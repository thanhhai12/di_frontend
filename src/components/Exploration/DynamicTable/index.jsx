import { Button } from 'primereact/button';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DynamicTableFilterPanel from './DynamicTableFilterPanel';
import ErrorMessage from '../../ErrorMessage';
import MyDynamicTable from './MyDynamicTable';
import InsetSpinner from '../../InsetSpinner';
import { Card } from 'primereact/card';
import MetricExplorationTabs from './MetricExplorationTabs';
import MESunburstChart from './MESunburstChart';
import MELineChart from './MELineChart';

const calculationList = [
  "avg_rate",
  "cvr",
  "ecn_ecd",
  "ecn_ucd",
  "event_count_denominator",
  "event_count_numerator",
  "total_users",
  "ucn_ecd",
  "ucn_ucd",
  "user_count_denominator",
  "user_count_numerator",
]

function DynamicTable() {
  const filterOverlayHostRef = useRef(null); // host để gắn overlay ra ngoài Card
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);

  const [ticketDetail, setTicketDetail] = useState({})
  const [ticketNewData, setTicketNewData] = useState({})
  const [fetchingTicket, setFetchingTicket] = useState(false)

  const [tableData, setTableData] = useState([])
  const [currentId, setCurrentId] = useState(id)

  const [chartType, setChartType] = useState("table");

  // Check if current calculation method disables sunburst chart
  const isSunburstDisabled = useMemo(() => {
    const calculation = ticketDetail?.filters?.calculation;
    return calculation !== "event_count_numerator" && calculation !== "user_count_numerator";
  }, [ticketDetail?.filters?.calculation]);

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/dynamic-table-table/${currentId}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      console.log("Chart Data:", data);
      if (response.ok) {
        setTableData(data.dynamic_table_table)
      } else {
        throw new Error(data)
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
      let url_builder = `${base_url}/api/exploration/reports/${currentId}`;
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
        if (data?.filters?.event) {
          fetchChartData()
        } else {
          setTableData([])
        }
      } else {
        throw new Error(data)
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  const updateTicket = async (newData) => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/reports/${currentId}`;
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
            report_type: "dynamictable",
            ...newData
          }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        if (data?.filters?.event) {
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
    fetchTicketDetail()
  }, [currentId]);

  // Auto-switch away from sunburst if it becomes disabled
  useEffect(() => {
    if (isSunburstDisabled && chartType === "sunburst") {
      setChartType("table");
    }
  }, [isSunburstDisabled, chartType]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className='flex flex-col sm:flex-row items-start sm:items-center gap-4'>
          <Button
            icon="pi pi-arrow-left"
            label='Back to Exploration'
            outlined
            size="small"
            className="text-gray-600 border-gray-300 hover:bg-gray-50 transition-all duration-200 text-sm"
            onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
          />
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <i className="pi pi-chart-line text-blue-600"></i>
            </div>
            <div>
              <h1 className='text-lg sm:text-xl font-semibold text-gray-900 break-words'>{ticketDetail.name}</h1>
              {/* <p className="text-sm text-gray-500">Dynamic Table Analysis</p> */}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 max-w-full overflow-x-hidden">
        {/* Tabs */}
        <div className="mb-4">
          <MetricExplorationTabs
            id={ticketDetail?.id}
            onClickTab={(id) => {
              setCurrentId(id);
            }}
          />
        </div>

        {/* Main Content */}
        <div className='flex flex-col xl:flex-row gap-4 max-w-full'>
          {/* Filter Panel */}
          <div className='w-full xl:w-1/3 xl:max-w-md flex-shrink-0' ref={filterOverlayHostRef}>
            <Card className="sticky top-1 overflow-visible">
              <DynamicTableFilterPanel
                ticketDetail={ticketDetail}
                onRefresh={updateTicket}
                overlayHostRef={filterOverlayHostRef}
              />
            </Card>
          </div>

          {/* Results Panel */}
          <div className='flex-1 min-w-0'>
            <Card className='bg-white shadow-lg border-0 h-full '>
              <InsetSpinner loading={fetchingChartData} />
              
              {/* Chart Type Selector */}
              <div className='flex flex-col sm:flex-row sm:items-center justify-between mb-2 mt-[-20px] gap-4'>
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <i className="pi pi-chart-line text-blue-600"></i>
                  </div>
                  Analysis Results
                </h2>
                <div className="relative bg-gray-100 rounded-lg p-1 flex">
                  {[
                    { label: "Table", value: "table", icon: "pi pi-table" },
                    { label: "Sunburst", value: "sunburst", icon: "pi pi-chart-pie" },
                    { label: "Line Chart", value: "line", icon: "pi pi-chart-line" },
                  ].map((tab, index) => {
                    const isDisabled = tab.value === "sunburst" && isSunburstDisabled;
                    return (
                      <div key={tab.value} className="relative">
                        <button
                          className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-md transition-all duration-300 ${
                            isDisabled 
                              ? 'text-gray-300 cursor-not-allowed opacity-50' 
                              : chartType === tab.value 
                                ? 'text-blue-600' 
                                : 'text-gray-500 hover:text-gray-700'
                          }`}
                          onClick={() => !isDisabled && setChartType(tab.value)}
                          title={isDisabled ? "Only available for Event occurrences and Users who triggered event calculations" : tab.label}
                          disabled={isDisabled}
                          style={isDisabled ? { cursor: 'not-allowed' } : {}}
                        >
                          <i className={`${tab.icon} text-lg`}></i>
                        </button>
                        {/* Tooltip for disabled sunburst */}
                        {isDisabled && (
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-md opacity-0 hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap hidden sm:block">
                            Sunburst chart is only available for Event occurrences and Users who triggered event calculations
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {/* Sliding background indicator */}
                  <div 
                    className="absolute top-1 left-1 w-10 h-10 bg-white rounded-md shadow-sm transition-transform duration-300 ease-in-out"
                    style={{
                      transform: `translateX(${
                        chartType === "table" ? "0px" : 
                        chartType === "sunburst" ? "40px" : "80px"
                      })`
                    }}
                  ></div>
                </div>
              </div>

              {/* Chart Content */}
              <div className='bg-gray-50 rounded-xl p-4 min-h-[400px]'>
                {chartType === "table" && (
                  <MyDynamicTable
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    pivotColumn={ticketDetail?.filters?.pivot}
                    calculationList={calculationList}
                  />
                )}
                {chartType === "sunburst" && (
                  <div className={isSunburstDisabled ? 'relative' : ''}>
                    {isSunburstDisabled && (
                      <div className="absolute inset-0 bg-gray-100 bg-opacity-75 rounded-xl flex items-center justify-center z-10">
                        <div className="text-center p-6">
                          <i className="pi pi-ban text-4xl text-gray-400 mb-3"></i>
                          <h3 className="text-lg font-medium text-gray-600 mb-2">Sunburst Chart Not Available</h3>
                          <p className="text-sm text-gray-500">
                            Sunburst chart is only available for "Event occurrences" and "Users who triggered event" calculations.<br />
                            Please change the calculation method or select "Table" or "Line Chart" view instead.
                          </p>
                        </div>
                      </div>
                    )}
                    <div className={isSunburstDisabled ? 'opacity-30 pointer-events-none' : ''}>
                      <MESunburstChart
                        tableData={tableData}
                        cellColumn={ticketDetail?.filters?.calculation}
                        calculationList={calculationList}
                      />
                    </div>
                  </div>
                )}
                {chartType === "line" && (
                  <MELineChart
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    calculationList={calculationList}
                  />
                )}
                {/* {chartType === "table" ? (
                  <MyDynamicTable
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    pivotColumn={ticketDetail?.filters?.pivot}
                    calculationList={calculationList}
                  />
                ) : chartType === "sunburst" ? (
                  <MESunburstChart
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    calculationList={calculationList}
                  />
                ) : chartType === "line" ? (
                  <MELineChart
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    calculationList={calculationList}
                  />
                ) : null} */}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  )
}

export default DynamicTable