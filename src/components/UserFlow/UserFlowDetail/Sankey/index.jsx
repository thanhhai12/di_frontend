import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';

const SankeyDiagram = ({ data, steps }) => {
  const svgRef = useRef(null);
  const stepWidth = 180
  const width = stepWidth * steps;

  const height = 600;
  const [maxY1, setMaxY1] = useState(0)
  // const [heightRatio, setHeightRatio] = useState(1)

  const tooltipStyles = `
  .sankey-tooltip {
    position: absolute;
    padding: 8px;
    background: rgba(0, 0, 0, 0.8);
    color: #fff;
    border-radius: 4px;
    font-size: 12px;
    pointer-events: none;
    z-index: 100;
  }
`;

  useEffect(() => {
    if (!data || data.nodes.length == 0) return
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous renders

    const sankey = d3Sankey()
      .nodeWidth(15)
      .nodePadding(0)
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
    // const stepWidth = 120 || (width - 40) / maxStep;

    // Group nodes by step for vertical positioning
    const nodesByStep = d3.group(graph.nodes, d => d.step);

    let max_y1 = 0
    let heightRatio = 1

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
      d.y1 = d.y0 + dd;

      max_y1 = Math.max(max_y1, d.y1)
    });
    // if (heightRatio == 1 && max_y1 != height) {
    //   setHeightRatio(max_y1 / height)
    // }
    heightRatio = max_y1 / height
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
      d.y1 = d.y0 + dd / heightRatio;
    });

    graph.links.forEach(link => {
      link.width = link.width / heightRatio;
    });

    sankey.update(graph);

    svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke", "#4682b4")
      .attr("stroke-opacity", 0.2)
      .selectAll("path")
      .data(graph.links)
      .join("path")
      .attr("d", sankeyLinkHorizontal())
      .attr("stroke-width", d => d.width);

    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "sankey-tooltip")
      .style("opacity", 0)
      .style("position", "absolute");

    // Add style tag for tooltip
    d3.select("head")
      .append("style")
      .text(tooltipStyles);

    const node = svg
      .append("g")
      .selectAll("g")
      .data(graph.nodes)
      .join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`)
      .on("mouseover", (event, d) => {
        tooltip.transition()
          .duration(200)
          .style("opacity", .9);
        tooltip.html(`
        <div>
          <strong>${d.name}</strong><br/>
          Value: ${d.value}<br/>
          Step: ${d.step + 1}
        </div>
      `)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", () => {
        tooltip.transition()
          .duration(500)
          .style("opacity", 0);
      });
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
      .attr("y", d => 28)
      .attr("dy", "0.35em")
      .attr("font-weight", "bold")
      .text(d => d.value)

    return () => {
      d3.selectAll(".sankey-tooltip").remove();
    };
  }, [data]);

  return (
    <svg
      ref={svgRef}
      width={width + 200}
      height={height}
      style={{ font: '11px' }}
    />
  );
};

export default SankeyDiagram;
