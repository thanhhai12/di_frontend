import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { conditionOptions } from "../../../constants";
import { platformApi } from "../../../../ProjectManagement/api/platformApi";
import { sortEventParamValues } from "../../../../../utils/eventParams/sortEventParamValues";
import PropTypes from "prop-types";

const defaultStep = () => ({
  event: "",
  params: [], // Optional parameters
});

const defaultFunnel = (idx = 0) => ({
  name: `Funnel ${idx + 1}`,
  funnel_type: "direct",
  steps: [defaultStep()],
});

// Funnel type options
const funnelTypeOptions = [
  { label: "Direct Funnel", value: "direct", description: "Events must occur in chronological order" },
  { label: "Indirect Funnel", value: "indirect", description: "Events can occur in any order" },
];

// Helper to ensure operator options are always {label, value}
const getOperatorOptions = () => {
  if (Array.isArray(conditionOptions) && conditionOptions.length > 0 && typeof conditionOptions[0] === "object") {
    return conditionOptions;
  }
  return Array.isArray(conditionOptions)
    ? conditionOptions.map((opt) => ({ label: String(opt), value: String(opt) }))
    : [];
};

const AbTestFunnelForm = ({ formData, errors, onInputChange, loading, funnels, setFunnels }) => {
  // Validate funnel data to ensure no empty parameters
  const validateFunnelData = (funnelData) => {
    if (!funnelData || !Array.isArray(funnelData)) return false;

    return funnelData.every((funnel) => {
      if (!funnel.steps || !Array.isArray(funnel.steps)) return true;

      return funnel.steps.every((step) => {
        if (!step.params || !Array.isArray(step.params)) return true;

        return step.params.every((param) => {
          // If param has any value, both param and operator must be filled
          if (param.param || param.operator || (Array.isArray(param.value) && param.value.length > 0)) {
            return param.param && param.param.trim() !== "" && param.operator && param.operator.trim() !== "";
          }
          return true; // Empty parameters are allowed (will be filtered out)
        });
      });
    });
  };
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

  // Update funnel type
  const updateFunnelType = (idx, funnelType) => {
    setFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, funnel_type: funnelType } : { ...f })));
  };

  // Add a step to the current funnel
  const addStep = () => {
    // Safety check: ensure there's at least one funnel and activeFunnel is valid
    if (!safeFunnels.length || activeFunnel >= safeFunnels.length) {
      return;
    }

    const newStepIdx = safeFunnels[activeFunnel].steps.length;
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel ? { ...f, steps: [...(f.steps || []), defaultStep()] } : { ...f }
    );
    setFunnels(updated);

    // Initialize loading states for the new step
    setEventParamLoading((prev) => ({ ...prev, [`${activeFunnel}_${newStepIdx}`]: false }));
    setEventParamOptions((prev) => ({ ...prev, [`${activeFunnel}_${newStepIdx}`]: [] }));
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
    setValueLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${newParamIdx}`]: false }));
    setEventValueOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${newParamIdx}`]: [] }));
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
      setValueLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: true }));
      setEventValueOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: [] }));

      const step = safeFunnels[activeFunnel].steps[stepIdx];
      if (formData.app && formData.app.id && step.event && value) {
        try {
          const values = await platformApi.fetchParameterValues(formData.app.id, step.event, value);
          const sortedValues = sortEventParamValues(values);
          setEventValueOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: sortedValues }));
        } catch (err) {
          setEventValueOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: [] }));
        } finally {
          setValueLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: false }));
        }
      } else {
        setValueLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}_${paramIdx}`]: false }));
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
      setEventParamLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: true }));
      setEventParamOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: [] }));

      // Remove all parameters for this step when event changes (since they're no longer valid)
      const updated = safeFunnels.map((f, i) =>
        i === activeFunnel
          ? {
              ...f,
              steps: (f.steps || []).map((step, j) => (j === stepIdx ? { ...step, params: [] } : step)),
            }
          : { ...f }
      );
      setFunnels(updated);

      if (formData.app && formData.app.id && value) {
        try {
          const params = await platformApi.fetchEventParameters(formData.app.id, value);
          setEventParamOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: params }));
        } catch (err) {
          setEventParamOptions((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: [] }));
        } finally {
          setEventParamLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: false }));
        }
      } else {
        setEventParamLoading((prev) => ({ ...prev, [`${activeFunnel}_${stepIdx}`]: false }));
      }

      // Clear all value options for this step
      const stepValueKeys = Object.keys(eventValueOptions).filter((key) =>
        key.startsWith(`${activeFunnel}_${stepIdx}_`)
      );
      const clearedValueOptions = { ...eventValueOptions };
      stepValueKeys.forEach((key) => {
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

  // Ensure events are loaded when component mounts with existing funnel data
  useEffect(() => {
    if (formData.app?.id && eventOptions.length === 0 && !eventLoading) {
      reloadEvents();
    }
  }, [formData.app?.id, eventOptions.length, eventLoading]);

  // Add fallback for funnels
  const safeFunnels = funnels || [];

  // Load parameters for existing steps when app changes
  useEffect(() => {
    if (!formData.app || !formData.app.id) return;

    // Load parameters for existing steps that have events
    safeFunnels.forEach((funnel, funnelIdx) => {
      (funnel.steps || []).forEach(async (step, stepIdx) => {
        if (step.event) {
          const stepKey = `${funnelIdx}_${stepIdx}`;
          setEventParamLoading((prev) => ({ ...prev, [stepKey]: true }));
          try {
            const params = await platformApi.fetchEventParameters(formData.app.id, step.event);
            setEventParamOptions((prev) => ({ ...prev, [stepKey]: params }));
          } catch (err) {
            setEventParamOptions((prev) => ({ ...prev, [stepKey]: [] }));
          } finally {
            setEventParamLoading((prev) => ({ ...prev, [stepKey]: false }));
          }

          // Load values for existing parameters
          (step.params || []).forEach(async (param, paramIdx) => {
            if (param.param) {
              const valueKey = `${funnelIdx}_${stepIdx}_${paramIdx}`;
              setValueLoading((prev) => ({ ...prev, [valueKey]: true }));
              try {
                const values = await platformApi.fetchParameterValues(formData.app.id, step.event, param.param);
                const sortedValues = sortEventParamValues(values);
                setEventValueOptions((prev) => ({ ...prev, [valueKey]: sortedValues }));
              } catch (err) {
                setEventValueOptions((prev) => ({ ...prev, [valueKey]: [] }));
              } finally {
                setValueLoading((prev) => ({ ...prev, [valueKey]: false }));
              }
            }
          });
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.app, funnels]);

  // Ensure at least one funnel with one step exists on initial load
  useEffect(() => {
    if ((!funnels || funnels.length === 0) && setFunnels) {
      setFunnels([defaultFunnel(0)]);
    }
  }, []);

  return (
    <div className="space-y-4 w-full max-w-full">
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
            </div>
          );
        })}
        <Button
          icon="pi pi-plus"
          className="p-button-text p-button-sm ml-2 bg-transparent shadow-none border-none focus:ring-2 focus:ring-blue-200 flex-shrink-0"
          onClick={addFunnel}
          tooltip="Add funnel"
          style={{ boxShadow: "none", background: "none", border: "none" }}
        ></Button>
      </div>

      {/* Funnel Type Selector for Active Funnel */}
      {safeFunnels.length > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Funnel Type:</label>
          <Dropdown
            value={safeFunnels[activeFunnel]?.funnel_type || "direct"}
            options={funnelTypeOptions}
            onChange={(e) => updateFunnelType(activeFunnel, e.value)}
            placeholder="Select funnel type"
            className="w-48"
            disabled={loading}
            optionLabel="label"
            optionValue="value"
          />
          <div className="text-xs text-gray-500 flex-1">
            {
              funnelTypeOptions.find((opt) => opt.value === (safeFunnels[activeFunnel]?.funnel_type || "direct"))
                ?.description
            }
          </div>
        </div>
      )}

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
                  {(step.params || []).map((param, paramIdx) => {
                    // Check if this parameter is invalid (has some values but missing required fields)
                    const isInvalid =
                      (param.param || param.operator || (Array.isArray(param.value) && param.value.length > 0)) &&
                      (!param.param || !param.param.trim() || !param.operator || !param.operator.trim());

                    return (
                      <div
                        key={paramIdx}
                        className="flex flex-col xl:flex-row gap-3 w-full items-start xl:items-center"
                      >
                        <div className="flex-1 w-full min-w-0 lg:min-w-[200px]">
                          <Dropdown
                            value={param.param}
                            options={
                              Array.isArray(eventParamOptions[`${activeFunnel}_${idx}`])
                                ? eventParamOptions[`${activeFunnel}_${idx}`]
                                : []
                            }
                            onChange={(e) => updateParam(idx, paramIdx, "param", e.value)}
                            placeholder={
                              eventParamLoading[`${activeFunnel}_${idx}`] ? "Loading parameters..." : "Parameter"
                            }
                            className={`w-full ${isInvalid && !param.param ? "p-invalid" : ""}`}
                            disabled={loading || eventParamLoading[`${activeFunnel}_${idx}`]}
                            showClear
                            filter
                            loading={eventParamLoading[`${activeFunnel}_${idx}`]}
                          />
                          {isInvalid && !param.param && (
                            <small className="p-error text-xs">Parameter is required</small>
                          )}
                        </div>
                        <div className="flex-1 w-full min-w-0 lg:min-w-[150px]">
                          <Dropdown
                            value={param.operator}
                            options={Array.isArray(getOperatorOptions()) ? getOperatorOptions() : []}
                            onChange={(e) => updateParam(idx, paramIdx, "operator", e.value)}
                            placeholder="Operator"
                            className={`w-full ${isInvalid && !param.operator ? "p-invalid" : ""}`}
                            disabled={loading}
                            showClear
                            filter
                          />
                          {isInvalid && !param.operator && (
                            <small className="p-error text-xs">Operator is required</small>
                          )}
                        </div>
                        <div className="flex-1 w-full min-w-0 max-w-full lg:min-w-[250px] overflow-hidden">
                          <MultiSelect
                            value={Array.isArray(param.value) ? param.value : []}
                            options={
                              Array.isArray(eventValueOptions[`${activeFunnel}_${idx}_${paramIdx}`])
                                ? eventValueOptions[`${activeFunnel}_${idx}_${paramIdx}`]
                                : []
                            }
                            onChange={(e) => updateParam(idx, paramIdx, "value", e.value)}
                            placeholder="Value"
                            className="w-full"
                            disabled={loading}
                            showClear
                            filter
                            editable="true"
                            loading={!!valueLoading[`${activeFunnel}_${idx}_${paramIdx}`]}
                            display="chip"
                            size="small"
                            style={{ maxWidth: "100%" }}
                            maxSelectedLabels={2}
                            selectedItemsLabel={`${Array.isArray(param.value) ? param.value.length : 0} items selected`}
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
                    );
                  })}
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
        {safeFunnels.length > 0 && (
          <Button label="Add Step" icon="pi pi-plus" className="p-button-outlined p-button-sm" onClick={addStep} />
        )}
      </div>
    </div>
  );
};

AbTestFunnelForm.propTypes = {
  funnels: PropTypes.array.isRequired,
  setFunnels: PropTypes.func.isRequired,
  formData: PropTypes.object,
  errors: PropTypes.object,
  onInputChange: PropTypes.func,
  loading: PropTypes.bool,
};

export default AbTestFunnelForm;
