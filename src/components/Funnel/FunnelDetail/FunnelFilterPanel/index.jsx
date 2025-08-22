import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import InsetSpinner from '../../../InsetSpinner';
import MyMultipleSelector from '../../../Common/MyMultipleSelector';
import SteppedEventParamSelector from '../../../Common/SteppedEventParamSelector';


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

const funnelTypeOptions = [
  { label: 'Sequential', value: 'sequential' },
  { label: 'Non-sequential', value: 'non_sequential' },
]


// --- MAIN COMPONENT ---
const FunnelFilterPanel = ({ ticketDetail, callbackUpdate, filters }) => {
  const stepEditorRef = useRef(null)
  const ticketFilters = useMemo(() => ticketDetail?.filters || {}, [ticketDetail?.filters])

  useEffect(() => {
    const steps = []
    try {
      for (const event of (ticketFilters.event || "").split(',').filter(x => x != "")) {
        steps.push({
          "eventName": event,
          "params": []
        })
      }
      for (const ep of (ticketFilters.event_param || "").split(';').filter(x => x != "")) {
        const [index1, epName, epCond, epVal] = ep.split(":")
        steps[index1 - 1].params.push({
          "paramName": epName,
          "condition": epCond,
          "value": epVal
        })
      }
    }
    catch (error) {
      // setError(error);
      console.error("Error setting steps:", error);
    }

    setSteps(steps)
    setFunnelType(ticketFilters.funnel_type)
  }, [ticketFilters]);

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
  const [funnelType, setFunnelType] = useState(null);
  const [newFunnelType, setNewFunnelType] = useState(null);

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name }));
    return events.concat(custom_events)
  }, [filters]);

  const eventParamOptions = useCallback((eventId) => {
    const events = (filters.event_params || [])
      .filter(item => item.event_name == eventId)
      .map(item => ({ value: item.event_params_key, label: item.event_params_key }));
    return events
  }, [filters]);



  const saveSteps = () => {
    const steps = stepEditorRef.current.getSteps();
    setSteps(steps)
    const eventParams = []
    for (let index = 0; index < steps.length; index++) {
      const step = steps[index];
      for (const eventParam of step.params) {
        const encodedParam = `${index + 1}:${eventParam.paramName}:${eventParam.condition}:${eventParam.value}`
        eventParams.push(encodedParam)
      }
    }
    const data = {
      event: steps.map(item => (item.eventName)).join(","),
      event_param: eventParams.join(";"),
      funnel_type: newFunnelType || funnelType || "sequential"
    }
    callbackUpdate(data)
    setFunnelType(newFunnelType || funnelType)
    setNewFunnelType(null)
    setIsEditingSteps(null)
  }

  const cancelStepsSave = () => {
    setSteps(isEditingSteps)
    setNewFunnelType(null)
    setIsEditingSteps(null)
  }

  useEffect(() => {
    if (isEditingSteps) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }

    // Cleanup function: remove the class when the component unmounts
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isEditingSteps]); // Effect runs whenever isEditingSteps changes

  const stepEditor = (
    // This is the full-screen backdrop.
    // We transition its opacity and use `pointer-events` to make it non-interactive when hidden.
    <div
      className={`
      fixed inset-0 z-50  bg-gray-900/50 
      transition-opacity duration-300
      ${isEditingSteps ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
    `}
    >
      <div className='absolute inset-0' onClick={cancelStepsSave}></div>
      {/* This is the sliding panel itself. */}
      <div
        className={`
        relative w-3/7 h-screen overflow-auto bg-white shadow-lg border border-gray-100 p-6
        transition-transform duration-300 ease-in-out
        ${isEditingSteps ? 'transform-none' : '-translate-x-full'}
      `}
      >

        <div className="font-sans w-full px-5 ">

          <div className='z-2 flex mb-6 bg-white rounded-xl p-2 justify-between shadow fixed top-0 left-0 right-0 w-3/7 '>
            <div>
              <span className="font-semibold text-gray-700">Funnel type {' '}</span>
              <Dropdown
                value={newFunnelType || funnelType}
                options={funnelTypeOptions}
                onChange={(e) => setNewFunnelType(e.value)}
                placeholder="Funnel type"
                className='w-auto '
              />
            </div>
            <div className='ml-auto'>
              <Button
                label="Save"
                icon="pi pi-check"
                // className="p-button-outlined"
                onClick={saveSteps}
              />
            </div>
          </div>

          <SteppedEventParamSelector
            steps_={steps}
            projectId={ticketDetail?.project?.id}
            ref={stepEditorRef}
          />
        </div>
      </div>
    </div >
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
    <div className={``}>
      {stepEditor}
      <div className="relative rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-6 transition-all duration-300 hover:shadow-2xl">
        <div className="p-4 md:p-6 font-sans w-full max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Funnel Exploration</h1>
          </div>

          <div className='flex mb-6 gap-4 bg-white rounded-xl p-2 justify-between items-center shadow'>
            {/* <Dropdown
              value={funnelType}
              options={funnelTypeOptions}
              onChange={(e) => setFunnelType(e.value)}
              placeholder="Funnel type"
              className='w-[130px]'
            /> */}
            <span className='font-semibold text-gray-600'>
              {funnelTypeOptions.filter(x => x.value == funnelType)[0]?.label} funnel
            </span>
            <Button
              disabled={isEditingSteps}
              label="Step editor"
              outlined={!isEditingSteps}
              icon="pi pi-pencil"
              onClick={() => setIsEditingSteps(steps)} // save steps for cancelling
            />
          </div>
          {renderSteps()}

          {/* {isEditingSteps ? renderEditSteps : renderSteps()} */}
        </div>
      </div>
    </div>
  );
};

export default FunnelFilterPanel;
