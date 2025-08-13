import { useState, useEffect, useMemo, useCallback } from "react"
import { useSelector } from "react-redux"
import MyMultipleSelector from "../../../../Common/MyMultipleSelector"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"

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


function DTParamSelector({ selectedMetric, selectedParams, callbackUpdate, projectId }) {
  const [selectedMetric_, setSelectedMetric_] = useState(selectedMetric)
  const [selectedParams_, setSelectedParams_] = useState([])

  useEffect(() => {
    setSelectedMetric_(selectedMetric)

    const params = []
    try {
      for (const ep of (selectedParams || "").split(';').filter(x => x != "")) {
        const [epName, epCond, epVal] = ep.split(":")
        params.push({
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
    // console.log(steps);

    setSelectedParams_(params)
  }, [selectedMetric, selectedParams]);


  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters
  const [epValues, setEpValues] = useState({})
  const [fetchingEpValues, setFetchingEpValues] = useState(false)

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name, group: "Default Events" }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name, group: "Custom Events" }));
    return events.concat(custom_events)
  }, [filters]);

  const eventParamOptions = useMemo(() => {
    const ep = (filters.event_params || [])
      .filter(item => item.event_name == selectedMetric_)
      .map(item => ({ value: "ep_" + item.event_params_key, label: "ep_" + item.event_params_key, group: "Event params" }));
    const up = (filters.user_props || [])
      .map(item => ({ value: "up_" + item, label: "up_" + item, group: "User properties" }));
    return ep.concat(up)
  }, [filters, selectedMetric_]);


  // --- PARAM HANDLERS ---
  const addParam = () => {
    setSelectedParams_(
      [
        ...selectedParams_,
        {
          paramName: '', condition: 'em', value: ''
        }
      ]
    )
  };

  const removeParam = (paramId) => {
    setSelectedParams_(
      selectedParams_.filter((param, paramIndex) => paramIndex !== paramId)
    )
  };

  const handleParamChange = (paramId, field, value) => {
    setSelectedParams_(
      selectedParams_.map((param, paramIndex) =>
        paramIndex === paramId ? { ...param, [field]: value } : param
      )
    );
  };


  const saveSteps = () => {
    const eventParams = []

    for (const eventParam of selectedParams_) {
      const encodedParam = `${eventParam.paramName}:${eventParam.condition}:${eventParam.value}`
      eventParams.push(encodedParam)
    }

    const data = {
      event: selectedMetric_,
      event_param: eventParams.join(";"),
    }
    callbackUpdate(data)
    // setIsEditingSteps(null)
  }


  const getEpValues = async (epKey, setFetching=true) => {
    if (Object.keys(epValues).includes(epKey)) return
    if (!epKey) return
    if (epKey.startsWith("up_")) return

    try {
      if (setFetching) setFetchingEpValues(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/filters/ep-values`;
      url_builder += `?project_id=${projectId}`
      url_builder += `&ep_key=${epKey.slice(3)}`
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
        // setError(data);
      }
    } catch (error) {
      // setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      if (setFetching) setFetchingEpValues(false);
    }
  }
  useEffect(() => {
    setFetchingEpValues(true);
    for (const ep of (selectedParams || "").split(';').filter(x => x != "")) {
      const [epName, epCond, epVal] = ep.split(":")
      // expect epName to start with "ep_"
      getEpValues(epName, false)
    }
    // setFetchingEpValues(false);
  }, []);

  const onSelectMetric = (e) => {
    setSelectedMetric_(e)
    setSelectedParams_([])
  }

  return (
    <div className="space-y-6">
      {/* Metric Selection */}
      <div className="bg-gray-50 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <i className="pi pi-chart-bar text-blue-600"></i>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Select Event</h3>
        </div>
        <div className="w-full max-w-md">
          <MyMultipleSelector
            options={eventOptions}
            value={selectedMetric_}
            onChange={onSelectMetric}
            groupBy="group"
            placeholder="Choose an event..."
            pt={{
              root: { className: "border-gray-200 hover:border-blue-400 transition-colors duration-200" }
            }}
          />
        </div>
      </div>

      {/* Event Parameters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <i className="pi pi-filter text-green-600"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Event Parameters</h3>
          </div>
          <Button
            label="Add Parameter Filter"
            icon="pi pi-plus"
            outlined
            size="small"
            className="text-blue-600 border-blue-300 hover:bg-blue-50 transition-all duration-200"
            onClick={addParam}
          />
        </div>

        {selectedParams_.length > 0 && (
          <div className="space-y-3">
            {selectedParams_.map((param, paramIndex) => (
              <div key={paramIndex} className="parameter-item bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center gap-3">
                  {/* Parameter Name */}
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Parameter</label>
                    <MyMultipleSelector
                      options={eventParamOptions}
                      value={param.paramName}
                      onChange={(e) => {
                        handleParamChange(paramIndex, 'paramName', e)
                        getEpValues(e)
                      }}
                      groupBy="group"
                      placeholder="Select parameter..."
                      className="w-full"
                    />
                  </div>
                  
                  {/* Condition */}
                  <div className="w-40">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Condition</label>
                    <Dropdown
                      value={param.condition}
                      options={conditionOptions}
                      onChange={(e) => handleParamChange(paramIndex, 'condition', e.value)}
                      placeholder="Condition"
                      className="w-full"
                      pt={{
                        root: { className: "border-gray-200" },
                        trigger: { className: "p-2" }
                      }}
                    />
                  </div>
                  
                  {/* Value */}
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Value</label>
                    {(epValues[param.paramName] || []).length > 0 && param.condition !== "ioo" ? (
                      <MyMultipleSelector
                        value={param.value}
                        options={epValues[param.paramName].map(item => ({ label: item, value: item }))}
                        onChange={(e) => handleParamChange(paramIndex, 'value', e)}
                        showCheviron={false}
                        placeholder="Select value..."
                        className="w-full"
                      />
                    ) : (
                      <InputText
                        value={param.value}
                        onChange={(e) => handleParamChange(paramIndex, 'value', e.target.value)}
                        placeholder="Enter value..."
                        className="w-full p-2 border-gray-200"
                      />
                    )}
                  </div>
                  
                  {/* Remove Button */}
                  <div className="flex-shrink-0">
                    <Button
                      icon="pi pi-trash"
                      outlined
                      severity="danger"
                      size="small"
                      className="mt-6 text-red-500 border-red-300 hover:bg-red-50"
                      onClick={() => removeParam(paramIndex)}
                      tooltip="Remove parameter"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedParams_.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <i className="pi pi-info-circle text-2xl mb-2 block"></i>
            <p>No parameter filters added yet.</p>
            <p className="text-sm">Click "Add Parameter Filter" to add filters for your event.</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
        <Button
          label="Save Configuration"
          icon="pi pi-check"
          className="bg-blue-600 hover:bg-blue-700 border-blue-600 px-6 py-2 transition-all duration-200"
          onClick={saveSteps}
        />
      </div>
    </div>
  )
}

export default DTParamSelector