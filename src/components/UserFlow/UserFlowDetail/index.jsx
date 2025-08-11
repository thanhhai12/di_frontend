import { useState, useEffect, useMemo, useRef } from 'react';
import ErrorMessage from '../../ErrorMessage';
import SankeyDiagram from './Sankey';
import InsetSpinner from '../../InsetSpinner';
import { useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useSelector } from 'react-redux';
import { Dropdown } from "primereact/dropdown";

function UserFlowDetail() {
  const { id } = useParams();  // Get ticket ID from URL
  const refreshCount = useSelector((state) => state.sankey.refreshcount);
  const prev = useRef({ refreshCount });

  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(null)
  const [error, setError] = useState(null)
  const [sankeySteps, setSankeySteps] = useState(0)
  const [currentTicket, setCurrentTicket] = useState(null)

  const [expandedNodes, setExpandedNodes] = useState(["0"])
  const [chartData2, setChartData2] = useState([])
  const chartOptions = ["Path Exploration", "Journey Exploration"]
  const [selectedChartOption, setSelectedChartOption] = useState(chartOptions[0])
  const isChartType2 = selectedChartOption == chartOptions[1]
  const [type2MaxSteps, setType2MaxSteps] = useState(1)

  // Determine if we should render from right to left based on selected chart option
  const isLastStep = selectedChartOption === "Journey Exploration"

  const sankeyNodesData = useMemo(() => {
    const step_ls = [...Array(10)]
    const nodesData = {}
    for (let idx = 0; idx < chartData.length; idx++) {
      const row = chartData[idx];
      for (let step = 1; step < step_ls.length + 1; step++) {
        const nodeId = String(row[`step_${step}_path_encoder`])
        const nodeName = row[`step_${step}`]
        if (step == 1) {
          nodesData["0"] = {
            step: 0,
            initialValue: 0,
            fromNode: { id: "0", name: "Begin" },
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
  }, [chartData]);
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

  const fetchUserFlowDetail = async () => {
    try {
      // setLoading(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/user-flow/${id}`
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setCurrentTicket(data);
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
      // setLoading(false)
    } catch (error) {
      setError(error);
      console.error(error);
    }
  };

  const fetchUserFlowChart = async () => {
    try {
      setLoading(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/user-flow/get-user-flow-sankey`
      if (isChartType2) {
        url_builder = `${base_url}/api/user-flow/get-user-flow-sankey-type-2`
      }
      url_builder += `?id=${id}`;
      if (refreshCount > 0) {
        url_builder += `&refresh=true`;
      }
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (isChartType2) {
          setChartData2(data.chart_data)
        } else {
          setChartData(data.chart_data);
          setExpandedNodes(["0"])
        }
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      setError(error);
      console.error(error);
    } finally {
      setLoading(false)
    }
  };
  useEffect(() => {
    if (refreshCount == 0 && prev.current.id == id) {
      return
    }
    fetchUserFlowDetail()
    fetchUserFlowChart()
    prev.current = { refreshCount, id };
  }, [refreshCount, id]);
  useEffect(() => {
    fetchUserFlowChart()
  }, [selectedChartOption]);


  const test = e => {
    console.log(sankeyData);
    console.log(expandedNodes);
    setExpandedNodes([...expandedNodes])
  }

  return (
    <div className="px-3">
      <div className="relative w-full max-w-full overflow-x-auto bg-white rounded-xl p-3">
        <InsetSpinner loading={loading} />

        <div className='flex justify-end'>
          <Dropdown
            options={chartOptions}
            value={selectedChartOption}
            onChange={e => setSelectedChartOption(e.value)}
          />
        </div>

        {/* Sankey diagram */}
        <div className="min-w-[600px]">
          <SankeyDiagram
            data={isChartType2 ? sankeyData2 : sankeyData}
            steps={isChartType2 ? type2MaxSteps : sankeySteps}
            onNodeClick={handleOnNodeClick}
            isLastStep={isLastStep}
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

export default UserFlowDetail