import { useEffect, useMemo, useRef, useState, useCallback, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

/**
 * TreeEventPicker / EventsCheckboxPicker
 * - Panel dropdown render qua portal
 * - KHÔNG đuổi theo khi scroll (lock-to-document-position-on-open)
 * - Z-index mặc định 25, có thể cấu hình qua prop
 */
function TreeEventPicker({
  mode = "multi",
  options = [],
  value = "",        // single
  valueCsv = "",     // multi (CSV)
  onChange,
  placeholder = "Select events",
  className = "",
  /** Bề ngang trigger */
  minWidth = 220,
  maxWidth = 300,
  /** Khống chế bề ngang panel dropdown */
  panelMin = 300,
  panelMax = 420,
  /** Z-index của dropdown (để bạn tự cấu hình che/phủ) */
  dropdownZIndex = 25,
  

  /** NEW: tuỳ chọn giao diện, mặc định giữ behavior cũ */
  grouping = true,      // true: theo group; false: list phẳng
  showSearch = true,    // ẩn/hiện ô search
}) {
  const isSingle = mode === "single";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const searchInputRef = useRef(null);

  const [panelW, setPanelW] = useState(panelMin);

  // các value người dùng tự thêm (không có trong options), newest first
  const [addedTop, setAddedTop] = useState([]);


  const ToggleIcon = ({ open }) => (
    <span className="tree-toggle" aria-hidden="true">
      <svg viewBox="0 0 12 12" width="12" height="12">
        <rect x="1" y="5" width="10" height="2" rx="1" fill="#6B7280" />
        {!open && <rect x="5" y="1" width="2" height="10" rx="1" fill="#6B7280" />}
      </svg>
    </span>
  );

  // map và tập value có trong options
  const optionMap = useMemo(() => {
    const m = new Map();
    (options || []).forEach((o) => m.set(String(o.value), o.label));
    return m;
  }, [options]);

  const optionVals = useMemo(
    () => new Set((options || []).map((o) => String(o.value))),
    [options]
  );

  // ===== Nhóm động theo o.group (hoặc phẳng)
  const groupOrder = useMemo(() => {
    if (!grouping) return ["__flat__"]; // một nhóm phẳng duy nhất
    const seen = new Set();
    const order = [];
    (options || []).forEach((o) => {
      const g = o.group || "Ungrouped";
      if (!seen.has(g)) { seen.add(g); order.push(g); }
    });
    if (order.length === 0) order.push("Ungrouped");
    return order;
  }, [options, grouping]);

  const groupsMap = useMemo(() => {
    const m = new Map();
    groupOrder.forEach((g) => m.set(g, []));
    if (!grouping) {
      // NHÁNH PHẲNG: dồn toàn bộ options vào "__flat__"
      const arr = m.get("__flat__") || [];
      (options || []).forEach((o) => arr.push(o));
      m.set("__flat__", arr);
      return m;
    }
    // NHÓM: theo o.group
    (options || []).forEach((o) => {
      const g = o.group || "Ungrouped";
      if (!m.has(g)) m.set(g, []);
      m.get(g).push(o);
    });
    return m;
  }, [options, groupOrder, grouping]);

  // Trạng thái mở/đóng theo từng nhóm
  const [openGroups, setOpenGroups] = useState({});
  useEffect(() => {
    setOpenGroups((prev) => {
      const next = {};
      groupOrder.forEach((g) => {
        next[g] = grouping ? (typeof prev[g] === "boolean" ? prev[g] : true) : true;
      });
      return next;
    });
  }, [groupOrder, grouping]);

  // lọc theo search
  const matches = useCallback(
    (label) => String(label || "").toLowerCase().includes(q.trim().toLowerCase()),
    [q]
  );

  // selections hiện tại
  const selectedVal = isSingle ? String(value || "") : "";
  const selectedSet = useMemo(
    () => {
      if (isSingle) return null;
      const result = new Set((valueCsv || "").split(",").filter(Boolean).map(String));
      
      return result;
    },
    [isSingle, valueCsv]
  );

  // snapshot selections dùng để sort "sau khi mở lại"
  const [snapshotSingle, setSnapshotSingle] = useState("");
  const [snapshotMulti, setSnapshotMulti] = useState(new Set());

  // Khi dropdown mở, chụp snapshot selections
  useEffect(() => {
    if (open) {
      if (isSingle) setSnapshotSingle(selectedVal || "");
      else setSnapshotMulti(new Set(selectedSet || []));
      // focus search input khi mở
      requestAnimationFrame(() => {
        try { searchInputRef.current && searchInputRef.current.focus(); } catch {}
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  

  // value đã chọn nhưng không nằm trong options (user gõ thêm)
  const typedSelectedSingle = useMemo(() => {
    if (!isSingle) return [];
    return selectedVal && !optionVals.has(selectedVal) && matches(selectedVal)
      ? [selectedVal]
      : [];
  }, [isSingle, selectedVal, optionVals, matches]);

  const typedSelectedMultiRaw = useMemo(() => {
    if (isSingle) return [];
    return [...(selectedSet || new Set())].filter(
      (v) => !optionVals.has(v) && matches(v)
    );
  }, [isSingle, selectedSet, optionVals, matches]);

  const typedSelectedMulti = useMemo(() => {
    if (isSingle) return [];
    const order = new Map(addedTop.map((v, i) => [v, i])); // v -> index (0 là mới nhất)
    return [...typedSelectedMultiRaw].sort((a, b) => {
      const ia = order.has(a) ? order.get(a) : Number.POSITIVE_INFINITY;
      const ib = order.has(b) ? order.get(b) : Number.POSITIVE_INFINITY;
      return ia - ib;
    });
  }, [isSingle, typedSelectedMultiRaw, addedTop]);

  // sắp xếp: đẩy mục đã-chọn-lúc-mở lên đầu (dựa trên snapshot)
  const sortSelectedFirst = useCallback(
    (arr) => {
      if (isSingle) {
        const sv = snapshotSingle;
        return [...arr].sort((a, b) => {
          const aSel = String(a.value) === sv;
          const bSel = String(b.value) === sv;
          if (aSel !== bSel) return aSel ? -1 : 1;
          return 0;
        });
      }
      const snap = snapshotMulti;
      return [...arr].sort((a, b) => {
        const aSel = snap.has(String(a.value));
        const bSel = snap.has(String(b.value));
        if (aSel !== bSel) return aSel ? -1 : 1;
        return 0;
      });
    },
    [isSingle, snapshotSingle, snapshotMulti]
  );

  // danh sách hiển thị theo nhóm (đã filter & sort)
  const viewGroups = useMemo(() => {
    return groupOrder.map((g) => {
      const raw = groupsMap.get(g) || [];
      const filtered = q.trim() ? raw.filter((o) => matches(o.label)) : raw;
      const sorted = sortSelectedFirst(filtered);
      return { key: g, title: g, items: sorted };
    });
  }, [groupOrder, groupsMap, q, matches, sortSelectedFirst]);

  // chọn
  const pickSingle = (val) => {
    onChange?.(String(val || ""));
    setOpen(false);
  };
  const toggleMulti = (val) => {
    const s = new Set(selectedSet);
    if (s.has(val)) s.delete(val);
    else s.add(val);
    onChange?.(Array.from(s).join(","));
  };

  // bulk
  const selectAll = () => {
    if (isSingle) return;
    const query = q.trim();
    const baseList = query ? viewGroups.flatMap((g) => g.items) : options || [];
    onChange?.(baseList.map((o) => String(o.value)).join(","));
  };
  const clearAll = () => onChange?.("");

  // close on outside (pointerdown + focusin) and on Escape
  useEffect(() => {
    if (!open) return;
    const onDocDown = (e) => {
      const inTrigger = rootRef.current && rootRef.current.contains(e.target);
      const inPanel = panelRef.current && panelRef.current.contains(e.target);
      if (!inTrigger && !inPanel) setOpen(false);
    };
    const onFocusIn = (e) => {
      const inTrigger = rootRef.current && rootRef.current.contains(e.target);
      const inPanel = panelRef.current && panelRef.current.contains(e.target);
      if (!inTrigger && !inPanel) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDocDown, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocDown, true);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // đang search thì auto expand tất cả nhóm
  useEffect(() => {
    if (q.trim()) {
      setOpenGroups((prev) => {
        const next = {};
        const keys = Object.keys(prev);
        keys.forEach((k) => (next[k] = true));
        return next;
      });
    }
  }, [q]);

  // Enter để thêm value chưa có
  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return;
    const v = q.trim();
    if (!v) return;
    const existed =
      (options || []).find((o) => String(o.label) === v) ||
      (options || []).find((o) => String(o.value) === v);
    const toAdd = existed ? String(existed.value) : v;

    if (isSingle) {
      if (!existed)
        setAddedTop((prev) => [toAdd, ...prev.filter((x) => x !== toAdd)]);
      pickSingle(toAdd);
    } else {
      const s = new Set(selectedSet);
      s.add(toAdd);
      onChange?.(Array.from(s).join(","));
      if (!existed)
        setAddedTop((prev) => [toAdd, ...prev.filter((x) => x !== toAdd)]);
    }
    setQ("");
  };

  // label trigger
  const triggerLabel = useMemo(() => {
    if (isSingle) {
      const lbl = optionMap.get(selectedVal) || selectedVal;
      return lbl || placeholder;
    }
    const count = (selectedSet || new Set()).size;
    
    return count > 0 ? `${count} selected` : placeholder;
  }, [isSingle, selectedVal, optionMap, selectedSet, placeholder]);

  // đo width trigger để set width panel hợp lý
  useEffect(() => {
    const updatePanelW = () => {
      if (!rootRef.current) return;
      const w = rootRef.current.offsetWidth || panelMin;
      setPanelW(Math.max(panelMin, Math.min(panelMax, w)));
    };
    updatePanelW();
    window.addEventListener("resize", updatePanelW);
    return () => window.removeEventListener("resize", updatePanelW);
  }, [panelMin, panelMax, minWidth, maxWidth]);

  // ====== VỊ TRÍ PANEL (ABSOLUTE + PORTAL) — LOCK KHI MỞ ======
  const [panelPos, setPanelPos] = useState({
    left: 0,
    top: 0,
    maxH: 320,
    placeAbove: false,
  });

  const placeOnceAbsolute = useCallback(() => {
    const MARGIN = 6;
    const MIN_PANEL_H = 200;
    if (!rootRef.current || !panelRef.current) return;

    const rect = rootRef.current.getBoundingClientRect();
    const dw = panelW; // width dự kiến
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;

    // clamp theo viewport TẠI THỜI ĐIỂM MỞ
    let leftPx = Math.max(8, Math.min(rect.left, vw - dw - 8));
    let topPx = rect.bottom + MARGIN;

    // không gian trên/dưới của viewport tại thời điểm mở
    const spaceBelow = vh - rect.bottom - MARGIN;
    const spaceAbove = rect.top - MARGIN;

    let placeAbove = false;
    let maxH;
    if (spaceBelow >= MIN_PANEL_H) {
      placeAbove = false;
      maxH = Math.max(MIN_PANEL_H, Math.min(420, spaceBelow));
    } else if (spaceAbove >= MIN_PANEL_H) {
      placeAbove = true;
      maxH = Math.max(MIN_PANEL_H, Math.min(420, spaceAbove));
    } else {
      placeAbove = spaceAbove > spaceBelow;
      maxH = Math.max(160, Math.max(spaceAbove, spaceBelow));
    }

    // CHUYỂN sang hệ toạ độ document (để không đuổi theo khi scroll)
    leftPx = leftPx + window.scrollX;
    topPx = (placeAbove ? rect.top - MARGIN : rect.bottom + MARGIN) + window.scrollY;

    setPanelPos({ left: leftPx, top: topPx, maxH, placeAbove });
  }, [panelW]);

  // Khi mở: tính vị trí MỘT LẦN; không nghe scroll -> không đuổi theo
  useLayoutEffect(() => {
    if (!open) return;

    const rAF = requestAnimationFrame(() => placeOnceAbsolute());
    const onResize = () => placeOnceAbsolute();
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rAF);
      window.removeEventListener("resize", onResize);
    };
  }, [open, placeOnceAbsolute]);

  // views con
  const GroupHeader = ({ isOpen, toggle, title, count }) => (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={isOpen}
      className="tree-group-header"
    >
      <ToggleIcon open={isOpen} />
      <span className="tree-title">{title}</span>
      <span className="tree-count">({count})</span>
    </button>
  );

  const ItemRow = ({ val, label }) => {
    const selected = isSingle
      ? selectedVal === val
      : (selectedSet || new Set()).has(val);
    const handleClick = () => (isSingle ? pickSingle(val) : toggleMulti(val));
    return (
      <div
        className={`tree-item ${selected ? "tree-item--selected" : ""}`}
        onClick={handleClick}
        title={label}
      >
        <span className="tree-bullet" />
        <span className="truncate block flex-1">{label}</span>
      </div>
    );
  };

  // danh sách "value mới" gắn vào NHÓM ĐẦU
  const typedForTop = isSingle ? typedSelectedSingle : typedSelectedMulti;
  const firstGroupKey = viewGroups[0]?.key;

  // Panel dropdown (portal)
  const panelEl =
    open &&
    createPortal(
      <div
        ref={panelRef}
        role="listbox"
        className="bg-white border rounded-md shadow-lg p-2 overflow-auto"
        style={{
          position: "absolute",
          left: `${panelPos.left}px`,
          top: `${panelPos.top}px`,
          transform: panelPos.placeAbove ? "translateY(-100%)" : "none",
          width: `${panelW}px`,
          maxHeight: `${panelPos.maxH}px`,
          zIndex: dropdownZIndex,
          overscrollBehavior: "contain",
        }}
        onPointerDown={(e) => { e.stopPropagation(); }}
        onMouseDown={(e) => { e.stopPropagation(); }}
        onClick={(e) => { e.stopPropagation(); }}
        onWheel={(e) => {
          e.stopPropagation(); // ngăn cuộn nền khi lăn chuột trong panel
        }}
      >
        {/* Search + bulk */}
        {showSearch && (
          <div className="flex items-center gap-2 mb-2">
            <input
              className="flex-1 border rounded px-2 py-1 text-xs focus:outline-none focus:ring-0 focus:border-gray-300"
              placeholder="Search..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onPointerDown={(e) => { e.stopPropagation(); }}
              onMouseDown={(e) => { e.stopPropagation(); }}
              ref={searchInputRef}
            />
            {!isSingle && (
              <button
                type="button"
                className="text-xs text-blue-600"
                onClick={selectAll}
              >
                Select all
              </button>
            )}
            <button
              type="button"
              className="text-xs text-gray-600"
              onClick={clearAll}
            >
              Clear
            </button>
          </div>
        )}

        {/* Nhóm / Phẳng */}
        {viewGroups.map((g) => {
          const isOpen = !!openGroups[g.key];
          const toggle = () =>
            setOpenGroups((prev) => ({ ...prev, [g.key]: !prev[g.key] }));
          // inject typed items vào nhóm đầu tiên
          const items =
            g.key === firstGroupKey && typedForTop.length > 0
              ? [
                  ...typedForTop.map((v) => ({
                    value: String(v),
                    label: String(v),
                  })),
                  ...g.items,
                ]
              : g.items;

          return (
            <div className="tree-group" key={`grp-${g.key}`}>
              {grouping ? (
                <GroupHeader
                  isOpen={isOpen}
                  toggle={toggle}
                  title={g.title}
                  count={g.items.length}
                />
              ) : null}
              {(grouping ? isOpen : true) && (
                <div className="tree-items">
                  {items.length > 0 ? (
                    items.map((opt, idx) => (
                      <ItemRow
                        key={`${g.key}-${opt.value}-${idx}`}
                        val={String(opt.value)}
                        label={opt.label}
                      />
                    ))
                  ) : (
                    <div className="text-xs text-gray-400 py-1">No results</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>,
      document.body
    );

  return (
    <div
      ref={rootRef}
      className={`relative inline-block ${className}`}
      style={{
        width: "100%",
        minWidth: `${minWidth}px`,
        maxWidth: `${maxWidth}px`,
        boxSizing: "border-box",
      }}
    >
      <button
        type="button"
        className="w-full text-xs px-2 py-2 border rounded-md bg-white flex items-center justify-between"
        onClick={() => setOpen((o) => !o)}
        title={isSingle ? (optionMap.get(selectedVal) || selectedVal) : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span
          className={`truncate ${
            isSingle && !selectedVal ? "text-gray-500" : "text-gray-800"
          }`}
        >
          {triggerLabel}
        </span>
        <i className="pi pi-chevron-down text-gray-500 text-xs" />
      </button>

      {/* Dropdown panel qua portal */}
      {panelEl}
    </div>
  );
}

// ===== Exports
export function EventsCheckboxPicker(props) {
  const { valueCsv = "", onChange, ...rest } = props;
  return (
    <TreeEventPicker
      mode="multi"
      valueCsv={valueCsv}
      onChange={onChange}
      placeholder="Select events"
      {...rest}
    />
  );
}

export function SingleSelectPicker(props) {
  const { value = "", onChange, placeholder = "Select event", ...rest } = props;
  return (
    <TreeEventPicker
      mode="single"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      {...rest}
    />
  );
}

export default EventsCheckboxPicker;
