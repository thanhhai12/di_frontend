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


const MAX_VISIBLE_VALUES = 30;


export default function FTUEAnalysisChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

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

  const [chartDataPrimary, setChartDataPrimary] = useState([]);
  const [chartDataComparative, setChartDataComparative] = useState([]);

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
        setChartDataComparative(data.comparative_ftue_analysis_chart_data)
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
            ...ticketNewData
          }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({})
        if (true) {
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


  const updateTicketData = (data) => {
    console.log('data');
    console.log(data);

    setTicketNewData({
      ...ticketNewData,
      ...data
    })
  }

  const sortEventsByPrimaryData = (data, primaryData) => {
    if (!primaryData || !data) return data;

    // Create index map for primary event names
    const primaryEventOrder = {};
    primaryData.forEach((item, index) => {
      if (item.event_name) {
        primaryEventOrder[item.event_name] = index || 0;
      }
    });

    // Sort data array based on event_name ordering
    return data.sort((a, b) => {
      const indexA = primaryEventOrder[a.event_name] ?? Number.MAX_SAFE_INTEGER;
      const indexB = primaryEventOrder[b.event_name] ?? Number.MAX_SAFE_INTEGER;
      return indexA - indexB;
    });
  };
  const processChartData = (data, primaryData) => {
    if (!data || data.length === 0) return { x: [], y: [] };

    if (primaryData) {
      data = sortEventsByPrimaryData(data, primaryData);
    }
    if (data.length <= MAX_VISIBLE_VALUES) {
      return {
        x: data.map(item => item.event_name),
        y: data.map(item => item.user_rate)
      };
    }

    // Split data into visible and hidden parts
    const visibleData = data.slice(0, MAX_VISIBLE_VALUES - 1);
    const hiddenData = data.slice(MAX_VISIBLE_VALUES - 1);

    // Calculate average for hidden data
    const hiddenAverage = hiddenData.reduce((sum, item) => sum + item.user_rate, 0) / hiddenData.length;

    return {
      x: [...visibleData.map(item => item.event_name), '...'],
      y: [...visibleData.map(item => item.user_rate), hiddenAverage]
    };
  };

  const primaryData = processChartData(chartDataPrimary);
  const comparativeData = processChartData(chartDataComparative, chartDataPrimary);

  const trace1 = {
    x: primaryData.x,
    y: primaryData.y,
    name: "Primary Cohort",
    type: 'scatter',
    mode: 'lines+markers',
    line: {
      width: 3,
      color: '#3B82F6',
      shape: 'spline',
    },
    marker: {
      size: 8,
      color: '#3B82F6',
      line: {
        width: 2,
        color: '#FFFFFF'
      }
    },
    fill: 'tonexty',
    fillcolor: 'rgba(59, 130, 246, 0.1)',
    hovertemplate:
      '<b>%{x}</b><br>' +
      'Rate: <b>%{y:.2%}</b><br>' +
      'Cohort: Primary<br>' +
      '<extra></extra>'
  };

  const trace2 = {
    x: comparativeData.x,
    y: comparativeData.y,
    name: "Comparative Cohort",
    type: 'scatter',
    mode: 'lines+markers',
    line: {
      width: 3,
      color: '#EF4444',
      shape: 'spline',
    },
    marker: {
      size: 8,
      color: '#EF4444',
      line: {
        width: 2,
        color: '#FFFFFF'
      }
    },
    fill: 'tonexty',
    fillcolor: 'rgba(239, 68, 68, 0.1)',
    hovertemplate:
      '<b>%{x}</b><br>' +
      'Rate: <b>%{y:.2%}</b><br>' +
      'Cohort: Comparative<br>' +
      '<extra></extra>'
  };

  const plotLayout = {
    margin: { l: 40, r: 40, t: 20, b: 100 },
    hovermode: "x unified",
    hoverlabel: {
      bgcolor: '#FFFFFF',
      font: {
        family: 'Inter, sans-serif',
        size: 13
      },
      bordercolor: '#E5E7EB'
    },
    xaxis: {
      // title: {
      //   text: 'Events',
      //   font: {
      //     size: 14,
      //     family: 'Inter, sans-serif',
      //     color: '#4B5563'
      //   }
      // },
      tickangle: -45,
      tickfont: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      },
      gridcolor: '#E5E7EB',
      zerolinecolor: '#E5E7EB'
    },
    yaxis: {
      title: {
        text: 'User Rate',
        font: {
          size: 14,
          family: 'Inter, sans-serif',
          color: '#4B5563'
        }
      },
      tickformat: '.0%',
      tickfont: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      },
      gridcolor: '#E5E7EB',
      zerolinecolor: '#E5E7EB'
    },
    legend: {
      orientation: 'h',
      yanchor: 'top',
      y: 1.02,
      xanchor: 'right',
      x: 1,
      font: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#4B5563'
      }
    },
    plot_bgcolor: '#FFFFFF',
    paper_bgcolor: '#FFFFFF',
    showlegend: true,
    annotations: [{
      text: 'Hover over points to see detailed information',
      showarrow: false,
      xref: 'paper',
      yref: 'paper',
      x: 0,
      y: 1.05,
      font: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      }
    }]
  };

  const plotConfig = {
    displaylogo: false,
    responsive: true,
    modeBarButtonsToRemove: ['lasso2d', 'select2d', 'zoom2d', 'pan2d', 'autoScale2d', 'zoomIn2d', 'zoomOut2d', 'toggleHover', 'toggleSpikelines'],
    displayModeBar: true,
    modeBarButtonsToAdd: [
      {
        name: 'Download Plot',
        click: function (gd) {
          Plotly.downloadImage(gd, {
            format: 'png',
            filename: 'ftue-analysis',
            height: 800,
            width: 1200,
            scale: 2
          });
        }
      }
    ]
  };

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
        <div className="flex items-center gap-2 mb-4">
          <i className="pi pi-chart-bar text-green-500"></i>
          <h2 className="text-xl font-semibold text-gray-800">FTUE Analysis</h2>
          <Badge value="Interactive" severity="success" className="ml-2" />
        </div>
        <div className="p-1">
          <Plot
            data={[trace1, trace2]}
            layout={plotLayout}
            responsive={true}
            config={plotConfig}
            className="w-full"
            style={{ minHeight: 400 }}
          />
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
