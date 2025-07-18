import { useState, useMemo, useCallback, useEffect } from 'react';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { set } from 'date-fns';


const conditionOptions = [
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
];

const funnelTypeOptions = [
  { label: 'Direct', value: 'direct' },
  { label: 'Indirect', value: 'indirect' },
]


// --- MAIN COMPONENT ---
const FunnelFilterPanel = ({ filters, filtersLoaded, localKey, callback }) => {
  const savedValues = JSON.parse(
    localStorage.getItem(localKey.filterValue)
  );
  useEffect(() => {
    setSteps(savedValues?.steps || [])
    setFunnelType(savedValues?.funnelType || funnelTypeOptions[0].value)
  }, [filtersLoaded]);

  const [isEditingSteps, setIsEditingSteps] = useState(false)

  const [steps, setSteps] = useState([
    // {
    //   "eventName": "FTUE_game_start_R4",
    //   "params": [
    //     {
    //       "paramName": "ga_session_id",
    //       "condition": "em",
    //       "value": "11"
    //     },
    //   ]
    // },
  ]);
  const [funnelType, setFunnelType] = useState(funnelTypeOptions[0].value);

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name }));
    return custom_events.concat(events)
  }, [filters]);

  const eventParamOptions = useCallback((eventId) => {
    const events = (filters.event_params || [])
      .filter(item => item.event_name == eventId)
      .map(item => ({ value: item.event_params_key, label: item.event_params_key }));
    return events
  }, [filters]);

  // --- STEP HANDLERS ---
  const addStep = () => {
    if (steps.length < 10) {
      setSteps([...steps, { eventName: '', params: [] }]);
    }
  };

  const removeStep = (stepId) => {
    setSteps(steps.filter((step, stepIndex) => stepIndex !== stepId));
  };

  const handleStepEventChange = (stepId, newEventName) => {
    setSteps(steps.map((step, stepIndex) =>
      stepIndex === stepId ? { ...step, eventName: newEventName } : step
    ));
  };

  // --- PARAM HANDLERS ---
  const addParam = (stepId) => {
    setSteps(steps.map((step, stepIndex) => {
      if (stepIndex === stepId) {
        const newParam = { paramName: '', condition: 'em', value: '' };
        return { ...step, params: [...step.params, newParam] };
      }
      return step;
    }));
  };

  const removeParam = (stepId, paramId) => {
    setSteps(steps.map((step, stepIndex) => {
      if (stepIndex === stepId) {
        return { ...step, params: step.params.filter((param, paramIndex) => paramIndex !== paramId) };
      }
      return step;
    }));
  };

  const handleParamChange = (stepId, paramId, field, value) => {
    setSteps(steps.map((step, stepIndex) => {
      if (stepIndex === stepId) {
        const updatedParams = step.params.map((param, paramIndex) =>
          paramIndex === paramId ? { ...param, [field]: value } : param
        );
        return { ...step, params: updatedParams };
      }
      return step;
    }));
  };


  const filterData = () => {
    const ticket = {
      ...savedValues,
      steps: steps,
      funnelType: funnelType,
    }

    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedValues &&
        JSON.stringify(savedValues[key]) != JSON.stringify(value)
      ) {
        change = true
      }
    })

    if (!change && savedValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL"
      }
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK"
    }
  }
  const saveSteps = () => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket))
    const params = new URLSearchParams(window.location.search);
    params.set(localKey.filterValue, JSON.stringify(data.ticket));
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
  }

  const renderEditSteps = (
    <>
      <div className="space-y-4">
        {steps.map((step, stepIndex) => (
          <div key={stepIndex} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center">
                <span className="flex items-center justify-center bg-blue-500 text-white rounded-full h-8 w-8 text-sm font-bold mr-3">{stepIndex + 1}</span>
                <h2 className="text-lg font-semibold text-gray-700">Step {stepIndex + 1}</h2>
              </div>
              {steps.length > 1 && (
                <Button
                  icon="pi pi-times"
                  className="p-button-rounded p-button-text p-button-danger"
                  aria-label="Remove Step"
                  tooltip="Remove this step"
                  onClick={() => removeStep(stepIndex)}
                />
              )}
            </div>

            {/* Event Selector */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-1">Event</label>
              <Dropdown
                filter
                value={step.eventName}
                options={eventOptions}
                onChange={(e) => handleStepEventChange(stepIndex, e.value)}
                placeholder="Select an Event"
                className="w-full"
                virtualScrollerOptions={{ itemSize: 43 }}
              />
            </div>

            {/* Parameters Section */}
            {step.params.length > 0 && (
              <div className="pl-6 border-l-2 border-gray-200 space-y-3">
                {step.params.map((param, paramIndex) => (
                  <div key={paramIndex} className="p-3 bg-gray-50 rounded-md">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                      <Dropdown
                        value={param.paramName}
                        options={eventParamOptions(step.eventName)}
                        onChange={(e) => handleParamChange(stepIndex, paramIndex, 'paramName', e.value)}
                        placeholder="Parameter"
                      />
                      <Dropdown
                        value={param.condition}
                        options={conditionOptions}
                        onChange={(e) => handleParamChange(stepIndex, paramIndex, 'condition', e.value)}
                        placeholder="Condition"
                      />
                      <InputText
                        value={param.value}
                        onChange={(e) => handleParamChange(stepIndex, paramIndex, 'value', e.target.value)}
                        placeholder="Value"
                      />
                    </div>
                    <div className="flex justify-end mt-2">
                      <Button
                        label="Remove"
                        icon="pi pi-trash"
                        className="p-button-text p-button-danger p-button-sm"
                        onClick={() => removeParam(stepIndex, paramIndex)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Parameter Button */}
            <div className="mt-4 pl-6">
              <Button
                label="Add event parameter"
                icon="pi pi-plus-circle"
                className="p-button-text p-button-info"
                onClick={() => addParam(stepIndex)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add Step Button */}
      {steps.length < 10 && (
        <div className="mt-6">
          <Button
            label="Add Step"
            icon="pi pi-plus"
            className="w-full p-button-secondary p-button-outlined"
            onClick={addStep}
          />
        </div>
      )}
      <div className='flex justify-end mt-4 gap-2'>
        <Button
          label="Save"
          icon="pi pi-check"
          className="p-button-outlined"
          onClick={() => setIsEditingSteps(false)}
        />
      </div>

      {/* For Debugging: Display current state */}
      {/* <div className="mt-8 p-4 bg-gray-800 text-white rounded-lg">
        <h3 className="font-bold mb-2">Current Filter State (for API)</h3>
        <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(steps, null, 2)}</pre>
      </div> */}
    </>
  )

  const renderSteps = () => {
    return (
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Funnel Steps</h2>
        {steps.length == 0 ? "No steps" : null}
        <div className="space-y-4">
          {steps.map((step, stepIndex) => (
            <div
              key={stepIndex}
              className="p-2 bg-gray-50 rounded-lg border border-gray-200 shadow-sm"
            >
              {/* Step Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center bg-blue-500 text-white rounded-full h-8 w-8 text-sm font-bold">
                    {stepIndex + 1}
                  </span>
                  <h3 className="text-md font-semibold text-gray-700">
                    {eventOptions.find((e) => e.value === step.eventName)?.label || "Unnamed Step"}
                  </h3>
                </div>
              </div>

              {/* Parameter Summary */}
              {(() => {
                if (!step.params.length) {
                  return <div className="text-sm text-gray-500 italic pl-6">No parameters added</div>;
                }
                const paramSummaries = step.params.map((param, paramIndex) => {
                  if (!param.paramName || !param.value) return null;
                  return (
                    <div
                      key={paramIndex}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <span className="font-medium text-gray-800">
                        {eventParamOptions(step.eventName).find((p) => p.value === param.paramName)?.label || "Param"}
                      </span>
                      <span className="text-gray-500">{conditionOptions.find((c) => c.value === param.condition)?.label}</span>
                      <span className="text-gray-800 font-medium">{param.value}</span>
                    </div>
                  );
                });
                const hasParams = paramSummaries.some(Boolean);
                return hasParams ? (
                  <div className="pl-6 border-l-2 border-gray-300 space-y-2">
                    {paramSummaries}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 italic pl-6">No parameters added</div>
                );
              })()}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 font-sans w-full max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Funnel Exploration</h1>
      </div>

      <div className='flex mb-6 gap-4 bg-white rounded-xl p-2 justify-between shadow'>
        <Dropdown
          value={funnelType}
          options={funnelTypeOptions}
          onChange={(e) => setFunnelType(e.value)}
          placeholder="Funnel type"
          className='w-[130px]'
        />
        <Button
          disabled={isEditingSteps}
          label="Step editor"
          outlined={!isEditingSteps}
          icon="pi pi-pencil"
          onClick={() => setIsEditingSteps(!isEditingSteps)}
        />
        <Button
          label="More filter"
          outlined
          icon="pi pi-filter"
          onClick={() => { saveSteps(); callback({ status: "MORE_FILTERS" }) }}
        />
        <Button
          label="Refresh"
          outlined
          icon="pi pi-refresh"
          onClick={() => { saveSteps(); callback({ status: "PANEL_REFRESH" }) }}
        />
      </div>

      {isEditingSteps ? renderEditSteps : renderSteps()}
    </div>
  );
};

export default FunnelFilterPanel;
