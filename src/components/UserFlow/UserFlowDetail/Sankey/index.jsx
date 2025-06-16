import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';

const SankeyDiagram = ({ data, steps, onNodeClick }) => {
  const svgRef = useRef(null);
  const stepWidth = 180
  const width = stepWidth * steps;
  const height = 600;
  const containerRef = useRef(null);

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

    // Add glow filter definition
    const defs = svg.append("defs");
    const filter = defs.append("filter")
      .attr("id", "glow")
      .attr("height", "200%")
      .attr("width", "200%")
      .attr("x", "-50%")
      .attr("y", "-50%");

    filter.append("feGaussianBlur")
      .attr("stdDeviation", "3")
      .attr("result", "coloredBlur");

    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode")
      .attr("in", "coloredBlur");
    feMerge.append("feMergeNode")
      .attr("in", "SourceGraphic");


    const sankey = d3Sankey()
      .nodeWidth(15)
      .nodePadding(0)
      // .nodeSort((a, b) => b.value - a.value)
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
        ? 25 // First node starts
        : stepNodes[nodeIndex - 1].y1 + 25; // Others start below previous node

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
      .attr("stroke-width", d => Math.max(1, d.width));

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
      .on("click", (event, d) => {
        if (onNodeClick) {
          onNodeClick(d.id);
        }
      })
      .on("mouseover", (event, d) => {
        d3.select(event.currentTarget)
          .select("rect")
          .style("filter", "url(#glow)")
          .attr("fill", "#5a9bd4");  // Lighter blue on hover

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
      .on("mouseout", (event) => {
        d3.select(event.currentTarget)
          .select("rect")
          .style("filter", null)
          .attr("fill", "steelblue");  // Return to original color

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
      .attr("y", d => 5)
      .attr("dy", "0.35em")
      .attr("font-size", "11px")
      .text(d => d.name)
    node.append("text")
      .attr("x", 6 + sankey.nodeWidth())
      .attr("text-anchor", "start")
      .attr("y", d => 18)
      .attr("dy", "0.35em")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .text(d => d.value)

    if (containerRef.current) {
      setTimeout(() => {
        const container = containerRef.current;
        const isAtRight = container.scrollLeft + container.clientWidth >= container.scrollWidth - 200;
        if (isAtRight) {
          container.scrollTo({
            left: container.scrollWidth,
            behavior: 'smooth'
          });
        }
      }, 100); // Small delay to ensure render is complete
    }

    return () => {
      d3.selectAll(".sankey-tooltip").remove();
    };
  }, [data, onNodeClick]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        overflowX: 'auto',
        overflowY: 'hidden'
      }}
    >
      {/* Step dividers */}
      <div className="flex">
        {[...Array(steps)].map((_, index) => (
          <div
            key={index}
            className="flex border-r border-gray-200 min-w-[180px] p-2"
          >
            <span className="text-sm text-gray-500">Step {index}</span>
          </div>
        ))}
      </div>
      <svg
        ref={svgRef}
        width={width + 200}
        height={height + 40}
        style={{ font: '11px sans-serif' }}
      />
    </div>
  );
};

export default SankeyDiagram;
