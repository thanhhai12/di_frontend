// SteppedEventParamSelector.jsx
import { InputText } from "primereact/inputtext";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";

// 🔽 sử dụng dropdown mới (thiết kế từ EventsCheckboxPicker/index.jsx)
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

export const conditionOptions = [
  { label: 'exactly matches', value: 'em' },
  { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' },
  { label: 'contains', value: 'c' },
  { label: 'does not exactly match', value: 'nem' },
  { label: 'does not begin with', value: 'nbw' },
  { label: 'does not end with', value: 'new' },
  { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<=', value: '<=' },
  { label: 'is one of', value: 'ioo' },
];

function makeUid() {
  try { return crypto.randomUUID(); } catch { return `uid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`; }
}
function withUid(step) {
  if (!step) return { uid: makeUid(), eventName: '', params: [] };
  return { uid: step.uid || makeUid(), ...step, params: Array.isArray(step.params) ? step.params : [] };
}
function reorder(list, from, to) {
  const next = list.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

const SteppedEventParamSelector = forwardRef(({ steps_: stepsProp, projectId, maxSteps = 10, onStepsChange }, ref) => {
  const filters = useSelector((state) => state.filter.filters) || {};
  const [steps, setSteps] = useState([]);
  const [epValues, setEpValues] = useState({});
  // highlight states kept but visually minimized
  const [dupGlow, setDupGlow] = useState({});
  const [dupEnter, setDupEnter] = useState({});

  // container ref to detect outside clicks
  const containerRef = useRef(null);

  // drag state
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);

  useImperativeHandle(ref, () => ({
    getSteps: () => steps.map(({ uid, ...rest }) => rest),
    reset: () => setSteps([]),
  }));

  // helper to update steps and notify parent in one place
  const emit = useCallback((next) => {
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  }, [onStepsChange]);

  // init/sync from steps_ but do NOT overwrite if there is any local pending step (newly added with no selections)
  useEffect(() => {
    const init = (Array.isArray(stepsProp) ? stepsProp : []).map(withUid);
    let shouldPrefetch = false;
    setSteps((current) => {
      const hasPendingLocal = current.some(
        (st) => !st.eventName && (!st.params || st.params.length === 0)
      );
      if (hasPendingLocal) {
        // Keep local draft so the panel doesn't disappear
        return current;
      }
      shouldPrefetch = true;
      return init;
    });

    if (shouldPrefetch) {
      // prefetch ep-values cho các param đang có
      const uniq = new Set();
      init.forEach((st) => (st.params || []).forEach((p) => p?.paramName && uniq.add(p.paramName)));
      uniq.forEach((k) => getEpValues(k));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepsProp]);

  const getEpValues = async (epKey) => {
    if (!epKey || Object.prototype.hasOwnProperty.call(epValues, epKey)) return;
    try {
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/filters/ep-values?project_id=${projectId}&ep_key=${encodeURIComponent(epKey)}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setEpValues(prev => ({ ...prev, [epKey]: data }));
    } catch (e) {
      console.error("Error fetching ep-values:", e);
    }
  };

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name, group: "Default Event" }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name, group: "Custom Event" }));
    return events.concat(custom_events);
  }, [filters]);

  const eventParamOptions = useCallback((eventId) => {
    return (filters.event_params || [])
      .filter(item => item.event_name == eventId)
      .map(item => ({ value: item.event_params_key, label: item.event_params_key }));
  }, [filters]);

  // Step handlers
  const addStep = () => {
    if (steps.length >= maxSteps) return;
    const next = [...steps, withUid({ eventName: '', params: [] })];
    // Keep this addition local until the user selects something to avoid parent clobbering
    setSteps(next);
  };
  const removeStep = (idx) => {
    const next = steps.filter((_, i) => i !== idx);
    emit(next);
  };
  const duplicateStep = (idx) => {
    const s = steps[idx];
    const clone = withUid({ ...s, uid: undefined }); // tạo uid mới
    const next = [...steps.slice(0, idx + 1), clone, ...steps.slice(idx + 1)];
    emit(next);
    // transient minimal state for the new clone (no heavy animations)
    const newUid = clone.uid;
    setDupGlow((prev) => ({ ...prev, [newUid]: true }));
    setDupEnter((prev) => ({ ...prev, [newUid]: true }));
    requestAnimationFrame(() => {
      setDupEnter((prev) => ({ ...prev, [newUid]: false }));
    });
    setTimeout(() => {
      setDupGlow((prev) => {
        const nx = { ...prev };
        delete nx[newUid];
        return nx;
      });
    }, 300);
  };
  const changeEvent = (idx, eventName) => {
    const next = steps.map((st, i) => i === idx ? { ...st, eventName } : st);
    emit(next);
  };

  // Param handlers
  const addParam = (stepIdx) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: [...(st.params || []), { paramName: '', condition: 'em', value: '' }] }
      : st
    );
    emit(next);
  };
  const removeParam = (stepIdx, paramIdx) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: (st.params || []).filter((_, j) => j !== paramIdx) }
      : st
    );
    emit(next);
  };
  const changeParam = (stepIdx, paramIdx, field, value) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: (st.params || []).map((p, j) => j === paramIdx ? { ...p, [field]: value } : p) }
      : st
    );
    emit(next);
  };

  // Drag & drop handlers
  const onDragStart = (idx, e) => {
    setDragIdx(idx);
    setOverIdx(idx);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx)); // để Firefox cho phép drop
  };
  const onDragOver = (idx, e) => {
    e.preventDefault();
    if (overIdx !== idx) setOverIdx(idx);
  };
  const onDrop = (idx, e) => {
    e.preventDefault();
    if (dragIdx == null) return;
    if (idx === dragIdx) return;
    const next = reorder(steps, dragIdx, idx);
    emit(next);
    setDragIdx(null);
    setOverIdx(null);
  };
  const onDragEnd = () => {
    setDragIdx(null);
    setOverIdx(null);
  };

  // Remove empty param rows when clicking outside the component
  const pruneEmptyParams = useCallback(() => {
    let changed = false;
    const next = steps.map((st) => {
      const oldParams = Array.isArray(st.params) ? st.params : [];
      const filtered = oldParams.filter((p) => {
        const hasName = !!(p?.paramName && String(p.paramName).trim());
        const hasValue = !!(p?.value && String(p.value).trim());
        return hasName || hasValue; // keep only if something entered
      });
      if (filtered.length !== oldParams.length) changed = true;
      return filtered.length !== oldParams.length ? { ...st, params: filtered } : st;
    });
    if (changed) emit(next);
  }, [steps, emit]);

  // Remove empty draft steps (no event selected and no params)
  const pruneEmptySteps = useCallback(() => {
    const filtered = steps.filter((st) => {
      const hasEvent = !!(st?.eventName && String(st.eventName).trim());
      const hasParams = Array.isArray(st?.params) && st.params.length > 0;
      return hasEvent || hasParams;
    });
    if (filtered.length !== steps.length) emit(filtered);
  }, [steps, emit]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!containerRef.current) return;
      const target = e.target;
      const inside = containerRef.current.contains(target);
      // Ignore clicks inside common popup/dropdown panels so inputs (search) can be focused
      const inDropdownPanel = !!(
        target.closest('.p-dropdown-panel') ||
        target.closest('.p-overlaypanel') ||
        target.closest('[role="listbox"]') ||
        target.closest('[role="dialog"]') ||
        target.closest('[data-floating-ui-portal]') ||
        target.closest('.select-panel') ||
        target.closest('.picker-panel') ||
        target.closest('[data-dropdown-panel]')
      );
      if (!inside && !inDropdownPanel) {
        // Defer slightly to not interfere with focus/selection
        window.requestAnimationFrame(() => {
          pruneEmptyParams();
          pruneEmptySteps();
        });
      }
    };
    document.addEventListener('click', onDocClick, true);
    return () => document.removeEventListener('click', onDocClick, true);
  }, [pruneEmptyParams, pruneEmptySteps]);

  return (
    <div className="w-full relative">
      {/* Left rail (xám, mảnh) */}
      <div className="hidden sm:block absolute left-0 top-1 bottom-0 w-6 sm:w-8">
        <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 border-l border-gray-300 border-dashed" />
      </div>

      <div className="ml-0 sm:ml-8 space-y-3 max-w-full lg:max-w-[760px] pr-2" ref={containerRef}>
        {steps.map((step, stepIndex) => {
          const paramCount = (step.params || []).length;
          const isDragging = dragIdx === stepIndex;
          const isOver = overIdx === stepIndex && dragIdx !== null && !isDragging;
          const glow = !!dupGlow[step.uid];
          const entering = !!dupEnter[step.uid];
          return (
              <div
              key={step.uid || stepIndex}
              className={`relative transition-all duration-150 ${isOver ? 'ring-1 ring-gray-300 rounded-xl' : ''} ${isDragging ? 'opacity-90' : ''} ${glow ? 'ring-1 ring-blue-300 rounded-xl' : ''} ${entering ? 'opacity-0 translate-y-0.5' : 'opacity-100 translate-y-0'}`}
              style={glow ? { willChange: 'transform' } : undefined}
              onDragOver={(e) => onDragOver(stepIndex, e)}
              onDrop={(e) => onDrop(stepIndex, e)}
            >
              {/* index bubble (drag handle visual) */}
              <div className="hidden sm:flex absolute left-[-24px] sm:left-[-28px] top-1 w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-white border border-gray-400 text-gray-800 items-center justify-center text-[10px] sm:text-[11px] font-semibold cursor-grab active:cursor-grabbing select-none" draggable onDragStart={(e) => onDragStart(stepIndex, e)} onDragEnd={onDragEnd}>
                {stepIndex + 1}
              </div>

              <div className="rounded-xl border border-gray-200 shadow-sm bg-white">
                {/* Header: 3 nút dựng dọc bên phải */}
                  <div className="absolute top-2 right-2 flex flex-col items-center gap-1 sm:gap-2">
                    {/* drag handle icon */}
                    <span
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border border-gray-300 flex items-center justify-center cursor-grab select-none"
                      title="Drag to reorder"
                      draggable
                      onDragStart={(e) => onDragStart(stepIndex, e)}
                      onDragEnd={onDragEnd}
                    >
                      <i className="pi pi-bars" />
                    </span>

                    <button
                      type="button"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                      title="Duplicate"
                      onClick={() => duplicateStep(stepIndex)}
                    >
                      <i className="pi pi-clone" />
                    </button>

                    <button
                      type="button"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border border-gray-300 flex items-center justify-center hover:bg-red-50 text-red-600"
                      title="Remove step"
                      onClick={() => removeStep(stepIndex)}
                    >
                      <i className="pi pi-trash" />
                    </button>
                  </div>


                {/* Body */}
                <div className="px-2 sm:px-3 pt-3 pb-3">
                  {/* Event select (SingleSelectPicker) */}
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Event</label>
                    <SingleSelectPicker
                      options={eventOptions}
                      value={step.eventName || ""}
                      onChange={(v) => changeEvent(stepIndex, v)}
                      placeholder="Select an Event"
                      // cấu hình riêng cho sidebar popup
                      minWidth={150}
                      maxWidth={200}
                      panelMin={260}
                      panelMax={360}
                      dropdownZIndex={11000}
                      useFixed={true}
                    />
                  </div>

                  {/* Param list */}
                  {paramCount > 0 && (
                    <div className="space-y-2">
                      {step.params.map((p, pIdx) => {
                        const values = epValues[p.paramName] || [];
                        const hasSuggest = values.length > 0 && p.condition !== "ioo";
                        return (
                          <div key={pIdx} className="relative rounded-lg border border-gray-200 bg-white px-2 sm:px-2.5 py-2 max-w-140">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-2.5 items-center">
                              {/* Param name */}
                              <SingleSelectPicker
                                options={eventParamOptions(step.eventName)}
                                value={p.paramName || ""}
                                onChange={(v) => {
                                  changeParam(stepIndex, pIdx, 'paramName', v);
                                  if (v) getEpValues(v);
                                }}
                                placeholder="Select parameter"
                                minWidth={150}
                                maxWidth={360}
                                panelMin={260}
                                panelMax={300}
                                dropdownZIndex={11000}
                                useFixed={true}
                                grouping={false}
                              />

                              {/* Condition */}
                              <SingleSelectPicker
                                options={conditionOptions}
                                value={p.condition || ""}
                                onChange={(v) => changeParam(stepIndex, pIdx, 'condition', v)}
                                placeholder="Condition"
                                minWidth={150}
                                maxWidth={360}
                                panelMin={260}
                                panelMax={360}
                                dropdownZIndex={11000}
                                useFixed={true}
                                grouping={false}
                              />

                              {/* Value: gợi ý => dropdown, không thì InputText */}
                              {hasSuggest ? (
                                <SingleSelectPicker
                                  options={values.map(v => ({ value: String(v), label: String(v) }))}
                                  value={p.value || ""}
                                  onChange={(v) => changeParam(stepIndex, pIdx, 'value', v)}
                                  placeholder="Select value"
                                  minWidth={150}
                                  maxWidth={360}
                                  panelMin={260}
                                  panelMax={360}
                                  dropdownZIndex={11000}
                                  useFixed={true}
                                  grouping={false}
                                />
                              ) : (
                                <InputText
                                  value={p.value || ""}
                                  onChange={(e) => changeParam(stepIndex, pIdx, 'value', e.target.value)}
                                  placeholder="Value"
                                  className="h-full w-full"
                                />
                              )}
                            </div>

                            {/* remove param */}
                            <button
                              type="button"
                              title="Remove parameter"
                              className="absolute -right-3 -top-3 inline-flex items-center justify-center w-6 h-6 rounded-full border border-gray-300 text-gray-600 bg-white hover:border-red-500 hover:text-red-600"
                              onClick={() => removeParam(stepIndex, pIdx)}
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add parameter */}
                  <div className="mt-2">
                    <button
                      type="button"
                      className="text-xs inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-50"
                      onClick={() => addParam(stepIndex)}
                    >
                      <i className="pi pi-plus" />
                      Add parameter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add new step */}
        {steps.length < maxSteps && (
          <div>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 text-gray-900 hover:bg-gray-50"
              onClick={addStep}
            >
              <i className="pi pi-plus" />
              <span className="text-sm font-medium">Add new step</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export default SteppedEventParamSelector;
