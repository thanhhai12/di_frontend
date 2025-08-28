import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';

const SankeyDiagram = ({ data, steps, onNodeClick, currentPath, isLastStep = false }) => {
  const svgRef = useRef(null);

  // Hai panel cho 2 chiều scroll
  const ltrContainerRef = useRef(null); // first event -> scroll sang phải
  const rtlContainerRef = useRef(null); // last event  -> scroll sang trái (direction: rtl)
  const containerRef = isLastStep ? rtlContainerRef : ltrContainerRef;

  const stepWidth = 180;
  const width = stepWidth * steps;
  const height = 600;
  const [activeNodeId, setActiveNodeId] = useState(null);
  // Tooltip/hover control refs
  const showTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const rafRef = useRef(null);
  const lastEventRef = useRef(null);

  const totalWidth = width + 200;    // giữ nguyên logic width đang dùng cho header + svg
  const totalHeight = height + 600;  // giữ nguyên như code gốc

  const tooltipStyles = `
  .sankey-tooltip {
    position: absolute;
    padding: 10px 12px;
    background: #ffffff;
    color: #0f172a;
    border-radius: 8px;
    font-size: 12px;
    line-height: 1.4;
    pointer-events: none;
    z-index: 100;
    max-width: 360px;
    white-space: normal;
    overflow-wrap: anywhere;
    border: 1px solid rgba(15,23,42,0.06);
    box-shadow: 0 8px 24px rgba(15,23,42,0.12), 0 2px 6px rgba(15,23,42,0.06);
    transform: translateY(4px) scale(0.98);
    opacity: 0;
    transition: opacity 120ms ease, transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
    will-change: transform, opacity;
    backdrop-filter: saturate(120%) blur(2px);
  }
  .sankey-tooltip.show {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  .sankey-tooltip .tt-title { font-weight: 600; margin-bottom: 4px; }
  .sankey-tooltip .tt-muted { color: #475569; }
  .sankey-tooltip .tt-section { margin-top: 6px; padding-top: 6px; border-top: 1px dashed rgba(15,23,42,0.08); }
`;

  useEffect(() => {
    if (!data || !data.nodes || data.nodes.length === 0) return;

    const DEFAULT_NODE_COLOR = 'steelblue';
    const DEFAULT_LINK_COLOR = '#c5d4e6';
    const HIGHLIGHT_COLOR = '#f59e0b'; // orange-500

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Glow filter
    const defs = svg.append("defs");
    const filter = defs.append("filter")
      .attr("id", "glow")
      .attr("height", "200%")
      .attr("width", "200%")
      .attr("x", "-50%")
      .attr("y", "-50%");
    filter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "coloredBlur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    const sankey = d3Sankey().nodeWidth(15).nodePadding(0).extent([[0, 0], [width, height]]);

    // Validate links
    const validLinks = (data.links || []).filter(l =>
      data.nodes.some(n => n.id === l.source) && data.nodes.some(n => n.id === l.target)
    );
    const graph = { nodes: [...data.nodes], links: validLinks };
    const nodeMap = new Map(graph.nodes.map(d => [d.id, d]));
    graph.links.forEach(link => { link.source = nodeMap.get(link.source); link.target = nodeMap.get(link.target); });

    sankey(graph);

    // Sorts
    const nodesByStep = d3.group(graph.nodes, d => d.step);
    for (const [, nodes] of nodesByStep) nodes.sort((a, b) => b.value - a.value);
    graph.nodes.forEach(n => n.sourceLinks && n.sourceLinks.sort((a, b) => b.value - a.value));
    for (let step = 1; step < steps; step++) {
      if (nodesByStep.has(step) && nodesByStep.has(step - 1)) {
        const curr = nodesByStep.get(step) || [];
        const prev = nodesByStep.get(step - 1) || [];
        const prevOrder = new Map(prev.map((n, i) => [n.id, i]));
        curr.sort((a, b) => {
          const toIdxs = n =>
            (n.targetLinks || [])
              .map(l => l.source).filter(s => s.step === step - 1)
              .map(s => prevOrder.get(s.id)).filter(i => i !== undefined);
          const amin = (toIdxs(a)[0] ?? Infinity);
          const bmin = (toIdxs(b)[0] ?? Infinity);
          return amin !== bmin ? amin - bmin : b.value - a.value;
        });
      }
    }

    // Re-layout with fixed spacing
    const originalHeights = new Map(graph.nodes.map(d => [d.id, d.y1 - d.y0]));
    let max_y1 = 0;

    graph.nodes.forEach(d => {
      const stepNodes = nodesByStep.get(d.step); const idx = stepNodes.indexOf(d);
      const h = originalHeights.get(d.id);
      d.y0 = idx === 0 ? 20 : stepNodes[idx - 1].y1 + 20;
      d.y1 = d.y0 + h;
      max_y1 = Math.max(max_y1, d.y1);
    });

    const heightRatio = max_y1 / height;

    graph.nodes.forEach(d => {
      if (isLastStep) { d.x0 = (steps - 1 - d.step) * stepWidth + 360; d.x1 = d.x0 + sankey.nodeWidth(); }
      else { d.x0 = d.step * stepWidth; d.x1 = d.x0 + sankey.nodeWidth(); }
    });

    for (const [, stepNodes] of nodesByStep) {
      let y = 20;
      stepNodes.forEach(d => {
        d.y0 = y;
        d.y1 = d.y0 + (originalHeights.get(d.id) / heightRatio);
        y = d.y1 + 20;
      });
    }

    graph.links.forEach(l => { l.width = l.width / heightRatio; });
    sankey.update(graph);

    // Tooltip: gắn vào đúng container đang active (LTR hoặc RTL)
    const host = containerRef.current;
    const tooltip = d3.select(host)
      .append("div").attr("class", "sankey-tooltip")
      .style("position", "absolute");

    if (!document.getElementById("sankey-tooltip-style")) {
      const style = document.createElement("style");
      style.id = "sankey-tooltip-style";
      style.textContent = tooltipStyles;
      document.head.appendChild(style);
    }

    function positionTooltip(event) {
      const rect = host.getBoundingClientRect();
      // Avoid forced reflow while moving; measure once on show
      const tw = tooltip.node().offsetWidth || 240;
      const th = tooltip.node().offsetHeight || 80;
      const rawX = event.clientX - rect.left + 10;
      const rawY = event.clientY - rect.top - 28;
      const x = Math.max(0, Math.min(rawX, rect.width - tw - 8));
      const y = Math.max(0, Math.min(rawY, rect.height - th - 8));
      tooltip.style("left", `${x}px`).style("top", `${y}px`);
    }

    function schedulePosition(event) {
      lastEventRef.current = event;
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        if (lastEventRef.current) positionTooltip(lastEventRef.current);
        rafRef.current = null;
      });
    }

    function showTooltip(html, event) {
      if (hideTimerRef.current) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null; }
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      tooltip.html(html);
      // Measure once to get correct width/height before positioning
      const rect = host.getBoundingClientRect();
      void tooltip.node().offsetWidth; // trigger layout once
      positionTooltip(event);
      showTimerRef.current = setTimeout(() => {
        tooltip.classed('show', true);
      }, 60);
    }

    function hideTooltip() {
      if (showTimerRef.current) { clearTimeout(showTimerRef.current); showTimerRef.current = null; }
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        tooltip.classed('show', false);
      }, 120);
    }

    // Helpers
    function getLinksForStep(node, step, dir = "out") {
      return dir === "out"
        ? (node.sourceLinks || []).filter(l => l.target.step === step)
        : (node.targetLinks || []).filter(l => l.source.step === step);
    }
    function getBranchPercent(node) {
      if (!node.targetLinks || node.targetLinks.length === 0) return "";
      const prevStep = node.step - 1;
      const incoming = node.targetLinks.filter(l => l.source.step === prevStep);
      if (incoming.length === 0) return "";
      return incoming.map(l => {
        const pct = l.value && l.source.value ? (l.value / l.source.value * 100).toFixed(1) : "0";
        return `<div>From <b>${l.source.name}</b>: <b>${pct}%</b> (${l.value}/${l.source.value})</div>`;
      }).join("");
    }
    function stepLinksHtml(node) {
      let html = "";
      for (let s = 0; s < node.step; s++) {
        const links = getLinksForStep(node, s, "in");
        if (links.length) {
          html += `<div style="margin-top:4px;"><b>From Step ${s}:</b></div>`;
          links.forEach(l => {
            const pct = l.value && l.source.value ? (l.value / l.source.value * 100).toFixed(1) : "0";
            html += `<div style="margin-left:8px;">← ${l.source.name}: <b>${l.value}</b> (${pct}%)</div>`;
          });
        }
      }
      for (let s = node.step + 1; s <= steps; s++) {
        const links = getLinksForStep(node, s, "out");
        if (links.length) {
          html += `<div style="margin-top:4px;"><b>To Step ${s}:</b></div>`;
          links.forEach(l => {
            const pct = l.value && node.value ? (l.value / node.value * 100).toFixed(1) : "0";
            html += `<div style="margin-left:8px;">→ ${l.target.name}: <b>${l.value}</b> (${pct}%)</div>`;
          });
        }
      }
      return html;
    }

    function buildTooltipHtmlForNode(d) {
      let html = `<div class="tt-title">${d.name}</div><div class="tt-muted">Value: ${d.value}</div>`;
      const relHtml = calcRelationsHtml(d);
      if (relHtml) html += `<div class="tt-section">${relHtml}</div>`;
      const linksHtml = stepLinksHtml(d);
      if (linksHtml) html += `<div class="tt-section">${linksHtml}</div>`;
      if (d.step > 0) {
        const b = getBranchPercent(d);
        if (b) html += `<div class="tt-section"><b>Branch % from previous step:</b>${b}</div>`;
      }
      return html;
    }

    function buildTooltipHtmlForLink(d) {
      let html = `<div class="tt-title">${d.target.name}</div><div class="tt-muted">Value: ${d.target.value}</div>`;
      const relHtml = calcRelationsHtml(d.target);
      if (relHtml) html += `<div class="tt-section">${relHtml}</div>`;
      const linksHtml = stepLinksHtml(d.target);
      if (linksHtml) html += `<div class="tt-section">${linksHtml}</div>`;
      if (d.target.step > 0) {
        const b = getBranchPercent(d.target);
        if (b) html += `<div class="tt-section"><b>Branch % from previous step:</b>${b}</div>`;
      }
      return html;
    }
    function calcRelationsHtml(d) {
      const rel = {
        'cvr': ['user_count_numerator', 'total_users'],
        'avg_rate': ['event_count_numerator', 'event_count_denominator'],
        'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
        'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
        'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
        'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
        'event_count_numerator': ['event_count_denominator'],
        'user_count_numerator': ['user_count_denominator', 'total_users']
      };
      let html = "";
      Object.keys(rel).forEach(k => {
        if (d[k] !== undefined) {
          rel[k].forEach(f => {
            if (d[f] !== undefined && d[f] !== null) {
              const label = f.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              const val = typeof d[f] === 'number' ? d[f].toLocaleString() : d[f];
              html += `<div>${label}: ${val}</div>`;
            }
          });
        }
      });
      return html;
    }

    // ===== Upstream highlight helpers =====
    function collectUpstream(node) {
      const nodeIds = new Set();
      const links = new Set();
      function dfs(n) {
        if (nodeIds.has(n.id)) return;
        nodeIds.add(n.id);
        (n.targetLinks || []).forEach(l => {
          if (l.source && l.source.step < n.step) {
            links.add(l);
            dfs(l.source);
          }
        });
      }
      dfs(node);
      return { nodeIds, links };
    }
    function applyHighlight(node) {
      const { /* nodeIds, */ links } = collectUpstream(node);
      // Keep node colors unchanged; only dim unrelated links
      svg.selectAll('[data-sankey-node="1"] rect')
        .style('filter', null)
        .attr('fill', DEFAULT_NODE_COLOR);
      svg.selectAll('.sankey-link')
        .attr('stroke', DEFAULT_LINK_COLOR)
        .attr('stroke-opacity', d => links.has(d) ? 0.85 : 0.08);
    }
    function clearHighlight() {
      svg.selectAll('[data-sankey-node="1"] rect')
        .style('filter', null)
        .attr('fill', DEFAULT_NODE_COLOR);
      svg.selectAll('.sankey-link')
        .attr('stroke', DEFAULT_LINK_COLOR)
        .attr('stroke-opacity', 0.2);
    }

    // --- Links ---
    svg.append("g")
      .attr("fill", "none")
      .attr("stroke-opacity", 0.2)
      .selectAll("path")
      .data(graph.links)
      .join("path")
      .attr("class", "sankey-link")
      .attr("d", sankeyLinkHorizontal())
      .attr("stroke", DEFAULT_LINK_COLOR)
      .attr("stroke-width", d => Math.max(1, d.width))
      .attr("cursor", "pointer")
      .style("transition", "stroke-opacity 160ms ease")
      .each(function (d) {
        if (activeNodeId && d.source.id === activeNodeId) {
          const L = this.getTotalLength();
          d3.select(this).attr("stroke-dasharray", L).attr("stroke-dashoffset", L)
            .transition().duration(900)
            .attrTween("stroke-dashoffset", function () {
              const len = this.getTotalLength();
              return d3.interpolateNumber(len, 0);
            });
        }
      })
      .on("mouseenter", function (event, d) {
        const html = buildTooltipHtmlForLink(d);
        showTooltip(html, event);
      })
      .on("mousemove", function (event) {
        schedulePosition(event);
      })
      .on("mouseleave", function () {
        hideTooltip();
      });

    // --- Nodes ---
    const node = svg.append("g")
      .selectAll("g")
      .data(graph.nodes)
      .join("g")
      .attr("data-sankey-node", "1")
      .attr("transform", d => `translate(${d.x0},${d.y0})`)
      .on("click", (_event, d) => { setActiveNodeId(d.id); onNodeClick && onNodeClick(d); })
      .on("mouseenter", (event, d) => {
        applyHighlight(d);
        const html = buildTooltipHtmlForNode(d);
        showTooltip(html, event);
      })
      .on("mousemove", (event) => {
        schedulePosition(event);
      })
      .on("mouseleave", () => {
        hideTooltip();
        clearHighlight();
      });

    node.append("rect")
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", DEFAULT_NODE_COLOR);

    node.append("text")
      .attr("x", d => isLastStep ? -6 : 6 + sankey.nodeWidth())
      .attr("text-anchor", isLastStep ? "end" : "start")
      .attr("y", 5).attr("dy", "0.35em").attr("font-size", "11px")
      .text(d => d.name);

    node.append("text")
      .attr("x", d => isLastStep ? -6 : 6 + sankey.nodeWidth())
      .attr("text-anchor", isLastStep ? "end" : "start")
      .attr("y", 18).attr("dy", "0.35em").attr("font-size", "11px").attr("font-weight", "bold")
      .text(d => d.value);

    // Ẩn tooltip & clear highlight khi chuột không còn trên node/link
    d3.select(host).on("mousemove.hideTooltip", (event) => {
      const t = event.target;
      const onNode = t.closest && t.closest('[data-sankey-node="1"]');
      const onLink = t.closest && t.closest('.sankey-link');
      if (!onNode && !onLink) {
        hideTooltip();
        clearHighlight();
      }
      schedulePosition(event);
    });

    return () => {
      d3.select(host).on("mousemove.hideTooltip", null);
      d3.select(host).selectAll(".sankey-tooltip").remove();
      svg.selectAll('*').remove();
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [data, steps, isLastStep, activeNodeId]);

  // Header Steps (giữ nguyên cách vẽ, nhưng bọc theo panel tương ứng)
  const StepHeaders = () => {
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
          <span style={{ fontSize: 13, color: '#4682b4', fontWeight: 600, letterSpacing: 0.2 }}>
            Step {displayStep}
          </span>
        </div>
      );
    });
    const ordered = isLastStep ? headers.reverse() : headers;
    return isLastStep ? [<div key="spacer" style={{ minWidth: stepWidth }} />, ...ordered] : ordered;
  };

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      {/* PANEL LTR (first event → phải) */}
      {!isLastStep && (
        <div
          ref={ltrContainerRef}
          style={{
            width: '100%',
            height: '650px',
            overflowX: 'auto',
            overflowY: 'auto',
            padding: 4,
            position: 'relative',
            overscrollBehavior: 'contain',
            direction: 'ltr',
            // panel riêng cho hướng LTR
            borderRadius: 8,
          }}
        >
          {/* Step headers */}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div
              style={{
                display: 'flex',
                width: totalWidth,
                top: 0,
                zIndex: 2,
                background: 'linear-gradient(90deg, #f8fafc 0%, #eaf1fb 100%)',
                borderRadius: 8,
                marginBottom: 8,
                boxShadow: '0 1px 0 0 #e5e7eb',
              }}
            >
              <StepHeaders />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ width: totalWidth, height: totalHeight, position: 'relative' }}>
              <svg
                ref={svgRef}
                width={totalWidth}
                height={totalHeight}
                style={{
                  font: '11px "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
                  background: 'transparent',
                  borderRadius: 8,
                  display: 'block',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* PANEL RTL (last event → trái) */}
      {isLastStep && (
        <div
          ref={rtlContainerRef}
          style={{
            width: '100%',
            height: '650px',
            overflowX: 'auto',
            overflowY: 'auto',
            padding: 4,
            position: 'relative',
            overscrollBehavior: 'contain',
            // Quan trọng: lật hướng scroll sang trái
            direction: 'rtl',
            borderRadius: 8,
          }}
        >
          {/* Gói nội dung bên trong để trả lại hiển thị chuẩn (ltr) */}
          <div style={{ display: 'inline-block', direction: 'ltr', minWidth: totalWidth }}>
            {/* Step headers */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  display: 'flex',
                  width: totalWidth,
                  top: 0,
                  zIndex: 2,
                  background: 'linear-gradient(90deg, #f8fafc 0%, #eaf1fb 100%)',
                  borderRadius: 8,
                  marginBottom: 8,
                  boxShadow: '0 1px 0 0 #e5e7eb',
                }}
              >
                <StepHeaders />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ width: totalWidth, height: totalHeight, position: 'relative' }}>
                <svg
                  ref={svgRef}
                  width={totalWidth}
                  height={totalHeight}
                  style={{
                    font: '11px "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
                    background: 'transparent',
                    borderRadius: 8,
                    display: 'block',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SankeyDiagram;
