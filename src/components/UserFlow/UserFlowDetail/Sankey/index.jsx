import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';

const SankeyDiagram = ({ data }) => {
  const svgRef = useRef(null);
  const len = data?.nodes.length
  const width = 60 * len;
  const height = 900;
  const [maxY1, setMaxY1] = useState(0)


  useEffect(() => {
    if (!data || data.nodes.length == 0) return
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous renders

    const sankey = d3Sankey()
      .nodeWidth(20)
      .nodePadding(15)
      .nodeSort((a, b) => b.value - a.value)
      .extent([[0, 0], [width, height]]);

    // Validate and clean data
    const validLinks = data.links.filter(link => {
      const sourceExists = data.nodes.some(node => node.id === link.source);
      const targetExists = data.nodes.some(node => node.id === link.target);
      return sourceExists && targetExists;
    });
    const graph = {
      nodes: [...data.nodes],
      links: validLinks
    };

    const nodeMap = new Map(graph.nodes.map(d => [d.id, d]));
    graph.links.forEach(link => {
      link.source = nodeMap.get(link.source);
      link.target = nodeMap.get(link.target);
    });

    sankey(graph);

    const maxStep = d3.max(graph.nodes, d => d.step);
    const stepWidth = (width - 40) / maxStep;

    // Group nodes by step for vertical positioning
    const nodesByStep = d3.group(graph.nodes, d => d.step);

    let max_y1 = 0

    graph.nodes.forEach(d => {
      d.x0 = d.step * stepWidth;
      d.x1 = d.x0 + sankey.nodeWidth();


      // Vertical position
      const stepNodes = nodesByStep.get(d.step);
      const nodeIndex = stepNodes.indexOf(d);

      // Calculate y0 with 20px gaps
      const dd = d.y1 - d.y0
      d.y0 = nodeIndex === 0
        ? 20 // First node starts at 20px
        : stepNodes[nodeIndex - 1].y1 + 20; // Others start 20px below previous node

      // Calculate y1 based on value
      d.y1 = d.y0 + dd * 1;

      max_y1 = Math.max(max_y1, d.y1)
    });
    setMaxY1(max_y1)
    graph.links.forEach(link => {
      link.width = link.width * 1;
    });

    console.log(max_y1);

    sankey.update(graph);

    svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke", "#000")
      .attr("stroke-opacity", 0.2)
      .selectAll("path")
      .data(graph.links)
      .join("path")
      .attr("d", sankeyLinkHorizontal())
      .attr("stroke-width", d => Math.max(1, d.width));

    const node = svg
      .append("g")
      .selectAll("g")
      .data(graph.nodes)
      .join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`);

    node
      .append("rect")
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", "steelblue");

    node.append("text")
      .attr("x", 6 + sankey.nodeWidth())
      .attr("text-anchor", "start")
      .attr("y", d => 10)
      .attr("dy", "0.35em")
      .text(d => d.name)
    node.append("text")
      .attr("x", 6 + sankey.nodeWidth())
      .attr("text-anchor", "start")
      .attr("y", d => 30)
      .attr("dy", "0.35em")
      .text(d => d.value)

  }, [data]);

  return (
    <svg
      ref={svgRef}
      width={width + 100}
      height={maxY1}
      style={{ font: '11px' }}
    />
  );
};

export default SankeyDiagram;
