import { useEffect, useMemo, useRef, useState, useCallback } from "react";

function TreeEventPicker({
  mode = "multi",
  options = [],
  value = "",      // single
  valueCsv = "",   // multi
  onChange,
  placeholder = "Select events",
  className = "",
  /** NEW: tùy chọn bề ngang trigger */
  minWidth = 220,
  maxWidth = 300,
  /** NEW: khống chế bề ngang panel dropdown */
  panelMin = 300,
  panelMax = 420,
}) {
  const isSingle = mode === "single";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [openDefault, setOpenDefault] = useState(true);
  const [openCustom, setOpenCustom] = useState(true);
  const rootRef = useRef(null);
  const [panelW, setPanelW] = useState(panelMin);

  // NEW: các event người dùng tự thêm (không có trong options), newest first
  const [addedTop, setAddedTop] = useState([]);

  const ToggleIcon = ({ open }) => (
    <span className="tree-toggle" aria-hidden="true">
      <svg viewBox="0 0 12 12" width="12" height="12">
        {/* thanh ngang (dấu trừ) */}
        <rect x="1" y="5" width="10" height="2" rx="1" fill="#6B7280" />
        {/* thanh dọc chỉ hiện khi đang đóng -> dấu + */}
        {!open && <rect x="5" y="1" width="2" height="10" rx="1" fill="#6B7280" />}
      </svg>
    </span>
  );

  // ==== map và tập value có trong options
  const optionMap = useMemo(() => {
    const m = new Map();
    (options || []).forEach(o => m.set(String(o.value), o.label));
    return m;
  }, [options]);
  const optionVals = useMemo(
    () => new Set((options || []).map(o => String(o.value))),
    [options]
  );

  // ==== nhóm Default / Custom
  const [defaultOpts, customOpts] = useMemo(() => {
    const def = [], cus = [];
    (options || []).forEach(o => {
      const g = (o.group || "").toLowerCase();
      if (g.includes("default")) def.push(o);
      else cus.push(o);
    });
    return [def, cus];
  }, [options]);

  // ==== lọc theo search
  const matches = useCallback(
    (label) => String(label || "").toLowerCase().includes(q.trim().toLowerCase()),
    [q]
  );
  const filteredDefault = useMemo(
    () => defaultOpts.filter(o => matches(o.label)),
    [defaultOpts, matches]
  );
  const filteredCustomFromOptions = useMemo(
    () => customOpts.filter(o => matches(o.label)),
    [customOpts, matches]
  );

  // ==== selections hiện tại
  const selectedVal = isSingle ? String(value || "") : null;
  const selectedSet = useMemo(
    () => (isSingle ? null : new Set((valueCsv || "").split(",").filter(Boolean).map(String))),
    [isSingle, valueCsv]
  );

  // ==== snapshot selections dùng để sort "sau khi mở lại"
  const [snapshotSingle, setSnapshotSingle] = useState("");
  const [snapshotMulti, setSnapshotMulti] = useState(new Set());

  // Khi dropdown mở, chụp snapshot của selections hiện tại
  useEffect(() => {
    if (open) {
      if (isSingle) setSnapshotSingle(selectedVal || "");
      else setSnapshotMulti(new Set(selectedSet || []));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ==== các value đã chọn nhưng không nằm trong options (user gõ thêm)
  const typedSelectedSingle = useMemo(() => {
    if (!isSingle) return [];
    return selectedVal && !optionVals.has(selectedVal) && matches(selectedVal) ? [selectedVal] : [];
  }, [isSingle, selectedVal, optionVals, matches]);

  // multi: raw -> sort theo addedTop (mới nhất lên đầu)
  const typedSelectedMultiRaw = useMemo(() => {
    if (isSingle) return [];
    return [...(selectedSet || new Set())].filter(v => !optionVals.has(v) && matches(v));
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

  // ==== sắp xếp: đẩy mục đã-chọn-lúc-mở lên đầu (dựa trên snapshot)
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

  const listDefault = useMemo(
    () => sortSelectedFirst(filteredDefault),
    [filteredDefault, sortSelectedFirst]
  );
  const listCustomFromOptions = useMemo(
    () => sortSelectedFirst(filteredCustomFromOptions),
    [filteredCustomFromOptions, sortSelectedFirst]
  );

  // ==== chọn
  const pickSingle = (val) => { onChange?.(String(val || "")); setOpen(false); };
  const toggleMulti = (val) => {
    const s = new Set(selectedSet);
    if (s.has(val)) s.delete(val); else s.add(val);
    onChange?.(Array.from(s).join(","));
  };

  // ==== bulk
  const selectAll = () => {
    if (isSingle) return;
    const query = q.trim();
    const baseList = query ? [...listDefault, ...listCustomFromOptions] : (options || []);
    onChange?.(baseList.map(o => String(o.value)).join(","));
  };
  const clearAll = () => onChange?.("");

  // ==== click outside => close
  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [open]);

  // ==== đang search thì auto expand
  useEffect(() => {
    if (q.trim()) { setOpenDefault(true); setOpenCustom(true); }
  }, [q]);

  // ==== Enter để thêm event mới nếu chưa có
  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return;
    const v = q.trim();
    if (!v) return;

    const existed = (options || []).find(o => String(o.label) === v) ||
                    (options || []).find(o => String(o.value) === v);
    const toAdd = existed ? String(existed.value) : v;

    if (isSingle) {
      // single: vẫn ghi nhận addedTop để lần mở lại hiển thị đúng
      if (!existed) {
        setAddedTop(prev => [toAdd, ...prev.filter(x => x !== toAdd)]);
        setOpenDefault(true);
      }
      pickSingle(toAdd);
    } else {
      const s = new Set(selectedSet);
      s.add(toAdd);
      onChange?.(Array.from(s).join(","));
      if (!existed) {
        setAddedTop(prev => [toAdd, ...prev.filter(x => x !== toAdd)]);
        setOpenDefault(true); // mở Default để thấy ngay
      }
    }
    setQ("");
  };

  // ==== label trigger
  const triggerLabel = useMemo(() => {
    if (isSingle) {
      const lbl = optionMap.get(selectedVal) || selectedVal;
      return lbl || placeholder;
    }
    const count = (selectedSet || new Set()).size;
    return count > 0 ? `${count} selected` : placeholder;
  }, [isSingle, selectedVal, optionMap, selectedSet, placeholder]);

  // ==== đo width trigger để set width panel hợp lý
  useEffect(() => {
    const updatePanelW = () => {
      if (!rootRef.current) return;
      const w = rootRef.current.offsetWidth || panelMin;
      setPanelW(Math.max(panelMin, Math.min(panelMax, w))); // panel không nở quá lớn
    };
    updatePanelW();
    window.addEventListener("resize", updatePanelW);
    return () => window.removeEventListener("resize", updatePanelW);
  }, [panelMin, panelMax, minWidth, maxWidth]);

  // ==== views
  const GroupHeader = ({ open, setOpen, title, count }) => (
    <button
      type="button"
      onClick={() => setOpen(o => !o)}
      aria-expanded={open}
      className="tree-group-header"
    >
      <ToggleIcon open={open} />
      <span className="tree-title">{title}</span>
      <span className="tree-count">({count})</span>
    </button>
  );

  const ItemRow = ({ val, label }) => {
    const selected = isSingle ? selectedVal === val : (selectedSet || new Set()).has(val);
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

  // NEW: danh sách "event mới" để hiển thị TRÊN CÙNG của Default
  const typedForDefault = isSingle ? typedSelectedSingle : typedSelectedMulti;

  return (
    <div
      ref={rootRef}
      className={`relative inline-block ${className}`}
      style={{ width: `clamp(${minWidth}px, 28vw, ${maxWidth}px)` }}  // <-- thu ngắn trigger
    >
      <button
        type="button"
        className="w-full h-7 text-xs px-2 border rounded-md bg-white flex items-center justify-between"
        onClick={() => setOpen(o => !o)}
        title={isSingle ? (optionMap.get(selectedVal) || selectedVal) : undefined}
      >
        <span className={`truncate ${isSingle && !selectedVal ? "text-gray-500" : "text-gray-800"}`}>
          {triggerLabel}
        </span>
        <i className="pi pi-chevron-down text-gray-500 text-xs" />
      </button>

      {open && (
        <div
          className="absolute z-30 mt-1 max-h-80 overflow-auto bg-white border rounded-md shadow-lg p-2"
          style={{ width: `${panelW}px` }}   // <-- panel bám theo độ rộng trigger (giới hạn bởi panelMin/Max)
        >
          {/* Search + bulk */}
          <div className="flex items-center gap-2 mb-2">
            <input
              className="flex-1 border rounded px-2 py-1 text-xs"
              placeholder={isSingle ? "Search event..." : "Search events..."}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            {!isSingle && (
              <button type="button" className="text-xs text-blue-600" onClick={selectAll}>
                Select all
              </button>
            )}
            <button type="button" className="text-xs text-gray-600" onClick={clearAll}>
              Clear
            </button>
          </div>

          {/* Default Events */}
          <div className="tree-group">
            <GroupHeader open={openDefault} setOpen={setOpenDefault} title="Default Events" count={defaultOpts.length} />
            {openDefault && (
              <div className="tree-items">
                {/* NEW: event mới (typed) nằm TRÊN CÙNG của Default */}
                {typedForDefault.map(v => (
                  <ItemRow key={`typed-${v}`} val={String(v)} label={v} />
                ))}

                {listDefault.map(opt => (
                  <ItemRow key={`def-${opt.value}`} val={String(opt.value)} label={opt.label} />
                ))}
                {typedForDefault.length === 0 && listDefault.length === 0 && (
                  <div className="text-xs text-gray-400 py-1">No results</div>
                )}
              </div>
            )}
          </div>

          {/* Custom Events (KHÔNG hiển thị event mới) */}
          <div className="tree-group mt-2">
            <GroupHeader
              open={openCustom}
              setOpen={setOpenCustom}
              title="Custom Events"
              count={customOpts.length}
            />
            {openCustom && (
              <div className="tree-items">
                {listCustomFromOptions.map(opt => (
                  <ItemRow key={`cus-${opt.value}`} val={String(opt.value)} label={opt.label} />
                ))}
                {listCustomFromOptions.length === 0 && (
                  <div className="text-xs text-gray-400 py-1">No results</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ===== Exports
export function EventsCheckboxPicker(props) {
  const { valueCsv = "", onChange, ...rest } = props;
  return <TreeEventPicker mode="multi" valueCsv={valueCsv} onChange={onChange} placeholder="Select events" {...rest} />;
}
export function SingleSelectPicker(props) {
  const { value = "", onChange, placeholder = "Select event", ...rest } = props;
  return <TreeEventPicker mode="single" value={value} onChange={onChange} placeholder={placeholder} {...rest} />;
}
export default EventsCheckboxPicker;
