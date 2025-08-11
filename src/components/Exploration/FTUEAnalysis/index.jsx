import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import InsetSpinner from "@/components/InsetSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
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

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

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

  const [chartDataPrimary, setChartDataPrimary] = useState([]);
  const [chartDataComparative, setChartDataComparative] = useState([]);
  const [compareMode, setCompareMode] = useState(false);
  const [showComparative, setShowComparative] = useState(false);

  // Extract activity and cohort data from API response
  const [primaryActivityData, setPrimaryActivityData] = useState([]);
  const [comparativeActivityData, setComparativeActivityData] = useState([]);
  const [primaryCohortData, setPrimaryCohortData] = useState([]);
  const [comparativeCohortData, setComparativeCohortData] = useState([]);

  // Get data for charts based on toggle
  const getChartData = (chartType) => {
    if (chartType === "activity") {
      return showComparative ? comparativeActivityData : primaryActivityData;
    } else {
      return showComparative ? comparativeCohortData : primaryCohortData;
    }
  };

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
      console.log('ticketNewData');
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
    console.log('data');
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

          {/* Time Interval Mode Toggle - Separate container to prevent table overflow */}
          <div className="flex items-center justify-end gap-3 mb-4 pb-4 border-b border-gray-200">
            <label htmlFor="time-interval-mode" className="text-sm font-medium text-gray-700">
              Time Interval
            </label>
            <InputSwitch
              inputId="time-interval-mode"
              checked={compareMode}
              onChange={(e) => setCompareMode(e.value)}
              className="scale-90"
            />
            <span className="text-xs text-gray-500 ml-2">{compareMode ? "Show time intervals" : "Show user rates"}</span>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-6 gap-4">
            {/* FTUE Metrics Table */}
            <div className="xl:col-span-2">
              <FTUEMetricsTable
                primaryData={chartDataPrimary}
                comparativeData={chartDataComparative}
                loading={fetchingChartData}
              />
            </div>

            {/* Main Chart Area */}
            <div className="xl:col-span-4">
              <FTUEConvChart
                primaryData={chartDataPrimary}
                comparativeData={chartDataComparative}
                loading={fetchingChartData}
                compareMode={compareMode}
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
              <div className="flex items-center gap-3">
                <span className={`text-sm ${!showComparative ? "font-semibold text-blue-600" : "text-gray-600"}`}>
                  Primary Period
                </span>
                <InputSwitch
                  checked={showComparative}
                  onChange={(e) => setShowComparative(e.value)}
                  className="scale-90"
                />
                <span className={`text-sm ${showComparative ? "font-semibold text-red-600" : "text-gray-600"}`}>
                  Comparative Period
                </span>
              </div>
            </div>
          </div>
          
          {/* Charts Grid */}
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
            {/* Metrics by Date Chart */}
            <FTUELineChart
              data={getChartData("activity")}
              loading={fetchingChartData}
              chartType="activity"
              title="Metrics by Date"
            />

            {/* Metrics by Date Diff Chart */}
            <FTUELineChart
              data={getChartData("cohort")}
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
