import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { conditionOptions } from "../../../constants/experimentConfigConstants";
import { platformApi } from "../../../../ProjectManagement/api/platformApi";
import { sortEventParamValues } from "../../../../../utils/eventParams/sortEventParamValues";
import PropTypes from "prop-types";

const defaultStep = () => ({
  event: "",
  params: [], // Optional parameters
});

const defaultFunnel = (idx = 0) => ({
  name: `Funnel ${idx + 1}`,
  steps: [defaultStep()],
});

// Helper to ensure operator options are always {label, value}
const getOperatorOptions = () => {
  if (Array.isArray(conditionOptions) && conditionOptions.length > 0 && typeof conditionOptions[0] === "object") {
    return conditionOptions;
  }
  return Array.isArray(conditionOptions)
    ? conditionOptions.map((opt) => ({ label: String(opt), value: String(opt) }))
    : [];
};

const FunnelStep = ({ formData, errors, onInputChange, loading, funnels, setFunnels }) => {
  // Multiple funnels (tabs)
  const [activeFunnel, setActiveFunnel] = useState(0);
  const [editingTab, setEditingTab] = useState(null);
  const [eventParamOptions, setEventParamOptions] = useState({});
  const [eventValueOptions, setEventValueOptions] = useState({});
  const [valueLoading, setValueLoading] = useState({});
  const [eventParamLoading, setEventParamLoading] = useState({});
  const [eventOptions, setEventOptions] = useState([]);
  const [eventLoading, setEventLoading] = useState(false);

  // Add a new funnel (tab) with incremented index
  const addFunnel = () => {
    setFunnels([...safeFunnels, defaultFunnel(safeFunnels.length)]);
    setActiveFunnel(safeFunnels.length);
  };

  // Remove a funnel (tab)
  const removeFunnel = (idx) => {
    if (safeFunnels.length === 1) return;
    const updated = safeFunnels.filter((_, i) => i !== idx).map((f) => ({ ...f }));
    // Clamp activeFunnel to a valid index after removal
    let newActive = activeFunnel;
    if (idx === activeFunnel) {
      newActive = Math.max(0, activeFunnel - 1);
    } else if (idx < activeFunnel) {
      newActive = activeFunnel - 1;
    }
    setFunnels(updated);
    setActiveFunnel(newActive);
  };

  // Update a funnel name
  const updateFunnelName = (idx, name) => {
    setFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, name } : { ...f })));
  };

  // Add a step to the current funnel
  const addStep = () => {
    const newStepIdx = safeFunnels[activeFunnel].steps.length;
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel ? { ...f, steps: [...(f.steps || []), defaultStep()] } : { ...f }
    );
    setFunnels(updated);
    
    // Initialize loading states for the new step
    setEventParamLoading((prev) => ({ ...prev, [newStepIdx]: false }));
    setEventParamOptions((prev) => ({ ...prev, [newStepIdx]: [] }));
  };

  // Add a parameter row to a step
  const addParam = (stepIdx) => {
    const newParamIdx = safeFunnels[activeFunnel].steps[stepIdx].params.length;
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? {
            ...f,
            steps: (f.steps || []).map((step, j) =>
              j === stepIdx
                ? { ...step, params: [...(step.params || []), { param: "", operator: "", value: [] }] }
                : step
            ),
          }
        : { ...f }
    );
    setFunnels(updated);
    
    // Initialize loading states for the new parameter
    setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${newParamIdx}`]: false }));
    setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${newParamIdx}`]: [] }));
  };

  // Remove a parameter row from a step
  const removeParam = (stepIdx, paramIdx) => {
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? {
            ...f,
            steps: (f.steps || []).map((step, j) =>
              j === stepIdx ? { ...step, params: (step.params || []).filter((_, k) => k !== paramIdx) } : step
            ),
          }
        : { ...f }
    );
    setFunnels(updated);
  };

  // Update a parameter in a step
  const updateParam = async (stepIdx, paramIdx, field, value) => {
    // If param changes, fetch values
    if (field === "param") {
      setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: true }));
      setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: [] }));
      
      const step = safeFunnels[activeFunnel].steps[stepIdx];
      if (formData.app && formData.app.id && step.event && value) {
        try {
          const values = await platformApi.fetchParameterValues(formData.app.id, step.event, value);
          const sortedValues = sortEventParamValues(values);
          setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: sortedValues }));
        } catch (err) {
          setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: [] }));
        } finally {
          setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: false }));
        }
      } else {
        setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: false }));
      }
    }
    
    // If value field changes, clear the value array if it's not an array
    if (field === "value" && !Array.isArray(value)) {
      value = [];
    }
    
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? {
            ...f,
            steps: (f.steps || []).map((step, j) =>
              j === stepIdx
                ? {
                    ...step,
                    params: (step.params || []).map((param, k) =>
                      k === paramIdx ? { ...param, [field]: value } : param
                    ),
                  }
                : step
            ),
          }
        : { ...f }
    );
    setFunnels(updated);
  };

  // Remove a step from the current funnel
  const removeStep = (stepIdx) => {
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel ? { ...f, steps: (f.steps || []).filter((_, j) => j !== stepIdx) } : { ...f }
    );
    setFunnels(updated);
  };

  // Update a step in the current funnel
  const updateStep = async (stepIdx, field, value) => {
    // If the event name is changed, fetch event parameters for that event
    if (field === "event") {
      setEventParamLoading((prev) => ({ ...prev, [stepIdx]: true }));
      setEventParamOptions((prev) => ({ ...prev, [stepIdx]: [] }));
      
      // Clear all parameter values for this step when event changes
      const currentStep = safeFunnels[activeFunnel].steps[stepIdx];
      if (currentStep.params && currentStep.params.length > 0) {
        const clearedParams = currentStep.params.map(param => ({ ...param, param: "", value: [] }));
        const updated = safeFunnels.map((f, i) =>
          i === activeFunnel
            ? { ...f, steps: (f.steps || []).map((step, j) => (j === stepIdx ? { ...step, params: clearedParams } : step)) }
            : { ...f }
        );
        setFunnels(updated);
      }
      
      if (formData.app && formData.app.id && value) {
        try {
          const params = await platformApi.fetchEventParameters(formData.app.id, value);
          setEventParamOptions((prev) => ({ ...prev, [stepIdx]: params }));
        } catch (err) {
          setEventParamOptions((prev) => ({ ...prev, [stepIdx]: [] }));
        } finally {
          setEventParamLoading((prev) => ({ ...prev, [stepIdx]: false }));
        }
      } else {
        setEventParamLoading((prev) => ({ ...prev, [stepIdx]: false }));
      }
      
      // Clear all value options for this step
      const stepValueKeys = Object.keys(eventValueOptions).filter(key => key.startsWith(`${stepIdx}_`));
      const clearedValueOptions = { ...eventValueOptions };
      stepValueKeys.forEach(key => {
        clearedValueOptions[key] = [];
      });
      setEventValueOptions(clearedValueOptions);
    }
    
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? { ...f, steps: (f.steps || []).map((step, j) => (j === stepIdx ? { ...step, [field]: value } : step)) }
        : { ...f }
    );
    setFunnels(updated);
  };

  // Copy step as next step
  const copyStep = (stepIdx) => {
    const stepToCopy = safeFunnels[activeFunnel].steps[stepIdx];
    const copiedStep = JSON.parse(JSON.stringify(stepToCopy));
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? { ...f, steps: [...(f.steps || []).slice(0, stepIdx + 1), copiedStep, ...(f.steps || []).slice(stepIdx + 1)] }
        : { ...f }
    );
    setFunnels(updated);
  };

  const handleEditTab = (idx) => setEditingTab(idx);
  const handleEditTabBlur = () => setEditingTab(null);
  const handleEditTabKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") setEditingTab(null);
  };

  // Add reloadEvents function
  const reloadEvents = async () => {
    if (!formData.app || !formData.app.id) {
      setEventOptions([]);
      return;
    }
    setEventLoading(true);
    try {
      const options = await platformApi.fetchEventNames(formData.app.id);
      setEventOptions(Array.isArray(options) ? options : []);
    } catch (err) {
      setEventOptions([]);
    } finally {
      setEventLoading(false);
    }
  };

  useEffect(() => {
    reloadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.app]);

  // Load parameters for existing steps when app changes
  useEffect(() => {
    if (!formData.app || !formData.app.id) return;
    
    // Load parameters for existing steps that have events
    safeFunnels.forEach((funnel, funnelIdx) => {
      (funnel.steps || []).forEach(async (step, stepIdx) => {
        if (step.event) {
          setEventParamLoading((prev) => ({ ...prev, [stepIdx]: true }));
          try {
            const params = await platformApi.fetchEventParameters(formData.app.id, step.event);
            setEventParamOptions((prev) => ({ ...prev, [stepIdx]: params }));
          } catch (err) {
            setEventParamOptions((prev) => ({ ...prev, [stepIdx]: [] }));
          } finally {
            setEventParamLoading((prev) => ({ ...prev, [stepIdx]: false }));
          }
          
          // Load values for existing parameters
          (step.params || []).forEach(async (param, paramIdx) => {
            if (param.param) {
              setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: true }));
              try {
                const values = await platformApi.fetchParameterValues(formData.app.id, step.event, param.param);
                const sortedValues = sortEventParamValues(values);
                setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: sortedValues }));
              } catch (err) {
                setEventValueOptions((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: [] }));
              } finally {
                setValueLoading((prev) => ({ ...prev, [`${stepIdx}_${paramIdx}`]: false }));
              }
            }
          });
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.app]);

  // Add fallback for funnels
  const safeFunnels = funnels || [];

  // Ensure at least one funnel with one step exists on initial load
  useEffect(() => {
    if ((!funnels || funnels.length === 0) && setFunnels) {
      setFunnels([defaultFunnel(0)]);
    }
  }, []);

  return (
    <div className="space-y-6 w-full max-w-full">
      {/* Funnel Tabs */}
      <div className="flex gap-2 mb-2 overflow-x-auto whitespace-nowrap w-full pb-2">
        {safeFunnels.map((funnel, idx) => {
          const isActive = idx === activeFunnel;
          const isEditing = editingTab === idx;
          return (
            <div
              key={idx}
              className={`relative flex items-center px-3 py-2 rounded-t-lg border-b-2 font-semibold text-sm transition-all duration-150 select-none ${
                isActive ? "border-blue-500 bg-blue-500 text-white" : "border-transparent bg-gray-200 text-gray-600"
              }`}
              style={{ minWidth: 100 }}
            >
              {isEditing ? (
                <InputText
                  value={funnel.name || `Funnel ${idx + 1}`}
                  onChange={(e) => updateFunnelName(idx, e.target.value)}
                  onBlur={handleEditTabBlur}
                  onKeyDown={handleEditTabKeyDown}
                  autoFocus
                  className="w-24 sm:w-28 text-xs font-semibold border-none outline-none bg-transparent h-8"
                  style={{ minWidth: 60, height: 24, lineHeight: "24px", padding: 0, margin: 0 }}
                />
              ) : (
                <span
                  className="cursor-pointer font-semibold truncate max-w-20 sm:max-w-24"
                  style={{ color: isActive ? "white" : "inherit" }}
                  onClick={() => setActiveFunnel(idx)}
                >
                  {funnel.name || `Funnel ${idx + 1}`}
                </span>
              )}
              {/* Edit icon */}
              {!isEditing && (
                <span
                  className={`ml-1 cursor-pointer text-gray-400 hover:text-blue-600 ${
                    isActive ? "text-white" : "text-gray-400"
                  }`}
                  onClick={() => handleEditTab(idx)}
                  title="Edit name"
                >
                  <i className="pi pi-pencil" />
                </span>
              )}
              {/* Close icon */}
              {safeFunnels.length > 1 && (
                <span
                  className={`ml-1 cursor-pointer text-gray-400 hover:text-red-600 ${
                    isActive ? "text-white" : "text-gray-400"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFunnel(idx);
                  }}
                  title="Remove funnel"
                >
                  <i className="pi pi-times" />
                </span>
              )}
            </div>
          );
        })}
        <Button
          icon="pi pi-plus"
          className="p-button-text p-button-sm ml-2 bg-transparent shadow-none border-none focus:ring-2 focus:ring-blue-200 flex-shrink-0"
          onClick={addFunnel}
          tooltip="Add funnel"
          style={{ boxShadow: "none", background: "none", border: "none" }}
        />
      </div>

      {/* Steps for Active Funnel - Card Style */}
      <div className="space-y-6 w-full">
        {safeFunnels[activeFunnel]?.steps?.map((step, idx) => (
          <div key={idx} className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 md:p-6 relative w-full">
            {/* Step Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3 w-full">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex items-center justify-center bg-blue-500 text-white rounded-full h-8 w-8 text-base font-bold mr-2 flex-shrink-0">
                  {idx + 1}
                </span>
                <span className="text-lg font-semibold text-gray-700">Step {idx + 1}</span>
                <span className="ml-2 cursor-move text-gray-400" title="Drag to reorder">
                  <i className="pi pi-bars" />
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  icon="pi pi-copy"
                  className="p-button-text p-button-secondary p-button-sm"
                  tooltip="Copy step"
                  onClick={() => copyStep(idx)}
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-text p-button-danger"
                  onClick={() => removeStep(idx)}
                  disabled={safeFunnels[activeFunnel]?.steps?.length <= 1}
                  tooltip="Remove step"
                />
              </div>
            </div>
            {/* Event Dropdown */}
            <div className="mb-4 grid grid-cols-3 gap-3 w-full items-center">
              <div className="col-span-1 w-full min-w-0 lg:min-w-[200px]">
                <Dropdown
                  value={step.event}
                  options={Array.isArray(eventOptions) ? eventOptions : []}
                  onChange={(e) => updateStep(idx, "event", e.value)}
                  placeholder={eventLoading ? "Loading events..." : "Select an event"}
                  className="w-full p-button-sm"
                  disabled={loading || eventLoading}
                  showClear
                  filter
                  loading={eventLoading}
                />
              </div>
              <div className="col-span-2 flex justify-end">
                <Button
                  icon="pi pi-refresh"
                  className="p-button-text p-button-sm flex-shrink-0"
                  onClick={reloadEvents}
                  tooltip="Reload events"
                  type="button"
                  style={{ minWidth: 0, padding: "0 6px" }}
                />
              </div>
            </div>
            {/* Parameter Rows */}
            <div className="space-y-4 w-full">
              {(step.params || []).length === 0 ? (
                <div className="text-center py-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <p className="text-gray-500 mb-2">No parameters configured</p>
                  <p className="text-sm text-gray-400 mb-3">
                    Parameters are optional. Add them to filter events by specific criteria.
                  </p>
                  <Button
                    label="Add parameter"
                    icon="pi pi-plus-circle"
                    className="p-button-outlined"
                    onClick={() => addParam(idx)}
                  />
                </div>
              ) : (
                <>
                  {(step.params || []).map((param, paramIdx) => (
                    <div key={paramIdx} className="flex flex-col xl:flex-row gap-3 w-full items-start xl:items-center">
                      <div className="flex-1 w-full min-w-0 lg:min-w-[200px]">
                        <Dropdown
                          value={param.param}
                          options={Array.isArray(eventParamOptions[idx]) ? eventParamOptions[idx] : []}
                          onChange={(e) => updateParam(idx, paramIdx, "param", e.value)}
                          placeholder={eventParamLoading[idx] ? "Loading parameters..." : "Parameter"}
                          className="w-full"
                          disabled={loading || eventParamLoading[idx]}
                          showClear
                          filter
                          loading={eventParamLoading[idx]}
                        />
                      </div>
                      <div className="flex-1 w-full min-w-0 lg:min-w-[150px]">
                        <Dropdown
                          value={param.operator}
                          options={Array.isArray(getOperatorOptions()) ? getOperatorOptions() : []}
                          onChange={(e) => updateParam(idx, paramIdx, "operator", e.value)}
                          placeholder="Operator"
                          className="w-full"
                          disabled={loading}
                          showClear
                          filter
                        />
                      </div>
                      <div className="flex-1 w-full min-w-0 max-w-full lg:min-w-[250px] overflow-hidden">
                        <MultiSelect
                          value={param.value}
                          options={
                            Array.isArray(eventValueOptions[`${idx}_${paramIdx}`])
                              ? eventValueOptions[`${idx}_${paramIdx}`]
                              : []
                          }
                          onChange={(e) => updateParam(idx, paramIdx, "value", e.value)}
                          placeholder="Value"
                          className="w-full"
                          disabled={loading}
                          showClear
                          filter
                          editable="true"
                          loading={!!valueLoading[`${idx}_${paramIdx}`]}
                          display="chip"
                          size="small"
                          style={{ maxWidth: "100%" }}
                          maxSelectedLabels={2}
                          selectedItemsLabel={`${param.value?.length || 0} items selected`}
                        />
                      </div>
                      <div className="flex items-center justify-end xl:justify-start flex-shrink-0">
                        <Button
                          icon="pi pi-trash"
                          className="p-button-text p-button-danger p-button-sm"
                          onClick={() => removeParam(idx, paramIdx)}
                          tooltip="Remove parameter"
                        />
                      </div>
                    </div>
                  ))}
                  <div className="mt-2">
                    <Button
                      label="Add parameter"
                      icon="pi pi-plus-circle"
                      className="p-button-text p-button-info"
                      onClick={() => addParam(idx)}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
        <Button label="Add Step" icon="pi pi-plus" className="p-button-outlined p-button-sm" onClick={addStep} />
      </div>
    </div>
  );
};

FunnelStep.propTypes = {
  funnels: PropTypes.array.isRequired,
  setFunnels: PropTypes.func.isRequired,
  formData: PropTypes.object,
  errors: PropTypes.object,
  onInputChange: PropTypes.func,
  loading: PropTypes.bool,
};

export default FunnelStep;
