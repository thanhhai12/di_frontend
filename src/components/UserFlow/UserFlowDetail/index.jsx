import { useState, useEffect, useMemo } from 'react';
import ErrorMessage from '../../ErrorMessage';
import SankeyDiagram from './Sankey';

function UserFlowDetail() {
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)
  const [error, setError] = useState(null)

  const sankeyData = useMemo(() => {
    const sankeyData = chartData || [];
    const nodesMap = new Map(); // Use Map to track unique nodes
    const sankeyLinks = [];
    const visitedTarget = []

    for (let idx = 0; idx < sankeyData.length; idx++) {
      const link = sankeyData[idx];
      const step = link.step_num - 1;

      // Create unique IDs for source and target nodes
      const sourceId = `${step}-${link.start_node}`;
      let targetId = `${link.step_num}-${link.end_node}`;
      if (visitedTarget.includes(targetId)) {
        let currentNum = 0
        try {
          currentNum = Number(targetId.split('~')[1])
          targetId = `${link.step_num}-${link.end_node}~` + (currentNum + 1)
        } catch {
          targetId = `${link.step_num}-${link.end_node}~` + currentNum
        }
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
    }


    return {
      nodes: Array.from(nodesMap.values()),
      links: sankeyLinks
    };
  }, [chartData]);

  useEffect(() => {
    const fetchUserFlowChart = async () => {
      try {
        setLoading(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/user-flow/get-user-flow-sankey`
        url_builder += `?id=${1}`;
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

    fetchUserFlowChart()
  }, [refreshCount]);

  return (
    <div className=''>
      <div className='bg-white overflow-auto w-screen'>
        <SankeyDiagram
          data={sankeyData}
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