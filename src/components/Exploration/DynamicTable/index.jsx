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
        if (data?.filters?.event && data?.filters?.group_by) {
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
        if (data?.filters?.event && data?.filters?.group_by) {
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

  return (
    <div>
      <div className='flex items-center gap-4 mb-4'>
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
      <div>
        <MetricExplorationTabs
          id={ticketDetail?.id}
          onClickTab={(id) => {
            setCurrentId(id);
          }}
        />
      </div>
      <div className='flex gap-3'>
        <div className='relative'>
          {/* <InsetSpinner loading={fetchingTicket} /> */}
          <DynamicTableFilterPanel
            ticketDetail={ticketDetail}
            onRefresh={updateTicket}
          />
        </div>
        <Card className='relative w-full overflow-auto '>
          <InsetSpinner loading={fetchingChartData} />
          <div className='flex justify-end gap-2'>
            {
              [
                { label: "Table", value: "table" },
                { label: "Sunburst", value: "sunburst" },
                { label: "Line", value: "line" },
              ].map((tab) => (
                <Button
                  key={tab.value}
                  label={tab.label}
                  outlined={chartType !== tab.value}
                  className='mr-2 mb-2'
                  onClick={() => setChartType(tab.value)}
                />
              ))
            }
          </div>
          <div className=''>
            {
              chartType === "table" ?
                <MyDynamicTable
                  tableData={tableData}
                  cellColumn={ticketDetail?.filters?.calculation}
                  pivotColumn={ticketDetail?.filters?.pivot}
                  calculationList={calculationList}
                />
                : chartType === "sunburst" ?
                  <MESunburstChart
                    tableData={tableData}
                    cellColumn={ticketDetail?.filters?.calculation}
                    calculationList={calculationList}
                  />
                  : chartType === "line" ?
                    <MELineChart
                      tableData={tableData}
                      cellColumn={ticketDetail?.filters?.calculation}
                      calculationList={calculationList}
                    /> : null
            }
          </div>
        </Card>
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