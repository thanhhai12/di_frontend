import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FUNNEL_TYPE_OPTIONS } from "../../../constants";
import { platformApi } from "../../../../ProjectManagement/api/platformApi";
import { useSelector } from "react-redux";
import { SingleSelectPicker } from "../../../../Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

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
  uid: makeUid(),
  eventName: "",
  params: [], // Direct format for UI
});

const defaultFunnel = (idx = 0) => ({
  name: `Funnel ${idx + 1}`,
  funnel_type: "S",
  steps: [defaultStep()],
});

/**
 * Convert API format step to UI format
 * @param {Object} step - Step in API format
 * @returns {Object} Step in UI format
 */
const convertStepToUIFormat = (step) => ({
  uid: makeUid(),
  eventName: step.event_name || "",
  params: (step.event_params || []).map((param) => ({
    paramName: param.key || "",
    condition: param.operator || "em",
    value: Array.isArray(param.value) ? param.value.join(",") : param.value || "",
  })),
});

/**
 * Convert UI format to API format
 * @param {Object} uiStep - Step in UI format
 * @returns {Object} Step in API format
 */
const convertUIToAPIFormat = (uiStep) => ({
  event_name: uiStep.eventName || "",
  step_index: uiStep.step_index || 0,
  event_params: (uiStep.params || []).map((param) => ({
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
  const filters = useSelector((state) => state.filter.filters) || {};
  
  // Refs for step components
  const stepSelectorRefs = useRef({});
  const updateTimeoutRef = useRef(null);

  // Debug: Log the funnels data
  console.log("AbTestFunnelForm - funnels prop:", funnels);

  // Multiple funnels (tabs)
  const [activeFunnel, setActiveFunnel] = useState(0);
  const [editingTab, setEditingTab] = useState(null);
  const [epValues, setEpValues] = useState({});
  const [valueLoading, setValueLoading] = useState({});
  const [eventParamLoading, setEventParamLoading] = useState({});
  const [eventOptions, setEventOptions] = useState([]);
  const [eventLoading, setEventLoading] = useState(false);
  
  // Drag and drop state
  const [draggedStepIndex, setDraggedStepIndex] = useState(null);
  const [dragOverStepIndex, setDragOverStepIndex] = useState(null);

  // Local state to prevent excessive parent updates
  const [localFunnels, setLocalFunnels] = useState(funnels || []);

  // Debounced update to parent
  const debouncedUpdateParent = useCallback((newFunnels) => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }
    
    updateTimeoutRef.current = setTimeout(() => {
      if (setFunnels) {
        setFunnels(newFunnels);
      }
    }, 100); // 100ms debounce
  }, [setFunnels]);

  // Update local funnels and notify parent with debounce
  const updateFunnels = useCallback((newFunnels) => {
    setLocalFunnels(newFunnels);
    debouncedUpdateParent(newFunnels);
  }, [debouncedUpdateParent]);

  // Sync local state with prop changes
  useEffect(() => {
    if (funnels && JSON.stringify(funnels) !== JSON.stringify(localFunnels)) {
      setLocalFunnels(funnels);
    }
  }, [funnels]); // Remove localFunnels dependency to prevent loops

  // Helper to get event parameter values
  const getEpValues = async (epKey) => {
    if (!epKey || Object.prototype.hasOwnProperty.call(epValues, epKey)) return;
    try {
      const base_url = window.env.API_URL;
      const url = `${base_url}/api/filters/ep-values?project_id=${formData.app?.id}&ep_key=${encodeURIComponent(epKey)}`;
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

  const eventOptionsFormatted = useMemo(() => {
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

  /**
   * Add a new funnel (tab) with incremented index
   */
  const addFunnel = () => {
    const newFunnels = [...safeFunnels, defaultFunnel(safeFunnels.length)];
    updateFunnels(newFunnels);
    // Only switch to new funnel if explicitly adding (not during initialization)
    setActiveFunnel(safeFunnels.length);
  };

  /**
   * Remove a funnel (tab)
   * @param {number} idx - Index of funnel to remove
   */
  const removeFunnel = (idx) => {
    const updated = safeFunnels.filter((_, i) => i !== idx).map((f) => ({ ...f }));
    
    // Calculate new active funnel index without causing unwanted tab switches
    let newActive = activeFunnel;
    if (updated.length === 0) {
      newActive = 0;
    } else if (idx === activeFunnel) {
      // If removing current active tab, switch to previous tab if possible, otherwise next
      newActive = Math.min(Math.max(0, activeFunnel - 1), updated.length - 1);
    } else if (idx < activeFunnel) {
      // If removing a tab before current active, decrease active index
      newActive = activeFunnel - 1;
    }
    // If removing a tab after current active, keep the same index
    
    updateFunnels(updated);
    if (newActive !== activeFunnel) {
      setActiveFunnel(newActive);
    }
  };

  /**
   * Update a funnel name
   * @param {number} idx - Funnel index
   * @param {string} name - New funnel name
   */
  const updateFunnelName = (idx, name) => {
    updateFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, name } : { ...f })));
  };

  /**
   * Update funnel type
   * @param {number} idx - Funnel index
   * @param {'S'|'NS'} funnelType - New funnel type
   */
  const updateFunnelType = (idx, funnelType) => {
    updateFunnels(safeFunnels.map((f, i) => (i === idx ? { ...f, funnel_type: funnelType } : { ...f })));
  };

  /**
   * Update funnel steps with UI format steps
   * @param {number} funnelIdx - Funnel index
   * @param {Array} uiSteps - Steps in UI format
   */
  const updateFunnelSteps = (funnelIdx, uiSteps) => {
    const apiSteps = uiSteps.map(convertUIToAPIFormat);
    const updated = safeFunnels.map((f, i) =>
      i === funnelIdx ? { ...f, steps: apiSteps } : { ...f }
    );
    updateFunnels(updated);
  };

  /**
   * Get current funnel steps in UI format
   * @param {number} funnelIdx - Funnel index
   * @returns {Array} Steps in UI format
   */
  const getFunnelUISteps = (funnelIdx) => {
    const funnel = safeFunnels[funnelIdx];
    if (!funnel || !funnel.steps) return [];
    return funnel.steps.map(convertStepToUIFormat);
  };

  /**
   * Add a step to the current funnel
   */
  const addStep = () => {
    // Safety check: ensure there's at least one funnel and activeFunnel is valid
    if (!safeFunnels.length || activeFunnel >= safeFunnels.length) {
      return;
    }

    const currentUISteps = getFunnelUISteps(activeFunnel);
    const newUISteps = [...currentUISteps, defaultStep()];
    updateFunnelSteps(activeFunnel, newUISteps);
  };

  /**
   * Remove a step from the current funnel
   * @param {number} stepIdx - Step index to remove
   */
  const removeStep = (stepIdx) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const newUISteps = currentUISteps.filter((_, i) => i !== stepIdx);
    updateFunnelSteps(activeFunnel, newUISteps);
  };

  /**
   * Update a step in current funnel
   * @param {number} stepIdx - Step index
   * @param {Object} updatedUIStep - Updated step in UI format
   */
  const updateStep = (stepIdx, updatedUIStep) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const newUISteps = currentUISteps.map((step, i) => 
      i === stepIdx ? updatedUIStep : step
    );
    updateFunnelSteps(activeFunnel, newUISteps);
  };

  /**
   * Change event for a step
   * @param {number} stepIdx - Step index
   * @param {string} eventName - New event name
   */
  const changeStepEvent = (stepIdx, eventName) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const updatedStep = { ...currentUISteps[stepIdx], eventName };
    updateStep(stepIdx, updatedStep);
  };

  /**
   * Add parameter to a step
   * @param {number} stepIdx - Step index
   */
  const addStepParam = (stepIdx) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const step = currentUISteps[stepIdx];
    const updatedStep = {
      ...step,
      params: [...(step.params || []), { paramName: '', condition: 'em', value: '' }]
    };
    updateStep(stepIdx, updatedStep);
  };

  /**
   * Remove parameter from a step
   * @param {number} stepIdx - Step index
   * @param {number} paramIdx - Parameter index
   */
  const removeStepParam = (stepIdx, paramIdx) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const step = currentUISteps[stepIdx];
    const updatedStep = {
      ...step,
      params: (step.params || []).filter((_, i) => i !== paramIdx)
    };
    updateStep(stepIdx, updatedStep);
  };

  /**
   * Change parameter in a step
   * @param {number} stepIdx - Step index
   * @param {number} paramIdx - Parameter index
   * @param {string} field - Field to change
   * @param {string} value - New value
   */
  const changeStepParam = (stepIdx, paramIdx, field, value) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const step = currentUISteps[stepIdx];
    const updatedStep = {
      ...step,
      params: (step.params || []).map((param, i) =>
        i === paramIdx ? { ...param, [field]: value } : param
      )
    };
    updateStep(stepIdx, updatedStep);
    
    // Fetch values if param name changed
    if (field === 'paramName' && value) {
      getEpValues(value);
    }
  };

  /**
   * Copy step as next step
   * @param {number} stepIdx - Step index to copy
   */
  const copyStep = (stepIdx) => {
    const currentUISteps = getFunnelUISteps(activeFunnel);
    const stepToCopy = currentUISteps[stepIdx];
    const copiedStep = { ...JSON.parse(JSON.stringify(stepToCopy)), uid: makeUid() };
    const newUISteps = [
      ...currentUISteps.slice(0, stepIdx + 1),
      copiedStep,
      ...currentUISteps.slice(stepIdx + 1)
    ];
    updateFunnelSteps(activeFunnel, newUISteps);
  };

  /**
   * Handle drag start for step reordering
   * @param {number} stepIdx - Step index being dragged
   * @param {DragEvent} e - Drag event
   */
  const handleDragStart = (stepIdx, e) => {
    setDraggedStepIndex(stepIdx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(stepIdx));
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

    const currentUISteps = getFunnelUISteps(activeFunnel);
    const newUISteps = [...currentUISteps];
    const draggedStep = newUISteps[draggedStepIndex];
    
    // Remove the dragged step from its original position
    newUISteps.splice(draggedStepIndex, 1);
    
    // Insert the dragged step at the new position
    newUISteps.splice(dropStepIdx, 0, draggedStep);
    
    updateFunnelSteps(activeFunnel, newUISteps);
    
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
   * Reload events from API - now using filters from Redux
   */
  const reloadEvents = async () => {
    // Events are now loaded from Redux filters, no need for separate API call
    setEventLoading(false);
  };

  useEffect(() => {
    reloadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.app]);

  // Ensure events are loaded when component mounts with existing funnel data
  useEffect(() => {
    if (formData.app?.id && eventOptionsFormatted.length === 0 && !eventLoading) {
      reloadEvents();
    }
  }, [formData.app?.id, eventOptionsFormatted.length, eventLoading]);

  // Add fallback for funnels - use local state
  const safeFunnels = localFunnels || [];

  // In Add Mode, ensure we have a new funnel and set it as active
  useEffect(() => {
    if (isAddMode && updateFunnels) {
      // Filter out existing funnels (those with id) and ensure we have at least one new funnel
      const newFunnels = safeFunnels.filter((funnel) => !funnel.id);
      if (newFunnels.length === 0) {
        updateFunnels([defaultFunnel(0)]);
        setActiveFunnel(0);
      } else {
        // Set the first new funnel as active only if no active funnel is set
        const firstNewFunnelIndex = safeFunnels.findIndex((funnel) => !funnel.id);
        if (firstNewFunnelIndex !== -1 && activeFunnel < 0) {
          setActiveFunnel(firstNewFunnelIndex);
        }
      }
    }
  }, [isAddMode, updateFunnels]); // Removed safeFunnels dependency to prevent unwanted re-runs
  useEffect(() => {
    if (isAddMode && setFunnels) {
      // Filter out existing funnels (those with id) and ensure we have at least one new funnel
      const newFunnels = safeFunnels.filter((funnel) => !funnel.id);
      if (newFunnels.length === 0) {
        setFunnels([defaultFunnel(0)]);
        setActiveFunnel(0);
      } else {
        // Set the first new funnel as active only if no active funnel is set
        const firstNewFunnelIndex = safeFunnels.findIndex((funnel) => !funnel.id);
        if (firstNewFunnelIndex !== -1 && activeFunnel < 0) {
          setActiveFunnel(firstNewFunnelIndex);
        }
      }
    }
  }, [isAddMode, setFunnels]); // Removed safeFunnels dependency to prevent unwanted re-runs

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
                {editingTab === idx ? (
                  <InputText
                    value={funnel.name || `Funnel ${idx + 1}`}
                    onChange={(e) => updateFunnelName(idx, e.target.value)}
                    onBlur={handleEditTabBlur}
                    onKeyDown={handleEditTabKeyDown}
                    className={`${tabClassName} cursor-text`}
                    style={{ 
                      minWidth: 60, 
                      height: 24, 
                      lineHeight: "24px", 
                      padding: 0, 
                      margin: 0,
                      color: isActive ? "white" : "inherit",
                      border: "none",
                      outline: "none",
                      boxShadow: "none",
                      backgroundColor: "transparent"
                    }}
                    autoFocus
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
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleEditTab(idx);
                    }}
                  >
                    {funnel.name || `Funnel ${idx + 1}`}
                  </span>
                )}
                {/* Edit icon for tab name */}
                {isActive && editingTab !== idx && (
                  <span
                    className="ml-1 cursor-pointer text-white hover:text-gray-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditTab(idx);
                    }}
                    title="Edit funnel name"
                  >
                    <i className="pi pi-pencil text-xs" />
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

      {/* Steps for Active Funnel - Direct UI Implementation */}
      {safeFunnels.length > 0 && (
        <div className="w-full relative">
          {/* Left rail (xám, mảnh) */}
          <div className="hidden sm:block absolute left-0 top-1 bottom-0 w-6 sm:w-8">
            <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 border-l border-gray-300 border-dashed" />
          </div>

          <div className="ml-0 sm:ml-8 space-y-3 max-w-full lg:max-w-[760px] pr-2">
            {getFunnelUISteps(activeFunnel).map((step, stepIndex) => {
              const paramCount = (step.params || []).length;
              const isDragging = draggedStepIndex === stepIndex;
              const isOver = dragOverStepIndex === stepIndex && draggedStepIndex !== null && !isDragging;
              
              return (
                <div
                  key={step.uid || stepIndex}
                  className={`relative transition-all duration-150 ${isOver ? 'ring-1 ring-gray-300 rounded-xl' : ''} ${isDragging ? 'opacity-90' : ''}`}
                  onDragOver={(e) => handleDragOver(stepIndex, e)}
                  onDrop={(e) => handleDrop(stepIndex, e)}
                >
                  {/* index bubble (drag handle visual) */}
                  <div className="hidden sm:flex absolute left-[-24px] sm:left-[-28px] top-1 w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-white border border-gray-400 text-gray-800 items-center justify-center text-[10px] sm:text-[11px] font-semibold cursor-grab active:cursor-grabbing select-none" 
                    draggable 
                    onDragStart={(e) => handleDragStart(stepIndex, e)} 
                    onDragEnd={handleDragEnd}
                  >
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
                        onDragStart={(e) => handleDragStart(stepIndex, e)}
                        onDragEnd={handleDragEnd}
                      >
                        <i className="pi pi-bars" />
                      </span>

                      <button
                        type="button"
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                        title="Duplicate"
                        onClick={() => copyStep(stepIndex)}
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
                      {/* Event select */}
                      <div className="mb-3">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Event</label>
                        <SingleSelectPicker
                          options={eventOptionsFormatted}
                          value={step.eventName || ""}
                          onChange={(v) => changeStepEvent(stepIndex, v)}
                          placeholder="Select an Event"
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
                                    onChange={(v) => changeStepParam(stepIndex, pIdx, 'paramName', v)}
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
                                    onChange={(v) => changeStepParam(stepIndex, pIdx, 'condition', v)}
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
                                      onChange={(v) => changeStepParam(stepIndex, pIdx, 'value', v)}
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
                                      onChange={(e) => changeStepParam(stepIndex, pIdx, 'value', e.target.value)}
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
                                  onClick={() => removeStepParam(stepIndex, pIdx)}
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
                          onClick={() => addStepParam(stepIndex)}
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
          </div>
        </div>
      )}
    </div>
  );
};

export default AbTestFunnelForm;