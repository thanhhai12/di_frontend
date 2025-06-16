import { useState, useEffect, useMemo } from 'react';
import ErrorMessage from '../../ErrorMessage';
import SankeyDiagram from './Sankey';
import InsetSpinner from '../../InsetSpinner';
import { Button } from 'primereact/button';
import { useNavigate, useParams } from 'react-router-dom';
import UserFlowFilterBoard from '../UserFlowFilterBoard';

function UserFlowDetail() {
  const { id } = useParams();  // Get ticket ID from URL

  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)
  const [error, setError] = useState(null)
  const [sankeySteps, setSankeySteps] = useState(0)
  const [currentTicket, setCurrentTicket] = useState(null)
  const [editFilter, setEditFilter] = useState(false)

  const [expandedNodes, setExpandedNodes] = useState(["0"])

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

  const handleOnNodeClick = nodeId => {
    if (nodeId == "0") return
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

  useEffect(() => {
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
        url_builder += `?id=${id}`;
        if (refreshCount >= 0) {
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
          setChartData(data.chart_data);
          setExpandedNodes(["0"])
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
        setLoading(false)
      } catch (error) {
        setError(error);
        console.error(error);
      }
    };

    fetchUserFlowDetail()
    fetchUserFlowChart()
  }, [refreshCount, id]);

  const onFilterBoardCLose = e => {
    console.log(e);
    setEditFilter(false)
    if (e.status == "SAVED") {
      setRefreshCount(refreshCount + 1)
    }
  }

  return (
    <div className='p-2'>
      <div className='flex justify-end mb-2'>
        <Button label='Edit filter' onClick={() => setEditFilter(true)} />
      </div>

      {editFilter &&
        <UserFlowFilterBoard
          onClose={onFilterBoardCLose}
          currentTicket={currentTicket}
        />}

      <div className='bg-white rounded-xl relative ring-2'>
        <InsetSpinner loading={loading} />

        {/* Sankey diagram */}
        <SankeyDiagram
          data={sankeyData}
          steps={sankeySteps}
          onNodeClick={handleOnNodeClick}
        />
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