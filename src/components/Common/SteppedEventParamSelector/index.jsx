import MyMultipleSelector from "../MyMultipleSelector";
import { InputText } from "primereact/inputtext";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { useSelector } from "react-redux";

export const conditionOptions = [
  { label: 'exacly matches', value: 'em' },
  { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' },
  { label: 'contains', value: 'c' },
  { label: 'does not exacly match', value: 'nem' },
  { label: 'does not begin with', value: 'nbw' },
  { label: 'does not ends with', value: 'new' },
  { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<=', value: '<=' },
  { label: 'is one of', value: 'ioo' },
];

const SteppedEventParamSelector = forwardRef(({ steps_, projectId, maxSteps = 10, onStepsChange }, ref) => {
  const filters = useSelector((state) => state.filter.filters) || {};
  const [steps, setSteps] = useState([]);
  const [epValues, setEpValues] = useState({});

  useImperativeHandle(ref, () => ({
    getSteps: () => steps,
    reset: () => setSteps([]),
  }));

  useEffect(() => {
    const init = Array.isArray(steps_) ? steps_ : [];
    setSteps(init);

    const uniq = new Set();
    init.forEach(st => (st.params || []).forEach(p => p?.paramName && uniq.add(p.paramName)));
    uniq.forEach(k => getEpValues(k));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps_]);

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
    const next = [...steps, { eventName: '', params: [] }];
    setSteps(next); onStepsChange?.(next);
  };
  const removeStep = (idx) => {
    const next = steps.filter((_, i) => i !== idx);
    setSteps(next); onStepsChange?.(next);
  };
  const duplicateStep = (idx) => {
    const s = steps[idx];
    const next = [...steps.slice(0, idx), s, s, ...steps.slice(idx + 1)];
    setSteps(next); onStepsChange?.(next);
  };
  const changeEvent = (idx, eventName) => {
    const next = steps.map((st, i) => i === idx ? { ...st, eventName } : st);
    setSteps(next); onStepsChange?.(next);
  };

  // Param handlers
  const addParam = (stepIdx) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: [...(st.params || []), { paramName: '', condition: 'em', value: '' }] }
      : st
    );
    setSteps(next); onStepsChange?.(next);
  };
  const removeParam = (stepIdx, paramIdx) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: (st.params || []).filter((_, j) => j !== paramIdx) }
      : st
    );
    setSteps(next); onStepsChange?.(next);
  };
  const changeParam = (stepIdx, paramIdx, field, value) => {
    const next = steps.map((st, i) => i === stepIdx
      ? { ...st, params: (st.params || []).map((p, j) => j === paramIdx ? { ...p, [field]: value } : p) }
      : st
    );
    setSteps(next); onStepsChange?.(next);
  };

  return (
    <div className="w-full relative">
      {/* Left rail */}
      <div className="absolute left-0 top-1 bottom-0 w-8">
        <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 border-l-2 border-blue-300/70 border-dashed" />
      </div>

      <div className="ml-8 space-y-4">
        {steps.map((step, stepIndex) => {
          const paramCount = (step.params || []).length;
          return (
            <div key={stepIndex} className="relative">
              {/* index bubble */}
              <div className="absolute -left-8 top-2 w-6 h-6 rounded-full bg-white border-2 border-blue-500 text-blue-700 flex items-center justify-center text-xs font-bold">
                {stepIndex + 1}
              </div>

              {/* Step card */}
              <div className="rounded-2xl border-2 border-[#2573ff]/70 bg-white">
                {/* Header */}
                <div className="px-4 py-2 border-b border-[#2573ff]/40 flex items-center justify-between">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-xs sm:text-sm">
                      <span className="font-medium">Choose an event:</span>{' '}
                      <span className="inline-block px-2 py-0.5 rounded-md border border-gray-300 bg-white">
                        {eventOptions.find(e => e.value === step.eventName)?.label || 'Select event...'}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm">
                      <span className="font-medium">Event parameters:</span>{' '}
                      {paramCount ? (
                        <span className="inline-block px-2 py-0.5 rounded-md border border-gray-300 bg-white">
                          {paramCount} condition(s)
                        </span>
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <i className="pi pi-bars" title="Drag" />
                    <i className="pi pi-clone" title="Duplicate" onClick={() => duplicateStep(stepIndex)} />
                    <i className="pi pi-times text-red-500" title="Remove step" onClick={() => removeStep(stepIndex)} />
                  </div>
                </div>

                {/* Body */}
                <div className="px-4 pt-3 pb-4">
                  {/* Event select */}
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Event</label>
                    <MyMultipleSelector
                      options={eventOptions}
                      value={step.eventName}
                      onChange={(e) => changeEvent(stepIndex, e)}
                      placeholder="Select an Event"
                      groupBy="group"
                    />
                  </div>

                  {/* Param list */}
                  {paramCount > 0 && (
                    <div className="space-y-2">
                      {step.params.map((p, pIdx) => {
                        const values = epValues[p.paramName] || [];
                        const hasSuggest = values.length > 0 && p.condition !== "ioo";
                        return (
                          <div key={pIdx} className="relative rounded-lg border border-[#2573ff]/40 bg-[#eef5ff] px-3 py-2">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                              <MyMultipleSelector
                                options={eventParamOptions(step.eventName)}
                                value={p.paramName}
                                onChange={(e) => { changeParam(stepIndex, pIdx, 'paramName', e); if (e) { /* prefetch */ } }}
                                placeholder="Select parameter"
                              />
                              <MyMultipleSelector
                                value={p.condition}
                                options={conditionOptions}
                                onChange={(e) => changeParam(stepIndex, pIdx, 'condition', e)}
                                placeholder="Condition"
                              />
                              {hasSuggest ? (
                                <MyMultipleSelector
                                  value={p.value}
                                  options={values.map(v => ({ value: v, label: v }))}
                                  onChange={(e) => changeParam(stepIndex, pIdx, 'value', e)}
                                  placeholder="Select value"
                                />
                              ) : (
                                <InputText
                                  value={p.value}
                                  onChange={(e) => changeParam(stepIndex, pIdx, 'value', e.target.value)}
                                  placeholder="Value"
                                  className="h-[41px]"
                                />
                              )}
                            </div>

                            {/* X đỏ xoá parameter */}
                            <button
                              type="button"
                              title="Remove parameter"
                              className="absolute -right-3 -top-3 inline-flex items-center justify-center w-6 h-6 rounded-full border border-red-500 text-red-600 bg-white hover:bg-red-50"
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
                      className="text-sm text-[#2573ff] hover:underline inline-flex items-center gap-2"
                      onClick={() => addParam(stepIndex)}
                    >
                      <i className="pi pi-plus" />
                      Add event parameter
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
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2573ff] text-[#2573ff] hover:bg-[#eef5ff]"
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
