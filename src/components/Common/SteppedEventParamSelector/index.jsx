// SteppedEventParamSelector.jsx
import { InputText } from "primereact/inputtext";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { useSelector } from "react-redux";

// 🔽 sử dụng dropdown mới (đã portal lên fixed-layer & khóa vị trí khi mở)
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

export const conditionOptions = [
  { label: "exacly matches", value: "em" },
  { label: "begins with", value: "bw" },
  { label: "ends with", value: "ew" },
  { label: "contains", value: "c" },
  { label: "does not exacly match", value: "nem" },
  { label: "does not begin with", value: "nbw" },
  { label: "does not ends with", value: "new" },
  { label: "does not contain", value: "nc" },
  { label: "=", value: "=" },
  { label: "<", value: "<" },
  { label: ">", value: ">" },
  { label: ">=", value: ">=" },
  { label: "<=", value: "<=" },
  { label: "is one of", value: "ioo" },
];

function makeUid() {
  try { return crypto.randomUUID(); } catch { return `uid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`; }
}
function withUid(step) {
  if (!step) return { uid: makeUid(), eventName: "", params: [] };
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

  // drag state
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);

  useImperativeHandle(ref, () => ({
    getSteps: () => steps.map(({ uid, ...rest }) => rest),
    reset: () => setSteps([]),
  }));

  // init from steps_
  useEffect(() => {
    const init = (Array.isArray(stepsProp) ? stepsProp : []).map(withUid);
    setSteps(init);

    // prefetch ep-values cho các param đang có
    const uniq = new Set();
    init.forEach((st) => (st.params || []).forEach((p) => p?.paramName && uniq.add(p.paramName)));
    uniq.forEach((k) => getEpValues(k));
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
      if (response.ok) setEpValues((prev) => ({ ...prev, [epKey]: data }));
    } catch (e) {
      console.error("Error fetching ep-values:", e);
    }
  };

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || []).map((item) => ({
      value: item.event_id,
      label: item.event_name,
      group: "Default Event",
    }));
    const custom_events = (filters.custom_metric || []).map((item) => ({
      value: item.metric_id,
      label: item.metric_name,
      group: "Custom Event",
    }));
    return events.concat(custom_events);
  }, [filters]);

  const eventParamOptions = useCallback(
    (eventId) =>
      (filters.event_params || [])
        .filter((item) => item.event_name == eventId)
        .map((item) => ({ value: item.event_params_key, label: item.event_params_key })),
    [filters]
  );

  // Step handlers
  const addStep = () => {
    if (steps.length >= maxSteps) return;
    const next = [...steps, withUid({ eventName: "", params: [] })];
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };
  const removeStep = (idx) => {
    const next = steps.filter((_, i) => i !== idx);
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };
  const duplicateStep = (idx) => {
    const s = steps[idx];
    const clone = withUid({ ...s, uid: undefined });
    const next = [...steps.slice(0, idx + 1), clone, ...steps.slice(idx + 1)];
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };
  const changeEvent = (idx, eventName) => {
    const next = steps.map((st, i) => (i === idx ? { ...st, eventName } : st));
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };

  // Param handlers
  const addParam = (stepIdx) => {
    const next = steps.map((st, i) =>
      i === stepIdx ? { ...st, params: [...(st.params || []), { paramName: "", condition: "em", value: "" }] } : st
    );
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };
  const removeParam = (stepIdx, paramIdx) => {
    const next = steps.map((st, i) =>
      i === stepIdx ? { ...st, params: (st.params || []).filter((_, j) => j !== paramIdx) } : st
    );
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };
  const changeParam = (stepIdx, paramIdx, field, value) => {
    const next = steps.map((st, i) =>
      i === stepIdx
        ? { ...st, params: (st.params || []).map((p, j) => (j === paramIdx ? { ...p, [field]: value } : p)) }
        : st
    );
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
  };

  // Drag & drop handlers
  const onDragStart = (idx, e) => {
    setDragIdx(idx);
    setOverIdx(idx);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx));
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
    setSteps(next);
    onStepsChange?.(next.map(({ uid, ...rest }) => rest));
    setDragIdx(null);
    setOverIdx(null);
  };
  const onDragEnd = () => {
    setDragIdx(null);
    setOverIdx(null);
  };

  return (
    <div className="w-full relative">
      {/* Left rail (xám, mảnh) */}
      <div className="absolute left-0 top-1 bottom-0 w-8">
        <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 border-l border-gray-300 border-dashed" />
      </div>

      <div className="ml-8 space-y-3 max-w-[760px]">
        {steps.map((step, stepIndex) => {
          const paramCount = (step.params || []).length;
          const isDragging = dragIdx === stepIndex;
          const isOver = overIdx === stepIndex && dragIdx !== null && !isDragging;
          return (
            <div
              key={step.uid || stepIndex}
              className={`relative transition-all ${isOver ? "ring-2 ring-gray-300 rounded-xl" : ""} ${isDragging ? "opacity-80" : ""}`}
              draggable
              onDragStart={(e) => onDragStart(stepIndex, e)}
              onDragOver={(e) => onDragOver(stepIndex, e)}
              onDrop={(e) => onDrop(stepIndex, e)}
              onDragEnd={onDragEnd}
            >
              {/* index bubble */}
              <div className="absolute -left-8 top-2 w-6 h-6 rounded-md bg-white border border-gray-400 text-gray-800 flex items-center justify-center text-[11px] font-semibold cursor-grab active:cursor-grabbing select-none">
                {stepIndex + 1}
              </div>

              {/* Step card */}
              <div className="rounded-xl border border-gray-200 bg-white relative">
                {/* Header buttons (thu nhỏ) */}
                <div className="absolute top-2 right-2 flex flex-col items-center gap-1.5">
                  <span className="w-7 h-7 rounded-md border border-gray-300 flex items-center justify-center cursor-grab select-none" title="Drag to reorder">
                    <i className="pi pi-bars text-xs" />
                  </span>
                  <button type="button" className="w-7 h-7 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50" title="Duplicate" onClick={() => duplicateStep(stepIndex)}>
                    <i className="pi pi-clone text-xs" />
                  </button>
                  <button type="button" className="w-7 h-7 rounded-md border border-gray-300 flex items-center justify-center hover:bg-red-50 text-red-600" title="Remove step" onClick={() => removeStep(stepIndex)}>
                    <i className="pi pi-trash text-xs" />
                  </button>
                </div>

                {/* Body: chừa làn phải cho icon bằng pr-14 */}
                <div className="px-3 pt-3 pb-3 pr-14">
                  {/* Event select (compact, dropdown đã fixed khi mở) */}
                  <div className="mb-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Event</label>
                    <div className="w-[180px]">
                      <SingleSelectPicker
                        options={eventOptions}
                        value={step.eventName || ""}
                        onChange={(v) => changeEvent(stepIndex, v)}
                        placeholder="Event"
                        minWidth={140}
                        maxWidth={180}
                        panelMin={220}
                        panelMax={300}
                        dropdownZIndex={11000}
                        className="text-sm truncate"
                      />
                    </div>
                  </div>

                  {/* Param list */}
                  {paramCount > 0 && (
                    <div className="space-y-2">
                      {step.params.map((p, pIdx) => {
                        const values = epValues[p.paramName] || [];
                        const hasSuggest = values.length > 0 && p.condition !== "ioo";
                        return (
                          <div key={pIdx} className="relative rounded-lg border border-gray-200 bg-white px-2.5 py-2">
                            {/* Lưới compact: 160px / 130px / auto */}
                            <div className="grid grid-cols-[160px_130px_minmax(120px,1fr)] gap-2 items-center">
                              {/* Param name */}
                              <div className="w-[160px]">
                                <SingleSelectPicker
                                  options={eventParamOptions(step.eventName)}
                                  value={p.paramName || ""}
                                  onChange={(v) => {
                                    changeParam(stepIndex, pIdx, "paramName", v);
                                    if (v) getEpValues(v);
                                  }}
                                  placeholder="Param"
                                  minWidth={130}
                                  maxWidth={160}
                                  panelMin={220}
                                  panelMax={300}
                                  dropdownZIndex={11000}
                                  className="text-sm truncate"
                                />
                              </div>

                              {/* Condition */}
                              <div className="w-[130px]">
                                <SingleSelectPicker
                                  options={conditionOptions}
                                  value={p.condition || ""}
                                  onChange={(v) => changeParam(stepIndex, pIdx, "condition", v)}
                                  placeholder="Cond."
                                  minWidth={110}
                                  maxWidth={130}
                                  panelMin={200}
                                  panelMax={260}
                                  dropdownZIndex={11000}
                                  className="text-sm truncate"
                                />
                              </div>

                              {/* Value */}
                              <div className="min-w-[120px]">
                                {hasSuggest ? (
                                  <SingleSelectPicker
                                    options={values.map((v) => ({ value: String(v), label: String(v) }))}
                                    value={p.value || ""}
                                    onChange={(v) => changeParam(stepIndex, pIdx, "value", v)}
                                    placeholder="Value"
                                    minWidth={140}
                                    maxWidth={220}
                                    panelMin={220}
                                    panelMax={300}
                                    dropdownZIndex={11000}
                                    className="text-sm truncate"
                                  />
                                ) : (
                                  <InputText
                                    value={p.value || ""}
                                    onChange={(e) => changeParam(stepIndex, pIdx, "value", e.target.value)}
                                    placeholder="Value"
                                    className="h-[28px] w-full text-sm"
                                  />
                                )}
                              </div>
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

                  {/* Add parameter (compact) */}
                  <div className="mt-2">
                    <button
                      type="button"
                      className="text-xs inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-50"
                      onClick={() => addParam(stepIndex)}
                    >
                      <i className="pi pi-plus text-xs" />
                      Add param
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
              <span className="text-base leading-none">+</span>
              <span className="text-sm font-medium">Add new step</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export default SteppedEventParamSelector;
