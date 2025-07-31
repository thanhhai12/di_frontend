import { Button } from 'primereact/button';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DynamicTableFilterPanel from './DynamicTableFilterPanel';
import ErrorMessage from '../../ErrorMessage';
import MyDynamicTable from './MyDynamicTable';
import InsetSpinner from '../../InsetSpinner';
import { Card } from 'primereact/card';


function DynamicTable() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const [ticketDetail, setTicketDetail] = useState({})
  const [ticketNewData, setTicketNewData] = useState({})
  const [fetchingTicket, setFetchingTicket] = useState(false)

  const [tableData, setTableData] = useState([])

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/dynamic-table-table/${id}`;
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
        if (data?.filters?.event && data?.filters?.group_by) {
          fetchChartData()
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
  }, []);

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
      <div className='relative'>
        {/* <InsetSpinner loading={fetchingTicket} /> */}
        <DynamicTableFilterPanel
          ticketDetail={ticketDetail}
          onRefresh={updateTicket}
        />
      </div>
      <Card className='relative w-full overflow-auto mt-4 '>
        <InsetSpinner loading={fetchingChartData} />
        <div className='ring-1 ring-gray-200 rounded shadow'>
          <MyDynamicTable
            tableData={tableData}
            cellColumn={ticketDetail?.filters?.calculation}
            pivotColumn={ticketDetail?.filters?.pivot}
          />
        </div>
      </Card>
      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  )
}

export default DynamicTable