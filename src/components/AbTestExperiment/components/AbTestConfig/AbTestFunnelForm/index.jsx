import React, { useState, useEffect, useRef } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FUNNEL_TYPE_OPTIONS } from "../../../constants";
import { platformApi } from "../../../../ProjectManagement/api/platformApi";
import SteppedEventParamSelector from "../../../../Common/SteppedEventParamSelector";

/**
 * @typedef {Object} FunnelStep
 * @property {string} event - Event name
 * @property {Array<{param: string, operator: string, value: string[]}>} params - Step parameters
 */

/**
 * @typedef {Object} Funnel
 * @property {string} name - Funnel name
 * @property {'S'|'NS'} funnel_type - Type of funnel
 * @property {FunnelStep[]} steps - Array of funnel steps
 */

/**
 * @typedef {Object} FormData
 * @property {Object} app - Application data
 * @property {string|number} app.id - Application ID
 */

/**
 * @typedef {Object} AbTestFunnelFormProps
 * @property {FormData} formData - Form data containing app information
 * @property {Object} errors - Validation errors
 * @property {Function} onInputChange - Input change handler
 * @property {boolean} loading - Loading state
 * @property {Funnel[]} funnels - Array of funnels
 * @property {Function} setFunnels - Function to update funnels
 * @property {boolean} [isEditing=false] - Whether the form is in editing mode
 * @property {boolean} [isAddMode=false] - Whether the form is in add mode (from Add Funnel tab)
 */

/**
 * @typedef {Object} SteppedEventParamSelectorData
 * @property {string} eventName - Event name
 * @property {Array<{paramName: string, condition: string, value: string}>} params - Parameters
 */

const defaultStep = () => ({
  event_name: "",
  step_index: 0,
  event_params: [], // API format
});

const defaultFunnel = (idx = 0) => ({
  name: `Funnel ${idx + 1}`,
  funnel_type: "S",
  steps: [defaultStep()],
});

/**
 * Convert API format step to SteppedEventParamSelector format
 * @param {Object} step - Step in API format
 * @returns {Object} Step in Selector format
 */
const convertStepToSelectorFormat = (step) => ({
  eventName: step.event_name || "",
  params: (step.event_params || []).map((param) => ({
    paramName: param.key || "",
    condition: param.operator || "em",
    value: Array.isArray(param.value) ? param.value.join(",") : param.value || "",
  })),
});

/**
 * Convert SteppedEventParamSelector format to API format
 * @param {Object} selectorData - Step in Selector format
 * @returns {Object} Step in API format
 */
const convertSelectorToStepFormat = (selectorData) => ({
  event_name: selectorData.eventName || "",
  step_index: selectorData.step_index || 0,
  event_params: (selectorData.params || []).map((param) => ({
    key: param.paramName || "",
    value: param.value ? param.value.split(",").filter((v) => v.trim()) : [],
    operator: param.condition || "em",
  })),
});

/**
 * AbTestFunnelForm component for managing A/B test funnel configuration
 * @param {AbTestFunnelFormProps} props - Component props
 * @returns {JSX.Element} AbTestFunnelForm component
 */
const AbTestFunnelForm = ({
  formData,
  errors,
  onInputChange,
  loading,
  funnels,
  setFunnels,
  isEditing = false,
  isAddMode = false,
}) => {
  // Refs for SteppedEventParamSelector components
  const stepSelectorRefs = useRef({});

  // Debug: Log the funnels data
  console.log("AbTestFunnelForm - funnels prop:", funnels);

  // Multiple funnels (tabs)
  const [activeFunnel, setActiveFunnel] = useState(0);
  const [editingTab, setEditingTab] = useState(null);
  const [eventParamOptions, setEventParamOptions] = useState({});
  const [eventValueOptions, setEventValueOptions] = useState({});
  const [valueLoading, setValueLoading] = useState({});
  const [eventParamLoading, setEventParamLoading] = useState({});
  const [eventOptions, setEventOptions] = useState([]);
  const [eventLoading, setEventLoading] = useState(false);
  
  // Drag and drop state
  const [draggedStepIndex, setDraggedStepIndex] = useState(null);
  const [dragOverStepIndex, setDragOverStepIndex] = useState(null);

  /**
   * Add a new funnel (tab) with incremented index
   */
  const addFunnel = () => {
    setFunnels([...safeFunnels, defaultFunnel(safeFunnels.length)]);
    setActiveFunnel(safeFunnels.length);
  };

  /**
   * Remove a funnel (tab)
   * @param {number} idx - Index of funnel to remove
   */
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

  /**
   * Update a funnel name
   * @param {number} idx - Funnel index
   * @param {string} name - New funnel name
   */
  const updateFunnelName = (idx, name) => {
    setFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, name } : { ...f })));
  };

  /**
   * Update funnel type
   * @param {number} idx - Funnel index
   * @param {'S'|'NS'} funnelType - New funnel type
   */
  const updateFunnelType = (idx, funnelType) => {
    setFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, funnel_type: funnelType } : { ...f })));
  };

  /**
   * Add a step to the current funnel
   */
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

  /**
   * Remove a step from the current funnel
   * @param {number} stepIdx - Step index to remove
   */
  const removeStep = (stepIdx) => {
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel ? { ...f, steps: (f.steps || []).filter((_, j) => j !== stepIdx) } : { ...f }
    );
    setFunnels(updated);
  };

  /**
   * Handle step data change from SteppedEventParamSelector
   * @param {number} stepIdx - Step index
   * @param {SteppedEventParamSelectorData[]} selectorData - Data from SteppedEventParamSelector
   */
  const handleStepDataChange = (stepIdx, selectorData) => {
    if (!selectorData || selectorData.length === 0) return;

    const updatedStep = convertSelectorToStepFormat(selectorData[0]);
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel
        ? {
            ...f,
            steps: (f.steps || []).map((step, j) => (j === stepIdx ? updatedStep : step)),
          }
        : { ...f }
    );
    setFunnels(updated);
  };

  /**
   * Copy step as next step
   * @param {number} stepIdx - Step index to copy
   */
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

  /**
   * Handle drag start for step reordering
   * @param {number} stepIdx - Step index being dragged
   * @param {DragEvent} e - Drag event
   */
  const handleDragStart = (stepIdx, e) => {
    setDraggedStepIndex(stepIdx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
  };

  /**
   * Handle drag over for step reordering
   * @param {number} stepIdx - Step index being dragged over
   * @param {DragEvent} e - Drag event
   */
  const handleDragOver = (stepIdx, e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStepIndex(stepIdx);
  };

  /**
   * Handle drag leave for step reordering
   * @param {DragEvent} e - Drag event
   */
  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOverStepIndex(null);
  };

  /**
   * Handle drop for step reordering
   * @param {number} dropStepIdx - Step index where item is dropped
   * @param {DragEvent} e - Drag event
   */
  const handleDrop = (dropStepIdx, e) => {
    e.preventDefault();
    if (draggedStepIndex === null || draggedStepIndex === dropStepIdx) {
      setDraggedStepIndex(null);
      setDragOverStepIndex(null);
      return;
    }

    const steps = [...safeFunnels[activeFunnel].steps];
    const draggedStep = steps[draggedStepIndex];
    
    // Remove the dragged step from its original position
    steps.splice(draggedStepIndex, 1);
    
    // Insert the dragged step at the new position
    steps.splice(dropStepIdx, 0, draggedStep);
    
    // Update the funnel with reordered steps
    const updated = safeFunnels.map((f, i) =>
      i === activeFunnel ? { ...f, steps } : { ...f }
    );
    setFunnels(updated);
    
    setDraggedStepIndex(null);
    setDragOverStepIndex(null);
  };

  /**
   * Handle drag end for step reordering
   * @param {DragEvent} e - Drag event
   */
  const handleDragEnd = (e) => {
    e.preventDefault();
    setDraggedStepIndex(null);
    setDragOverStepIndex(null);
  };

  /**
   * Handle tab editing
   * @param {number} idx - Tab index to edit
   */
  const handleEditTab = (idx) => setEditingTab(idx);

  /**
   * Handle tab edit blur
   */
  const handleEditTabBlur = () => setEditingTab(null);

  /**
   * Handle tab edit key down
   * @param {KeyboardEvent} e - Keyboard event
   */
  const handleEditTabKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") setEditingTab(null);
  };

  /**
   * Reload events from API
   */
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

  // In Add Mode, ensure we have a new funnel and set it as active
  useEffect(() => {
    if (isAddMode && setFunnels) {
      // Filter out existing funnels (those with id) and ensure we have at least one new funnel
      const newFunnels = safeFunnels.filter((funnel) => !funnel.id);
      if (newFunnels.length === 0) {
        setFunnels([defaultFunnel(0)]);
        setActiveFunnel(0);
      } else {
        // Set the first new funnel as active
        const firstNewFunnelIndex = safeFunnels.findIndex((funnel) => !funnel.id);
        if (firstNewFunnelIndex !== -1) {
          setActiveFunnel(firstNewFunnelIndex);
        }
      }
    }
  }, [isAddMode, safeFunnels, setFunnels]);

  return (
    <div className="space-y-4 w-full max-w-full">
      {/* Funnel Tabs */}
      {safeFunnels.length > 0 && (
        <div className="flex gap-2 mb-2 overflow-x-auto whitespace-nowrap w-full pb-2">
          {safeFunnels.map((funnel, idx) => {
            // In Add Mode, only show new funnels (those without an id)
            if (isAddMode && funnel.id) {
              return null;
            }

            // Common styles for tab header and tab content
            const isActive = idx === activeFunnel;
            const headerClassName = `relative flex items-center px-3 py-2 rounded-t-lg border-b-2 text-sm select-none ${
              isActive ? "border-blue-400 bg-blue-400 text-white" : "border-transparent bg-gray-200 text-gray-600"
            }`;
            // Use text-sm for all tab states
            const tabClassName = `w-24 sm:w-28 text-sm bg-transparent h-8 focus:border-none focus:outline-none focus:ring-0 focus:bg-transparent`;

            // Render the tab header
            return (
              <div
                key={idx}
                className={headerClassName}
                style={{ minWidth: 100 }}
                onClick={() => !isActive && setActiveFunnel(idx)}
              >
                {isActive ? (
                  <InputText
                    value={funnel.name || `Funnel ${idx + 1}`}
                    onChange={(e) => updateFunnelName(idx, e.target.value)}
                    onKeyDown={handleEditTabKeyDown}
                    className={`${tabClassName} cursor-text border-b-white`}
                    style={{ 
                      minWidth: 60, 
                      height: 24, 
                      lineHeight: "24px", 
                      padding: 0, 
                      margin: 0,
                      color: "white",
                      border: "none",
                      outline: "none",
                      boxShadow: "none",
                      backgroundColor: "transparent"
                    }}
                  />
                ) : (
                  <span
                    className={`${tabClassName} cursor-pointer`}
                    style={{ 
                      minWidth: 60, 
                      height: 24, 
                      lineHeight: "24px", 
                      padding: 0, 
                      margin: 0,
                      color: "inherit"
                    }}
                  >
                    {funnel.name || `Funnel ${idx + 1}`}
                  </span>
                )}
                {/* Close icon */}
                {!isEditing && !isAddMode && (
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
          {!isEditing && !isAddMode && (
            <Button
              icon="pi pi-plus"
              className="p-button-text p-button-sm ml-2 bg-transparent shadow-none border-none focus:ring-2 focus:ring-blue-200 flex-shrink-0"
              onClick={addFunnel}
              tooltip="Add funnel"
              style={{ boxShadow: "none", background: "none", border: "none" }}
            ></Button>
          )}
        </div>
      )}

      {/* No Funnels Message */}
      {safeFunnels.length === 0 && (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-gray-500 text-center">
            <i className="pi pi-filter text-3xl mb-3"></i>
            <h3 className="text-lg font-semibold mb-2">No Conversion Funnels</h3>
            <p className="text-sm mb-4">This experiment doesn't have any conversion funnels defined.</p>
            {!isEditing && !isAddMode && (
              <Button
                label="Add Funnel"
                icon="pi pi-plus"
                className="p-button-outlined p-button-sm"
                onClick={addFunnel}
              />
            )}
          </div>
        </div>
      )}

      {/* Funnel Type Selector for Active Funnel */}
      {safeFunnels.length > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Funnel Type:</label>
          <Dropdown
            value={safeFunnels[activeFunnel]?.funnel_type || "S"}
            options={FUNNEL_TYPE_OPTIONS}
            onChange={(e) => updateFunnelType(activeFunnel, e.value)}
            placeholder="Select funnel type"
            className="w-48"
            disabled={loading}
            optionLabel="label"
            optionValue="value"
          />
          <div className="text-xs text-gray-500 flex-1">
            {
              FUNNEL_TYPE_OPTIONS.find((opt) => opt.value === (safeFunnels[activeFunnel]?.funnel_type || "S"))
                ?.description
            }
          </div>
        </div>
      )}

      {/* Steps for Active Funnel - Using SteppedEventParamSelector */}
      {safeFunnels.length > 0 && (
        <div className="space-y-6 w-full">
          {safeFunnels[activeFunnel]?.steps?.map((step, stepIdx) => (
            <div
              key={stepIdx}
              className={`bg-white border border-gray-200 rounded-xl shadow-sm p-4 md:p-6 relative w-full transition-all duration-200 ${
                draggedStepIndex === stepIdx ? 'opacity-50 scale-95' : ''
              } ${
                dragOverStepIndex === stepIdx && draggedStepIndex !== stepIdx ? 'border-blue-400 bg-blue-50' : ''
              }`}
              draggable={true}
              onDragStart={(e) => handleDragStart(stepIdx, e)}
              onDragOver={(e) => handleDragOver(stepIdx, e)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(stepIdx, e)}
              onDragEnd={handleDragEnd}
            >
              {/* Step Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3 w-full">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="flex items-center justify-center bg-blue-500 text-white rounded-full h-8 w-8 text-base font-bold mr-2 flex-shrink-0">
                    {stepIdx + 1}
                  </span>
                  <span className="text-lg font-semibold text-gray-700">Step {stepIdx + 1}</span>
                  <span 
                    className="ml-2 cursor-move text-gray-400 hover:text-gray-600 transition-colors" 
                    title="Drag to reorder"
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <i className="pi pi-bars" />
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    icon="pi pi-copy"
                    className="p-button-text p-button-secondary p-button-sm"
                    tooltip="Copy step"
                    onClick={() => copyStep(stepIdx)}
                  />
                  <Button
                    icon="pi pi-trash"
                    className="p-button-text p-button-danger"
                    onClick={() => removeStep(stepIdx)}
                    disabled={safeFunnels[activeFunnel]?.steps?.length <= 1}
                    tooltip="Remove step"
                  />
                </div>
              </div>

              {/* SteppedEventParamSelector Integration */}
              <div className="mt-4">
                <SteppedEventParamSelector
                  ref={(el) => {
                    if (el) {
                      stepSelectorRefs.current[`${activeFunnel}_${stepIdx}`] = el;
                    }
                  }}
                  steps_={[convertStepToSelectorFormat(step)]}
                  projectId={formData.app?.id}
                  maxSteps={1}
                  onStepsChange={(newSteps) => handleStepDataChange(stepIdx, newSteps)}
                />
              </div>
            </div>
          ))}

          {safeFunnels.length > 0 && (
            <Button
              label="Add Step"
              icon="pi pi-plus"
              className="p-button-outlined p-button-sm"
              onClick={addStep}
              tooltip="Add step"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AbTestFunnelForm;