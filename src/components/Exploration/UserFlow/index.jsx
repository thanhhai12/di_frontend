import { useState, useEffect, useMemo, useRef } from 'react';
import ErrorMessage from '../../ErrorMessage';
import SankeyDiagram from './Sankey';
import InsetSpinner from '../../InsetSpinner';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useSelector } from 'react-redux';
import UserFlowFilterPanel from './UserFlowFilterPanel';

function UserFlowDetail2() {
  const { id } = useParams();  // Get ticket ID from URL
  const navigate = useNavigate();
  const refreshCount = useSelector((state) => state.sankey.refreshcount);

  const [chartData, setChartData] = useState([])
  const [fetchingChartData, setFetchingChartData] = useState(null)
  const [error, setError] = useState(null)

  const [expandedNodes, setExpandedNodes] = useState(["0"])
  const [chartData2, setChartData2] = useState([])
  const [type2MaxSteps, setType2MaxSteps] = useState(1)

  const [ticketDetail, setTicketDetail] = useState({})
  const [fetchingTicket, setFetchingTicket] = useState(false)
  const [hasUpdates, setHasUpdates] = useState(false)

  // Refs to store the latest callback functions
  const moreFiltersActionRef = useRef(null)
  const applyActionRef = useRef(null)
  const ticketFilters = ticketDetail.filters || {}
  const isChartType2 = ticketFilters.chart_type === "2"
  const isLastStepSelected = ticketFilters.select_first_or_last === "last"

  const sankeyNodesData = useMemo(() => {
    const step_ls = [...Array(10)]
    const nodesData = {}

    for (let idx = 0; idx < chartData.length; idx++) {
      const row = chartData[idx];
      for (let step = 1; step < step_ls.length + 1; step++) {
        const nodeId = String(row[`step_${step}_path_encoder`])
        const nodeName = row[`step_${step}`]
        if (step == 1) {
        const beginNodeName = isLastStepSelected ? "End" : "Begin";
        nodesData["0"] = {
          step: 0,
          initialValue: 0,
          fromNode: { id: "0", name: beginNodeName },
          toNode: {
            [nodeId]: { node: { id: nodeId, name: nodeName }, value: row[`step_${step}_user_count`] }
          }
        }
        }
        let nextNodeId = null
        let nextNodeName = null
        let value = null
        if (step < 10) {
          nextNodeId = row[`step_${step + 1}_path_encoder`]
          nextNodeName = row[`step_${step + 1}`]
          value = row[`step_${step + 1}_user_count`]
        }
        if (!nodesData[nodeId]) {
          nodesData[nodeId] = {
            step: step,
            initialValue: row[`step_${step}_user_count`],
            fromNode: { id: nodeId, name: nodeName },
            toNode: {
              [nextNodeId]: { node: { id: nextNodeId, name: nextNodeName }, value: value }
            }
          }
        } else {
          nodesData[nodeId].toNode[nextNodeId] = { node: { id: nextNodeId, name: nextNodeName }, value: value }
        }
      }

    }

    return nodesData
}, [chartData, isLastStepSelected]);

  const sankeyData = useMemo(() => {
    const nodes = {};
    const sankeyLinks = [];
    let maxStep = 0

    for (let idx = 0; idx < expandedNodes.length; idx++) {
      const data = sankeyNodesData[expandedNodes[idx]]
      if (!data) continue
      maxStep = Math.max(maxStep, data.step)
      nodes[data.fromNode.id] = {
        id: data.fromNode.id,
        name: data.fromNode.name,
        step: data.step,
      initialValue: data.initialValue ?? 0
      }
      const toNodeKeys = Object.keys(data.toNode).filter(x => x != 'null')
      for (let targetIdx = 0; targetIdx < toNodeKeys.length; targetIdx++) {
        const targetData = data.toNode[toNodeKeys[targetIdx]]
        if (targetData.value) {
          nodes[targetData.node.id] = {
            id: targetData.node.id,
            name: targetData.node.name,
            step: data.step + 1,
          }
          sankeyLinks.push({
            source: data.fromNode.id,
            target: targetData.node.id,
            value: targetData.value
          })
        }
      }
    }
    return {
      nodes: Object.values(nodes).sort((a, b) => (b.initialValue ?? 0) - (a.initialValue ?? 0)),
      links: sankeyLinks,
      steps: maxStep + 1,
    };
  }, [sankeyNodesData, expandedNodes]);

  const sankeyData2 = useMemo(() => {
    const sankeyData = chartData2 || [];
    const nodesMap = new Map();
    const sankeyLinks = [];
    let maxStep = 0

    for (let idx = 0; idx < sankeyData.length; idx++) {
      const link = sankeyData[idx];
      const step = link.step_num - 1;
      if (link.step_num > type2MaxSteps) continue

      const sourceId = `${step}-${link.start_node}`;
      let targetId = `${link.step_num}-${link.end_node}`;

      if (!nodesMap.has(sourceId)) {
        nodesMap.set(sourceId, {
          id: sourceId,
          name: link.start_node,
          step: step
        });
      }

      if (!nodesMap.has(targetId)) {
        nodesMap.set(targetId, {
          id: targetId,
          name: link.end_node,
          step: link.step_num
        });
      }

      sankeyLinks.push({
        source: sourceId,
        target: targetId,
        value: link.user_count
      });
      maxStep = link.step_num
    }
    return {
      nodes: Array.from(nodesMap.values()),
      links: sankeyLinks,
      steps: maxStep + 1,
    };
  }, [chartData2, type2MaxSteps]);

  const handleOnNodeClick = node => {
    const nodeId = node.id
    if (isChartType2) {
      setType2MaxSteps(node.step + 1)
    }
  if (nodeId === "0") {
      setExpandedNodes([...expandedNodes])
      return
    }
    setExpandedNodes(prev => {
      if (prev.includes(nodeId)) {
        return prev.filter(id => !id.startsWith(nodeId));
      } else {
        return [...prev, nodeId];
      }
    });
  }

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/user-flow-chart/${id}`
      if (refreshCount > 0) {
        url_builder += `?refresh=true`;
      }
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setChartData(data.sankey_data || [])
        setChartData2(data.sankey_data_type_2 || [])
        setExpandedNodes(["0"])
        setType2MaxSteps(1)
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      setError(error);
      console.error(error);
    } finally {
      setFetchingChartData(false)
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
        if (data.filters?.first_or_last_event) {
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
      
      // Validate required fields before making API call
      if (!newData.first_or_last_event) {
        setError({ message: "First/Last event is required. Please select an event before applying." });
        return;
      }
      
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
            report_type: "userflow",
            ...newData
          }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        // Always fetch chart data after successful update
        fetchChartData()
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error updating ticket:", error);
    } finally {
      setFetchingTicket(false);
    }
  };

  useEffect(() => {
    fetchTicketDetail()
  }, []);

  const onStartOver = () => {
    setChartData([])
    setChartData2([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <div className="px-2 py-2 w-auto mx-auto">
        {/* Enhanced Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <Button
            icon="pi pi-arrow-left"
            label='Back'
            outlined
            size="small"
            className="text-gray-600 border-gray-300 hover:bg-gray-50 transition-all duration-200 text-sm"
            onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
          />
            <div className="flex flex-col">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                {ticketDetail.name || 'User Flow Analysis'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Visualize user journey and behavior patterns
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced responsive layout */}
        <div className="flex flex-col xl:flex-row items-start gap-6 min-h-[calc(100vh-200px)]">
          {/* Enhanced Sidebar */}
          <div className="w-full xl:w-[440px] 2xl:w-[480px] xl:shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-4 sm:px-6 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-blue-50">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5h18M8 5v11a1 1 0 001 1h6a1 1 0 001-1V5m-6 7v6" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-gray-900 font-semibold text-sm sm:text-base truncate">Analysis Configuration</h2>
                    <p className="text-gray-500 text-xs mt-0.5 truncate">Configure your user flow analysis</p>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <UserFlowFilterPanel
                  ticketDetail={ticketDetail}
                  onRefresh={updateTicket}
                  onStartOver={onStartOver}
                  loading={fetchingTicket}
                  onHasUpdatesChange={setHasUpdates}
                  onMoreFiltersClick={(action) => { moreFiltersActionRef.current = action }}
                  onApplyClick={(action) => { applyActionRef.current = action }}
                />
              </div>
            </div>
          </div>

          {/* Enhanced Chart Area */}
          <div className="flex-1 min-w-0 w-full">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[500px] sm:min-h-[600px] xl:min-h-[825px]">
              {/* Chart Header */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100/50 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                      User Flow Visualization
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      {isChartType2 ? 'Advanced Flow Analysis' : 'Standard Flow Analysis'}
                      {isLastStepSelected && ' • Last Event Focus'}
                    </p>
                  </div>
                  {(chartData.length > 0 || chartData2.length > 0) && (
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Data loaded
                    </div>
                  )}
                </div>
              </div>

              {/* Chart Content */}
              <div className="relative p-3 sm:p-6">
                <InsetSpinner loading={fetchingChartData} />
                
                {(chartData.length > 0 || chartData2.length > 0) ? (
                  <div className="transition-all duration-300 ease-in-out">
                    <SankeyDiagram
                      data={isChartType2 ? sankeyData2 : sankeyData}
                      steps={isChartType2 ? sankeyData2.steps : sankeyData.steps}
                      onNodeClick={handleOnNodeClick}
                      isLastStep={isLastStepSelected}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 sm:py-20 text-center px-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-4">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                      Ready to Analyze User Flow
                    </h4>
                    <p className="text-sm sm:text-base text-gray-600 max-w-md">
                      Configure your events and filters in the panel {window.innerWidth >= 1280 ? 'on the left' : 'above'}, then click Apply to visualize the user journey.
                    </p>
                  </div>
                )}
              </div>
            </div>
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

export default UserFlowDetail2;
