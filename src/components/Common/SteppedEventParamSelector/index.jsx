import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import MyMultipleSelector from "../MyMultipleSelector";
import { InputText } from "primereact/inputtext";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { useSelector } from "react-redux";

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
  { label: 'is one of', value: 'ioo' }, // value is multiple selection
];

const SteppedEventParamSelector = forwardRef(({ steps_, projectId }, ref) => {
  const filters = useSelector((state) => state.filter.filters) || {}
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
  useImperativeHandle(ref, () => ({
    // This function can be called by the parent
    getSteps: () => {
      return steps;
    },
    // You could expose other functions too
    reset: () => {
      setSteps([]);
    }
  }));
  const [epValues, setEpValues] = useState({})
  const [fetchingEpValues, setFetchingEpValues] = useState(false)

  useEffect(() => {
    setSteps(steps_ || []);
    // get all unique paramName from steps
    const uniqueParams = new Set();
    steps_.forEach(step => {
      step.params.forEach(param => {
        uniqueParams.add(param.paramName);
      });
    });
    // fetch values for each unique paramName
    uniqueParams.forEach(paramName => {
      getEpValues(paramName);
    });
  }, [steps_]);


  const getEpValues = async (epKey) => {
    if (Object.keys(epValues).includes(epKey)) return

    try {
      setFetchingEpValues(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/filters/ep-values`;
      url_builder += `?project_id=${projectId}`
      url_builder += `&ep_key=${epKey}`
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setEpValues(prevEpValues => ({
          ...prevEpValues,
          [epKey]: data
        }));
      } else {
        throw new Error(data);
      }
    } catch (error) {
      // setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingEpValues(false);
    }
  }

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name, group: "Default Event" }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name, group: "Custom Event" }));
    return events.concat(custom_events)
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

  return (
    <div className="font-sans w-full px-5">

      <div className="flex justify-between items-center mb-6 mt-16">
        <h1 className="text-2xl font-bold text-gray-800">Step editor</h1>
      </div>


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
              <MyMultipleSelector
                options={eventOptions}
                value={step.eventName}
                onChange={(e) => handleStepEventChange(stepIndex, e)}
                placeholder="Select an Event"
                groupBy="group"
              />
            </div>

            {/* Parameters Section */}
            {step.params.length > 0 && (
              <div className="pl-6 border-l-2 border-gray-200 space-y-3">
                {step.params.map((param, paramIndex) => (
                  <div key={paramIndex} className="w-full relative p-3 bg-gray-50 rounded-md flex gap-2">
                    {/* <InsetSpinner loading={fetchingEpValues} /> */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                      <MyMultipleSelector
                        options={eventParamOptions(step.eventName)}
                        value={param.paramName}
                        onChange={(e) => {
                          handleParamChange(stepIndex, paramIndex, 'paramName', e)
                          getEpValues(e)
                        }}
                        placeholder="Parameter"
                      />
                      <MyMultipleSelector
                        value={param.condition}
                        options={conditionOptions}
                        onChange={(e) => handleParamChange(stepIndex, paramIndex, 'condition', e)}
                        placeholder="Condition"
                      />
                      {
                        (epValues[param.paramName] || []).length > 0 && param.condition != "ioo" ?
                          <MyMultipleSelector
                            value={param.value}
                            options={epValues[param.paramName].map(item => ({ value: item, label: item }))}
                            onChange={(e) => handleParamChange(stepIndex, paramIndex, 'value', e)}
                            placeholder="Value"
                          /> :
                          <InputText
                            value={param.value}
                            onChange={(e) => handleParamChange(stepIndex, paramIndex, 'value', e.target.value)}
                            placeholder="Value"
                            className='h-[41px]'
                          />
                      }
                    </div>
                    <Button
                      label=""
                      icon="pi pi-trash"
                      className="p-button-text p-button-danger p-button-sm"
                      onClick={() => removeParam(stepIndex, paramIndex)}
                    />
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

      {/* {isEditingSteps ? renderEditSteps : renderSteps()} */}
    </div>
  );
})

export default SteppedEventParamSelector;