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
  const prev = useRef({ refreshCount });

  const [chartData, setChartData] = useState([])
  const [fetchingChartData, setFetchingChartData] = useState(null)
  const [error, setError] = useState(null)
  const [sankeySteps, setSankeySteps] = useState(0)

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
  const isChartType2 = ticketFilters.chart_type == "2"

  // Determine if we should render from right to left based on select_first_or_last field
  const isLastStep = false // ticketFilters.select_first_or_last === "last"

  const sankeyNodesData = useMemo(() => {
    const step_ls = [...Array(10)]
    const nodesData = {}

    // Find max step for reversing when isLastStep is true
    let maxStepFound = 0;
    for (let idx = 0; idx < chartData.length; idx++) {
      const row = chartData[idx];
      for (let step = 1; step < step_ls.length + 1; step++) {
        if (row[`step_${step}`]) {
          maxStepFound = Math.max(maxStepFound, step);
        }
      }
    }

    for (let idx = 0; idx < chartData.length; idx++) {
      const row = chartData[idx];
      for (let step = 1; step < step_ls.length + 1; step++) {
        const nodeId = String(row[`step_${step}_path_encoder`])
        const nodeName = row[`step_${step}`]
        if (step == 1) {
          const beginNodeName = isLastStep ? "End" : "Begin";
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
  }, [chartData, isLastStep]);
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
        initialValue: data.initialValue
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
    setSankeySteps(maxStep + 1)

    return {
      nodes: Object.values(nodes).sort((a, b) => b.initialValue - a.initialValue),
      links: sankeyLinks
    };
  }, [sankeyNodesData, expandedNodes]);

  const sankeyData2 = useMemo(() => {
    const sankeyData = chartData2 || [];
    const nodesMap = new Map(); // Use Map to track unique nodes
    const sankeyLinks = [];
    let maxStep = 0

    for (let idx = 0; idx < sankeyData.length; idx++) {
      const link = sankeyData[idx];
      const step = link.step_num - 1;
      if (link.step_num > type2MaxSteps) continue

      // Create unique IDs for source and target nodes
      const sourceId = `${step}-${link.start_node}`;
      let targetId = `${link.step_num}-${link.end_node}`;

      // Add source node if not exists
      if (!nodesMap.has(sourceId)) {
        nodesMap.set(sourceId, {
          id: sourceId,
          name: link.start_node,
          step: step
        });
      }

      // Add target node if not exists
      if (!nodesMap.has(targetId)) {
        nodesMap.set(targetId, {
          id: targetId,
          name: link.end_node,
          step: link.step_num
        });
      }

      // Add link
      sankeyLinks.push({
        source: sourceId,
        target: targetId,
        value: link.user_count
      });
      maxStep = link.step_num
    }
    return {
      nodes: Array.from(nodesMap.values()),
      links: sankeyLinks
    };
  }, [chartData2, type2MaxSteps]);

  const handleOnNodeClick = node => {
    const nodeId = node.id
    if (isChartType2) {
      setType2MaxSteps(node.step + 1)
    }
    if (nodeId == "0") {
      setExpandedNodes([...expandedNodes])
      return
    }
    setExpandedNodes(prev => {
      if (prev.includes(nodeId)) {
        // Remove clicked node and its children
        return prev.filter(id => !id.startsWith(nodeId));
      } else {
        // Add new node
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
        url_builder += `&refresh=true`;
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
        setExpandedNodes(["0"]) // won't work if placed in finally block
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
        if (data.filters?.first_or_last_event) {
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

  const onStartOver = () => {
    setChartData([])
    setChartData2([])
  }

  const test = () => {
    setChartData([...chartData])
  }

  return (
    <div className="px-3">
      <div className='flex items-center gap-4 mb-4 justify-between'>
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
        <div className="flex items-center gap-4">
          {/* <Button
            label='test'
            onClick={test}
          /> */}
          <Button
            icon="pi pi-filter"
            label="More Filters"
            outlined
            className="hover:bg-gray-50"
            onClick={() => moreFiltersActionRef.current && moreFiltersActionRef.current()}
          />
          <Button
            label="Apply"
            severity={hasUpdates ? 'danger' : ''}
            icon="pi pi-refresh"
            className="p-button-primary"
            onClick={() => applyActionRef.current && applyActionRef.current()}
          />
        </div>
      </div>

      <div className="relative w-full max-w-full overflow-x-auto bg-white rounded-xl p-3">
        <InsetSpinner loading={fetchingChartData} />

        <div className='relative'>
          {/* <InsetSpinner loading={fetchingTicket} /> */}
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

        {(chartData.length > 0 || chartData2.length > 0) ? null : (
          <div className='w-full text-center text-gray-500 py-4'>
            Select events to explore the user flow
          </div>
        )}

        {/* Sankey diagram */}
        <div className={`min-w-[600px] ${(chartData.length > 0 || chartData2.length > 0) ? "" : "hidden"}`}>
          <SankeyDiagram
            data={isChartType2 ? sankeyData2 : sankeyData}
            steps={isChartType2 ? type2MaxSteps : sankeySteps}
            onNodeClick={handleOnNodeClick}
            isLastStep={ticketDetail.filters?.select_first_or_last == "last"}
          />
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

export default UserFlowDetail2