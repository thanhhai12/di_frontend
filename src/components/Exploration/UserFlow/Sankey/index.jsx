import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';

const SankeyDiagram = ({ data, steps, onNodeClick, currentPath, isLastStep = false }) => {
  const svgRef = useRef(null);
  const stepWidth = 180;
  const width = stepWidth * steps;
  const height = 600;
  const containerRef = useRef(null);
  const [activeNodeId, setActiveNodeId] = useState(null);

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
    if (!data || data.nodes.length === 0) return;
    console.log("rendering sankey", { isLastStep, data: data.nodes });
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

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

    // --- Sort nodes by value at each step ---
    const nodesByStep = d3.group(graph.nodes, d => d.step);
    for (const [, nodes] of nodesByStep) {
      nodes.sort((a, b) => b.value - a.value);
    }

    // --- Sort links by value for each node (start node only) ---
    graph.nodes.forEach(node => {
      if (node.sourceLinks) {
        node.sourceLinks.sort((a, b) => b.value - a.value);
      }
    });

    // --- Custom sort: Sort end node theo thứ tự của start node tương ứng tại step trước ---
    for (let step = 1; step < steps; step++) {
      if (nodesByStep.has(step) && nodesByStep.has(step - 1)) {
        const currStepNodes = nodesByStep.get(step) || [];
        const prevStepNodes = nodesByStep.get(step - 1) || [];
        // Map: end node id -> index of first start node (from prev step) that links to it
        const prevOrder = new Map(prevStepNodes.map((n, i) => [n.id, i]));
        currStepNodes.sort((a, b) => {
          // Find all incoming links from prev step for a and b
          const aSources = (a.targetLinks || [])
            .map(l => l.source)
            .filter(s => s.step === step - 1)
            .map(s => prevOrder.get(s.id))
            .filter(i => i !== undefined);
          const bSources = (b.targetLinks || [])
            .map(l => l.source)
            .filter(s => s.step === step - 1)
            .map(s => prevOrder.get(s.id))
            .filter(i => i !== undefined);
          const aMin = aSources.length > 0 ? Math.min(...aSources) : Infinity;
          const bMin = bSources.length > 0 ? Math.min(...bSources) : Infinity;
          if (aMin !== bMin) return aMin - bMin;
          // If tie, sort by value descending
          return b.value - a.value;
        });
      }
    }

    let max_y1 = 0
    let heightRatio = 1

    // Store original heights before any modifications
    const originalHeights = new Map();
    graph.nodes.forEach(d => {
      originalHeights.set(d.id, d.y1 - d.y0);
    });

    // First pass: calculate initial positions and find max height
    graph.nodes.forEach(d => {

      // Vertical position
      const stepNodes = nodesByStep.get(d.step);
      const nodeIndex = stepNodes.indexOf(d);

      // Calculate y0 with 20px gaps
      const originalHeight = originalHeights.get(d.id);
      d.y0 = nodeIndex === 0
        ? 20 // First node starts at 20px
        : stepNodes[nodeIndex - 1].y1 + 20; // Others start 20px below previous node

      // Calculate y1 based on original height
      d.y1 = d.y0 + originalHeight;

      max_y1 = Math.max(max_y1, d.y1)
    });

    // Calculate height ratio and adjust positions
    heightRatio = max_y1 / height

    // Recalculate all positions with height ratio applied
    graph.nodes.forEach(d => {
      // Calculate x position based on direction
      if (isLastStep) {
        // Right to left: reverse the step positioning
        // For isLastStep, we want step 0 (Begin/End) to be on the rightmost position
        d.x0 = (steps - 1 - d.step) * stepWidth + 360;
        d.x1 = d.x0 + sankey.nodeWidth();
      } else {
        // Left to right: normal positioning
        d.x0 = d.step * stepWidth;
        d.x1 = d.x0 + sankey.nodeWidth();
      }
    });

    // Recalculate vertical positions with proper spacing and height ratio
    for (const [step, stepNodes] of nodesByStep) {
      let currentY = 20; // Start at 20px for first node

      stepNodes.forEach((d, nodeIndex) => {
        d.y0 = currentY;
        const originalHeight = originalHeights.get(d.id);
        d.y1 = d.y0 + (originalHeight / heightRatio);
        currentY = d.y1 + 20; // 20px gap between nodes
      });
    }

    graph.links.forEach(link => {
      link.width = link.width / heightRatio;
    });

    sankey.update(graph);

    // Tooltip
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "sankey-tooltip")
      .style("opacity", 0)
      .style("position", "absolute");

    // Add style tag for tooltip
    d3.select("head")
      .append("style")
      .text(tooltipStyles);

    // Helper: get links for a node at a step
    function getLinksForStep(node, step, direction = "out") {
      if (direction === "out") {
        return (node.sourceLinks || []).filter(l => l.target.step === step);
      } else {
        return (node.targetLinks || []).filter(l => l.source.step === step);
      }
    }

    // Helper: get % value for end node compared to its start node(s)
    function getBranchPercent(node) {
      if (!node.targetLinks || node.targetLinks.length === 0) return "";
      // Find all incoming links from previous step
      const prevStep = node.step - 1;
      const incoming = node.targetLinks.filter(l => l.source.step === prevStep);
      if (incoming.length === 0) return "";
      // For each incoming link, show % of link.value / source.value
      return incoming.map(l => {
        const percent = l.value && l.source.value ? (l.value / l.source.value * 100).toFixed(1) : "0";
        return `<div>From <b>${l.source.name}</b>: <b>${percent}%</b> (${l.value}/${l.source.value})</div>`;
      }).join("");
    }

    // Helper: get links for all steps for a node
    function getStepLinksHtml(node) {
      let html = "";
      // Incoming links for each step before node.step
      for (let s = 0; s < node.step; s++) {
        const links = getLinksForStep(node, s, "in");
        if (links.length > 0) {
          html += `<div style="margin-top:4px;"><b>From Step ${s}:</b></div>`;
          links.forEach(l => {
            const percent = l.value && l.source.value ? (l.value / l.source.value * 100).toFixed(1) : "0";
            html += `<div style="margin-left:8px;">← ${l.source.name}: <b>${l.value}</b> (${percent}%)</div>`;
          });
        }
      }
      // Outgoing links for each step after node.step (including the last step)
      for (let s = node.step + 1; s <= steps; s++) {
        const links = getLinksForStep(node, s, "out");
        if (links.length > 0) {
          html += `<div style="margin-top:4px;"><b>To Step ${s}:</b></div>`;
          links.forEach(l => {
            const percent = l.value && node.value ? (l.value / node.value * 100).toFixed(1) : "0";
            html += `<div style="margin-left:8px;">→ ${l.target.name}: <b>${l.value}</b> (${percent}%)</div>`;
          });
        }
      }

      return html;
    }

    // --- Draw links as paths, make chúng hoverable/clickable ---
    const link = svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke-opacity", 0.2)
      .selectAll("path")
      .data(graph.links)
      .join("path")
      .attr("d", sankeyLinkHorizontal())
      .attr("stroke", "#4682b4")
      .attr("stroke-width", d => Math.max(1, d.width))
      .attr("opacity", d => {
        return 1;
      })
      .attr("cursor", "pointer")
      .each(function (d) {
        // Nếu là link sau node active, ẩn bằng stroke-dasharray
        if (activeNodeId && d.source.id === activeNodeId) {
          const path = d3.select(this);
          const totalLength = this.getTotalLength();
          path.attr("stroke-dasharray", totalLength)
            .attr("stroke-dashoffset", totalLength);
        }
      })
      .on("mouseover", function (event, d) {
        d3.select(this)
          .attr("stroke", "#578FCA")
          .attr("stroke-opacity", 0.3);

        // Show tooltip for end node (d.target)
        let html = `
        <div>
          <strong>${d.target.name}</strong><br/>
          Value: ${d.target.value}<br/>
        </div>
        `;
        
        // Add additional API values if available in the node data
        const calculationRelations = {
          'cvr': ['user_count_numerator', 'total_users'],
          'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
          'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
          'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
          'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
          'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
          'event_count_numerator': ['event_count_denominator'],
          'user_count_numerator': ['user_count_denominator', 'total_users']
        };

        // Find related fields based on available data
        let hasRelevantData = false;
        Object.keys(calculationRelations).forEach(calc => {
          if (d.target[calc] !== undefined) {
            hasRelevantData = true;
            const relatedFields = calculationRelations[calc] || [];
            relatedFields.forEach(field => {
              if (d.target[field] !== undefined && d.target[field] !== null) {
                const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const value = typeof d.target[field] === 'number' ? d.target[field].toLocaleString() : d.target[field];
                html += `<div>${formattedField}: ${value}</div>`;
              }
            });
          }
        });
        
        html += getStepLinksHtml(d.target);

        if (d.target.step > 0) {
          const branchHtml = getBranchPercent(d.target);
          if (branchHtml) {
            html += `<div style="margin-top:6px;"><b>Branch % from previous step:</b>${branchHtml}</div>`;
          }
        }

        tooltip.html(html)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px")
          .transition()
          .duration(200)
          .style("opacity", .95);
      })
      .on("mousemove", function (event) {
        tooltip
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function () {
        d3.select(this)
          .attr("stroke", "#4682b4")
          .attr("stroke-opacity", 0.2);

        tooltip.transition()
          .duration(500)
          .style("opacity", 0);
      });

    // Animate links after node click (vẽ từ đầu đến cuối)
    if (activeNodeId) {
      svg.selectAll("path")
        .filter(d => d.source.id === activeNodeId)
        .transition()
        .duration(900)
        .attrTween("stroke-dashoffset", function () {
          const totalLength = this.getTotalLength();
          return d3.interpolateNumber(totalLength, 0);
        });
    }

    // --- Draw nodes ---
    const node = svg
      .append("g")
      .selectAll("g")
      .data(graph.nodes)
      .join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`)
      .on("click", (_event, d) => {
        setActiveNodeId(d.id);
        if (onNodeClick) {
          onNodeClick(d);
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

        // Tooltip content
        let html = `
        <div>
          <strong>${d.name}</strong><br/>
          Value: ${d.value}<br/>
        </div>
        `;
        
        // Add additional API values if available in the node data
        const calculationRelations = {
          'cvr': ['user_count_numerator', 'total_users'],
          'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
          'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
          'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
          'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
          'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
          'event_count_numerator': ['event_count_denominator'],
          'user_count_numerator': ['user_count_denominator', 'total_users']
        };

        // Find related fields based on available data
        Object.keys(calculationRelations).forEach(calc => {
          if (d[calc] !== undefined) {
            const relatedFields = calculationRelations[calc] || [];
            relatedFields.forEach(field => {
              if (d[field] !== undefined && d[field] !== null) {
                const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const value = typeof d[field] === 'number' ? d[field].toLocaleString() : d[field];
                html += `<div>${formattedField}: ${value}</div>`;
              }
            });
          }
        });

        // Add links for all steps
        html += getStepLinksHtml(d);

        // If end node (has incoming links from previous step), show % value compared to start node(s)
        if (d.step > 0) {
          const branchHtml = getBranchPercent(d);
          if (branchHtml) {
            html += `<div style="margin-top:6px;"><b>Branch % from previous step:</b>${branchHtml}</div>`;
          }
        }

        tooltip.html(html)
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
      .attr("x", d => isLastStep ? -6 : 6 + sankey.nodeWidth())
      .attr("text-anchor", isLastStep ? "end" : "start")
      .attr("y", () => 5)
      .attr("dy", "0.35em")
      .attr("font-size", "11px")
      .text(d => d.name)
    node.append("text")
      .attr("x", d => isLastStep ? -6 : 6 + sankey.nodeWidth())
      .attr("text-anchor", isLastStep ? "end" : "start")
      .attr("y", () => 18)
      .attr("dy", "0.35em")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .text(d => d.value)

    if (containerRef.current) {
      setTimeout(() => {
        const container = containerRef.current;
        if (isLastStep) {
          // For first step, scroll to the left to show the "Begin" node (step 0, positioned on the left)
          console.log('Scrolling to left, scrollLeft: 0');
          container.scrollTo({
            left: 0,
            behavior: 'smooth'
          });
        } else {
          // For last step, scroll to the right to show the "End" node (step 0, positioned on the right)
          const scrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
          console.log('Scrolling to right, scrollLeft:', scrollLeft);
          container.scrollTo({
            left: scrollLeft,
            behavior: 'smooth'
          });
        }
      }, 100); // Small delay to ensure render is complete
    }

    return () => {
      d3.selectAll(".sankey-tooltip").remove();
      d3.select(svgRef.current).selectAll('g').remove();
      d3.select(svgRef.current).selectAll('rect').remove();
      d3.select(svgRef.current).selectAll('text').remove();
    };
  }, [data, isLastStep]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '650px',
        overflowX: 'auto',
        overflowY: 'auto',
        padding: 4,
        position: 'relative',
      }}
    >
      {/* Step headers */}
      <div
        style={{
          display: 'flex',

          top: 0,
          zIndex: 2,
          background: 'linear-gradient(90deg, #f8fafc 0%, #eaf1fb 100%)',
          borderRadius: 8,
          marginBottom: 8,
          boxShadow: '0 1px 0 0 #e5e7eb',
        }}
      >
        {isLastStep &&
          <div className={`min-w-[${stepWidth}px]`}>
          </div>
        }
        {(() => {
          const headers = [...Array(steps)].map((_, index) => {
            const displayStep = index + 1;
            return (
              <div
                key={index}
                style={{
                  minWidth: stepWidth,
                  padding: '8px 0',
                  borderRight: index !== steps - 1 ? '1px solid #e5e7eb' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(90,155,212,0.07)',
                  borderRadius: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    color: '#4682b4',
                    fontWeight: 600,
                    letterSpacing: 0.2,
                  }}
                >
                  Step {displayStep}
                </span>
              </div>
            );
          });

          // If isLastStep, reverse the headers to match the reversed visual layout
          return isLastStep ? headers.reverse() : headers;
        })()}
      </div>
      <div style={{ width: width + 200, height: height + 600, position: 'relative' }}>
        <svg
          ref={svgRef}
          width={width + 200}
          height={height + 600}
          style={{
            font: '11px "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
            background: 'transparent',
            borderRadius: 8,
            display: 'block',
          }}
        />
      </div>
      {/* Legend */}
    </div>
  );
};


export default SankeyDiagram;
