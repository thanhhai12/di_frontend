import { useState, useEffect, useMemo } from 'react';
import ErrorMessage from '../../ErrorMessage';
import SankeyDiagram from './Sankey';
import InsetSpinner from '../../InsetSpinner';
import { Button } from 'primereact/button';
import { useNavigate, useParams } from 'react-router-dom';
import UserFlowFilterBoard from '../UserFlowFilterBoard';

function UserFlowDetail() {
  const { id } = useParams();  // Get ticket ID from URL

  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)
  const [error, setError] = useState(null)
  const [sankeySteps, setSankeySteps] = useState(0)
  const [currentTicket, setCurrentTicket] = useState(null)
  const [editFilter, setEditFilter] = useState(false)

  const sankeyData = useMemo(() => {
    const sankeyData = chartData || [];
    const nodesMap = new Map(); // Use Map to track unique nodes
    const sankeyLinks = [];
    const visitedTarget = []
    let maxStep = 0

    for (let idx = 0; idx < sankeyData.length; idx++) {
      const link = sankeyData[idx];
      const step = link.step_num - 1;
      // if (link.step_num > 6) continue

      // Create unique IDs for source and target nodes
      const sourceId = `${step}-${link.start_node}`;
      let targetId = `${link.step_num}-${link.end_node}`;
      let counter = 0;

      // Keep incrementing counter while targetId exists
      while (visitedTarget.includes(targetId)) {
        counter++;
        targetId = `${link.step_num}-${link.end_node}_${counter}`;
      }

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
      visitedTarget.push(targetId)
      maxStep = link.step_num
    }

    setSankeySteps(maxStep)
    return {
      nodes: Array.from(nodesMap.values()),
      links: sankeyLinks
    };
  }, [chartData]);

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
          setChartData(data.chart_data);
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

      <div className='bg-white overflow-auto rounded-xl relative ring-2'>
        <InsetSpinner loading={loading} />
        {/* Step dividers */}
        <div className="flex">
          {[...Array(sankeySteps)].map((_, index) => (
            <div
              key={index}
              className="flex border-r border-gray-200 min-w-[180px] p-2"
            >
              <span className="text-sm text-gray-500">Step {index + 1}</span>
            </div>
          ))}
        </div>

        {/* Sankey diagram */}
        <div className="relative z-10">
          <SankeyDiagram
            data={sankeyData}
            steps={sankeySteps}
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