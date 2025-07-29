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
    return custom_events.concat(events)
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
    <div>
      <div className="w-[50%] p-2 rounded">
        Metric
        <MyMultipleSelector
          options={eventOptions}
          value={selectedMetric_}
          onChange={onSelectMetric}
          groupBy="group"
        />
      </div>
      <div>

        {selectedParams_.length > 0 && (
          <div className="pl-6 border-l-2 border-gray-200 space-y-3 mb-4">
            {selectedParams_.map((param, paramIndex) => (
              <div key={paramIndex} className="relative p-2 bg-gradient-to-r from-blue-100 to-blue-50 rounded-xl flex gap-2">
                {/* <InsetSpinner loading={fetchingEpValues} /> */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                  <div className={`w-[250px] `}>
                    <MyMultipleSelector
                      options={eventParamOptions}
                      value={param.paramName}
                      onChange={(e) => {
                        handleParamChange(paramIndex, 'paramName', e)
                        getEpValues(e)
                      }}
                      groupBy="group"
                    />
                  </div>
                  <Dropdown
                    value={param.condition}
                    options={conditionOptions}
                    onChange={(e) => handleParamChange(paramIndex, 'condition', e.value)}
                    placeholder="Condition"
                  />
                  {
                    (epValues[param.paramName] || []).length > 0 && param.condition != "ioo" ?
                      <MyMultipleSelector
                        value={param.value}
                        options={epValues[param.paramName].map(item => ({ label: item, value: item }))}
                        onChange={(e) => handleParamChange(paramIndex, 'value', e)}
                        showCheviron={false}
                      />
                      : <InputText
                        value={param.value}
                        onChange={(e) => handleParamChange(paramIndex, 'value', e.target.value)}
                        placeholder="Value"
                        className='h-[41px]'
                      />
                  }
                </div>
                <Button
                  label=""
                  icon="pi pi-trash"
                  className="p-button-text p-button-danger p-button-sm"
                  onClick={() => removeParam(paramIndex)}
                />
              </div>
            ))}
          </div>
        )}
        <Button
          label="Add event parameter"
          icon="pi pi-plus-circle"
          outlined
          onClick={addParam}
        />
      </div>

      <div className="h-[135px] w-[900px]"></div>
      <div className="flex w-full justify-end gap-4">
        {/* <Button
          label="Cancel"
          outlined
        /> */}
        <Button
          label="Save"
          icon="pi pi-check"
          onClick={saveSteps}
        />
      </div>
    </div>
  )
}

export default DTParamSelector