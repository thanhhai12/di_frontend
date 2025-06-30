import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';
import { useState, useMemo } from 'react';

const SankeyDiagram = ({ data, steps, onNodeClick, currentPath }) => {
  const svgRef = useRef(null);
  const stepWidth = 180;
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

  // --- State for expanded "Others" nodes ---
  // expandedOthers: { [step]: { [parentNodeId]: number } }
  // value = number of nodes to expand for this parentNodeId at this step
  const [expandedOthers, setExpandedOthers] = useState({});

  // --- Helper to get expanded count for a node at a step ---
  const getExpandedCount = (step, parentId) => {
    return expandedOthers?.[step]?.[parentId] || 2; // default: show top 2
  };

  // --- Memoized grouped data for rendering ---
  const groupedData = useMemo(() => {
    if (!data || !data.nodes) return data;

    // Deep clone nodes/links to avoid mutating original data
    let nodes = data.nodes.map(n => ({ ...n }));
    let links = data.links.map(l => ({ ...l }));

    // Grouping logic for each step except step 0
    for (let step = 1; step < steps; step++) {
      // Find all parent nodes at step-1
      const parentNodes = nodes.filter(n => n.step === step - 1);

      parentNodes.forEach(parent => {
        // Find all outgoing links from this parent to nodes at this step
        const outgoing = links.filter(
          l => l.source === parent.id && nodes.find(n => n.id === l.target)?.step === step
        );
        if (outgoing.length <= getExpandedCount(step, parent.id)) return; // nothing to group

        // Sort outgoing by value desc
        const sorted = outgoing
          .map(l => ({
            ...l,
            targetNode: nodes.find(n => n.id === l.target),
          }))
          .sort((a, b) => (b.targetNode?.value || 0) - (a.targetNode?.value || 0));

        // Take top N, group rest
        const expandedCount = getExpandedCount(step, parent.id);
        const topLinks = sorted.slice(0, expandedCount);
        const othersLinks = sorted.slice(expandedCount);

        if (othersLinks.length === 0) return;

        // Create/Find "Others" node for this parent at this step
        const othersNodeId = `others-${parent.id}-step${step}`;
        let othersNode = nodes.find(n => n.id === othersNodeId);
        if (!othersNode) {
          othersNode = {
            id: othersNodeId,
            name: "Others",
            step,
            value: 0,
            isOthers: true,
            parentId: parent.id,
            expandedCount,
            originalNodeIds: [],
          };
          nodes.push(othersNode);
        }
        // Sum value for Others node: tổng value của các node được group bên trong node Others này
        othersNode.value = othersLinks.reduce((sum, l) => sum + (l.targetNode?.value || 0), 0);
        othersNode.originalNodeIds = othersLinks.map(l => l.target);

        // Remove grouped links and their target nodes from this step
        links = links.filter(l => !othersLinks.some(ol => ol.source === l.source && ol.target === l.target));
        nodes = nodes.filter(
          n =>
            !(
              n.step === step &&
              othersLinks.some(ol => ol.target === n.id)
            )
        );

        // Add new link from parent to Others node
        links.push({
          source: parent.id,
          target: othersNodeId,
          value: othersNode.value,
          isOthers: true,
          originalLinks: othersLinks.map(l => ({
            ...l,
            targetNode: l.targetNode,
          })),
        });
      });
    }

    // When expanding an "Others" node, replace it with its next 3 nodes
    // (handled in click event below, but here we just prepare the data structure)
    return { nodes, links };
  }, [data, steps, expandedOthers]);

  // --- Click handler for nodes (expand Others or normal click) ---
  const handleNodeClick = nodeId => {
    const node = groupedData.nodes.find(n => n.id === nodeId);
    if (node?.isOthers) {
      // Expand 3 more nodes for this parent at this step
      setExpandedOthers(prev => {
        const step = node.step;
        const parentId = node.parentId;
        const prevCount = getExpandedCount(step, parentId);
        // Only expand if there are more to show
        const total = node.originalNodeIds?.length || 0;
        if (prevCount >= total + 2) return prev; // nothing more to expand
        return {
          ...prev,
          [step]: {
            ...(prev[step] || {}),
            [parentId]: prevCount + 3,
          },
        };
      });
    } else {
      if (onNodeClick) onNodeClick(nodeId);
    }
  };

  // --- Sankey rendering logic (unchanged, but use groupedData instead of data) ---
  // ... (copy your original useEffect here, but replace all "data" with "groupedData")
  // ... (replace onNodeClick(d.id) with handleNodeClick(d.id))

  useEffect(() => {
    if (!groupedData || groupedData.nodes.length === 0) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // ... (rest of your original useEffect code, but use groupedData instead of data)
    // Replace all "data" with "groupedData" in this effect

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
    const validLinks = groupedData.links.filter(link => {
      const sourceExists = groupedData.nodes.some(node => node.id === link.source);
      const targetExists = groupedData.nodes.some(node => node.id === link.target);
      return sourceExists && targetExists;
    });
    const graph = {
      nodes: [...groupedData.nodes],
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

    heightRatio = max_y1 / height
    graph.nodes.forEach(d => {
      d.x0 = d.step * stepWidth;
      d.x1 = d.x0 + sankey.nodeWidth();

      // Vertical position
      const stepNodes = nodesByStep.get(d.step);
      const nodeIndex = stepNodes.indexOf(d);

      // Calculate y0 with 25px gaps
      const dd = d.y1 - d.y0
      d.y0 = nodeIndex === 0
        ? 25 // First node starts
        : stepNodes[nodeIndex - 1].y1 + 25; // Others start below previous node

      // Calculate y1 based
      d.y0 = nodeIndex === 0
        ? 20 // First node starts at 20px
        : stepNodes[nodeIndex - 1].y1 + 20; // Others start 20px below previous node

      // Calculate y1 based on value
      d.y1 = d.y0 + dd;

      max_y1 = Math.max(max_y1, d.y1)
    });

    heightRatio = max_y1 / height
    graph.nodes.forEach(d => {
      d.x0 = d.step * stepWidth;
      d.x1 = d.x0 + sankey.nodeWidth();

      // Vertical position
      const stepNodes = nodesByStep.get(d.step);
      const nodeIndex = stepNodes.indexOf(d);

      // Calculate y0 with 25px gaps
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

    // --- Draw links as paths, make them hoverable/clickable ---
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
      .attr("cursor", "pointer")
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

    // --- Draw nodes ---
    const node = svg
      .append("g")
      .selectAll("g")
      .data(graph.nodes)
      .join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`)
      .on("click", (_event, d) => {
        handleNodeClick(d.id);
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
          .attr("fill", d => d.isOthers ? "#b0b0b0" : "steelblue");  // Return to original color

        tooltip.transition()
          .duration(500)
          .style("opacity", 0);
      });

    node
      .append("rect")
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", d => d.isOthers ? "#b0b0b0" : "steelblue")
      .attr("cursor", d => d.isOthers ? "pointer" : "pointer");

    node.append("text")
      .attr("x", 6 + sankey.nodeWidth())
      .attr("text-anchor", "start")
      .attr("y", () => 5)
      .attr("dy", "0.35em")
      .attr("font-size", "11px")
      .text(d => d.name)
    node.append("text")
      .attr("x", 6 + sankey.nodeWidth())
      .attr("text-anchor", "start")
      .attr("y", () => 18)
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
  }, [groupedData, onNodeClick, currentPath]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '650px',
        overflowX: 'auto',
        overflowY: 'auto',
        padding: 24,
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
        {[...Array(steps)].map((_, index) => (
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
              marginRight: 4,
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
              Step {index + 1}
            </span>
          </div>
        ))}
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
