import { useState, useEffect, useMemo } from "react";
import InsetSpinner from "@/components/InsetSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import { Button } from "primereact/button";
import { SelectButton } from "primereact/selectbutton";
import { useNavigate, useParams } from "react-router-dom";
import ComparativeFilterSelector from "@/components/Common/ComparativeFilterSelector";
import UserPathEventSelector from "@/components/Common/UserPathEventSelector";
import FTUEMetricsTable from "./components/FTUEMetricsTable";
import CollapsiblePanel from "@/components/Common/CollapsiblePanel";
import FTUEConvChart from "./components/FTUEConvChart";
import FTUELineChart from "./components/FTUELineChart";

export default function FTUEAnalysisChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const [ticketDetail, setTicketDetail] = useState({});
  const [ticketNewData, setTicketNewData] = useState({});
  const hasUpdates = Object.keys(ticketNewData).length > 0;
  const [fetchingTicket, setFetchingTicket] = useState(false);

  const [chartDataPrimary, setChartDataPrimary] = useState([]);
  const [chartDataComparative, setChartDataComparative] = useState([]);
  const [compareMode, setCompareMode] = useState("user_rate");
  const [comparativePeriod, setComparativePeriod] = useState("primary");

  // Extract activity and cohort data from API response
  const [primaryActivityData, setPrimaryActivityData] = useState([]);
  const [comparativeActivityData, setComparativeActivityData] = useState([]);
  const [primaryCohortData, setPrimaryCohortData] = useState([]);
  const [comparativeCohortData, setComparativeCohortData] = useState([]);

  // Memoized data for charts to ensure proper re-rendering
  const activityChartData = useMemo(() => {
    const data = comparativePeriod === "secondary" ? comparativeActivityData : primaryActivityData;
    console.log(`activityChartData - period: ${comparativePeriod}, data length: ${data.length}`);
    return data;
  }, [comparativePeriod, primaryActivityData, comparativeActivityData]);

  const cohortChartData = useMemo(() => {
    const data = comparativePeriod === "secondary" ? comparativeCohortData : primaryCohortData;
    console.log(`cohortChartData - period: ${comparativePeriod}, data length: ${data.length}`);
    return data;
  }, [comparativePeriod, primaryCohortData, comparativeCohortData]);

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/ftue-analysis-chart/${id}`;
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
        setChartDataPrimary(data.primary_ftue_analysis_chart_data);
        setChartDataComparative(data.comparative_ftue_analysis_chart_data);

        // Set activity data (metrics by date)
        setPrimaryActivityData(data.primary_activity_chart_data || []);
        setComparativeActivityData(data.comparative_activity_chart_data || []);

        // Set cohort data (metrics by date diff)
        setPrimaryCohortData(data.primary_cohort_chart_data || []);
        setComparativeCohortData(data.comparative_cohort_chart_data || []);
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
        if (true) {
          fetchChartData();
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
      console.log("ticketNewData");
      console.log(ticketNewData);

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
            report_type: "ftueanalysis",
            ...ticketNewData,
          },
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({});

        // Clear chart data on update
        setChartDataPrimary([]);
        setChartDataComparative([]);
        setPrimaryActivityData([]);
        setComparativeActivityData([]);
        setPrimaryCohortData([]);
        setComparativeCohortData([]);

        if (true) {
          fetchChartData();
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
      updateTicket();
    } else {
      fetchTicketDetail();
    }
  }, [refreshCount]);

  const updateTicketData = (data) => {
    console.log("data");
    console.log(data);

    setTicketNewData({
      ...ticketNewData,
      ...data,
    });
  };

  return (
    <div className="w-full max-w-full overflow-hidden space-y-4">
      <div className="flex items-center gap-4">
        <Button
          icon="pi pi-arrow-left"
          label="Back"
          outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
        />
        <div className="font-bold text-sm">{ticketDetail.name}</div>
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

      <div className="flex justify-end">
        <Button
          label="Apply"
          severity={hasUpdates ? "danger" : ""}
          icon="pi pi-refresh"
          onClick={() => setRefreshCount(refreshCount + 1)}
          disabled={fetchingTicket || fetchingChartData}
        />
      </div>

      {/* FTUE Analysis Collapsible Panel */}
      <CollapsiblePanel title="FTUE Analysis" initiallyCollapsed={false} className="shadow-sm">
        <div className="space-y-0">
          <InsetSpinner loading={fetchingChartData} />

          {/* Time Interval Mode */}
          <div className="flex items-center justify-end mb-6 p-4 bg-gray-50 rounded-lg">
            <SelectButton
              value={compareMode}
              options={[
                { label: "User Rates", value: "user_rate" },
                { label: "Time Intervals", value: "time_intervals" },
              ]}
              onChange={(e) => setCompareMode(e.value)}
              className="scale-90"
              pt={{
                root: { className: "overflow-hidden rounded-lg !border-0" },
                button: { 
                  className: "!rounded-none !border-r-0 !border-l !border-t !border-b last:!border-r focus:!shadow-none focus:!ring-0 focus:!outline-none active:!shadow-none" 
                }
              }}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-6 gap-4 items-stretch" style={{ minHeight: "500px" }}>
            {/* FTUE Metrics Table */}
            <div className="xl:col-span-2 flex flex-col">
              <FTUEMetricsTable
                primaryData={chartDataPrimary}
                comparativeData={chartDataComparative}
                loading={fetchingChartData}
                className="flex-1 h-full"
              />
            </div>

            {/* Main Chart Area */}
            <div className="xl:col-span-4 flex flex-col">
              <FTUEConvChart
                primaryData={chartDataPrimary}
                comparativeData={chartDataComparative}
                loading={fetchingChartData}
                compareMode={compareMode}
                className="flex-1 h-full"
              />
            </div>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Metrics By Date Collapsible Panel */}
      <CollapsiblePanel title="Metrics By Date" initiallyCollapsed={false} className="shadow-sm">
        <div className="space-y-0">
          <InsetSpinner loading={fetchingChartData} />

          {/* Data Toggle Controls */}
          <div className="flex items-center justify-end mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-4">
              <SelectButton
                value={comparativePeriod}
                options={[
                  { label: "Primary Period", value: "primary" },
                  { label: "Secondary Period", value: "secondary" },
                ]}
                onChange={(e) => setComparativePeriod(e.value)}
                className="scale-90"
                pt={{
                  root: { className: "overflow-hidden rounded-lg" },
                  button: { 
                    className: "!rounded-none !border-r-0 !border-l !border-t !border-b last:!border-r focus:!shadow-none focus:!ring-0 focus:!outline-none active:!shadow-none" 
                  }
                }}
              />
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Metrics by Date Chart */}
            <FTUELineChart
              key={`activity-${comparativePeriod}-${activityChartData.length}`}
              data={activityChartData}
              loading={fetchingChartData}
              chartType="activity"
              title="Metrics by Date"
            />

            {/* Metrics by Date Diff Chart */}
            <FTUELineChart
              key={`cohort-${comparativePeriod}-${cohortChartData.length}`}
              data={cohortChartData}
              loading={fetchingChartData}
              chartType="cohort"
              title="Cumulative Metrics by Date Diff"
            />
          </div>
        </div>
      </CollapsiblePanel>

      <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
    </div>
  );
}
