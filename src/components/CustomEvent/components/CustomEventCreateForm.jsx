import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { ProgressBar } from "primereact/progressbar";
import SqlPreview from "../../Common/SqlPreview";
import {
  fetchEventNames,
  fetchEventParameters,
  fetchParameterValues,
  createCustomEvent,
  validateSqlQuery,
} from "../api/customEventApi";
import {
  generateCustomEventSQL,
  buildTableId,
  validateSQLParams,
} from "../templates/sqlTemplates";
import { classNames } from "primereact/utils";
import useCustomEventDag from "../hooks/useCustomEventDag";
import {
  formatParamName,
  getAggregationOptions,
  validateCustomEventForm,
  generateParameterOptions,
  getMissingRequiredFields,
} from "../utils/customEventUtils";

const CustomEventCreateForm = ({ visible, onClose, onSubmit }) => {
  const selectedApp = useSelector((state) => state.game.selectedGame);

  // Use custom hook for DAG operations
  const { triggerDag } = useCustomEventDag();

  const [formData, setFormData] = useState({
    metricName: "",
    startDate: new Date(),
    aggregationMethod: "event_count", // Default to event_count
    eventName: null,
    eventParameters: [],
    eventParamValues: {}, // Always initialize as empty object
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState({ type: "", text: "" });
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");
  const [availableEvents, setAvailableEvents] = useState([]);
  const [availableParameters, setAvailableParameters] = useState([]);
  const [parameterValues, setParameterValues] = useState({}); // { paramName: [values] }
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingParameters, setLoadingParameters] = useState(false);
  const [allEventData, setAllEventData] = useState([]); // Store event params data for selected event
  const [validationState, setValidationState] = useState({
    isValidated: false,
    isValid: false,
    message: "",
  });
  const [validatingQuery, setValidatingQuery] = useState(false);
  const [validationTimeoutId, setValidationTimeoutId] = useState(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [sqlPreviewCollapsed, setSqlPreviewCollapsed] = useState(false);

  const toastRef = React.useRef(null);

  // Use custom hook for DAG operations (pass toast ref)
  const { triggerDag: triggerDagWithHook } = useCustomEventDag(toastRef);

  // Use utility functions
  const aggregationOptions = getAggregationOptions();

  // Fetch event names when component mounts or selectedGame changes
  useEffect(() => {
    const loadEventNames = async () => {
      if (!selectedApp?.firebase_app_id) {
        setAvailableEvents([]);
        setAvailableParameters([]);
        setParameterValues({});
        setAllEventData([]);
        return;
      }

      setLoadingEvents(true);
      try {
        const eventNames = await fetchEventNames(selectedApp.firebase_app_id);
        setAvailableEvents(eventNames);

        // Check if no events were returned
        if (!eventNames || eventNames.length === 0) {
          setErrors((prev) => ({
            ...prev,
            eventName:
              "No events found for this app. Please make sure the app has event data.",
          }));
        } else {
          // Clear any previous errors
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors.eventName;
            return newErrors;
          });
        }
      } catch (error) {
        setErrors((prev) => ({
          ...prev,
          eventName: `Failed to load events: ${error.message}. Please try again.`,
        }));
        setAvailableEvents([]);
      } finally {
        setLoadingEvents(false);
      }
    };

    loadEventNames();
  }, [selectedApp?.firebase_app_id]);

  // Fetch event parameters when event name changes
  useEffect(() => {
    const loadEventParameters = async () => {
      // Only fetch parameters if we have both a valid event name and firebase app id
      const hasValidEventName =
        formData.eventName &&
        formData.eventName !== null &&
        formData.eventName !== undefined &&
        formData.eventName !== "" &&
        typeof formData.eventName === "string" &&
        formData.eventName.trim().length > 0;

      const hasValidFirebaseAppId =
        selectedApp?.firebase_app_id &&
        selectedApp.firebase_app_id !== null &&
        selectedApp.firebase_app_id !== undefined &&
        selectedApp.firebase_app_id !== "";

      if (!hasValidEventName || !hasValidFirebaseAppId) {
        setAllEventData([]);
        setAvailableParameters([]);
        setParameterValues({});
        return;
      }

      setLoadingParameters(true);
      try {
        const eventParams = await fetchEventParameters(
          selectedApp.firebase_app_id,
          formData.eventName
        );
        setAllEventData(eventParams);

        // Convert the eventParams to the format expected by the rest of the component
        const eventData = eventParams.map((param) => ({
          firebase_app_id: selectedApp.firebase_app_id,
          event_name: formData.eventName,
          event_params_key: param.value,
          event_params_value: "", // This will be populated when we fetch parameter values
        }));

        // Extract unique parameter keys and sort alphabetically
        const uniqueParams = [
          ...new Set(eventParams.map((param) => param.value)),
        ];
        const paramOptions = uniqueParams
          .sort((a, b) => a.localeCompare(b)) // Sort alphabetically
          .map((paramKey) => ({
            label: paramKey,
            value: paramKey,
          }));
        setAvailableParameters(paramOptions);

        // For each parameter, we'll fetch values when the user selects it
        // Initialize empty parameter values
        const paramValueMap = {};
        uniqueParams.forEach((paramKey) => {
          paramValueMap[paramKey] = [];
        });
        setParameterValues(paramValueMap);

        // Initialize eventParamValues with empty arrays for each parameter
        const initialParamValues = {};
        uniqueParams.forEach((paramKey) => {
          initialParamValues[paramKey] = [];
        });

        // Update form data with initialized parameter values
        setFormData((prev) => ({
          ...prev,
          eventParameters: [], // Always array
          eventParamValues: initialParamValues, // Always object with empty arrays for each param
        }));

        // Reset validation state when event changes
        setValidationState({ isValidated: false, isValid: false, message: "" });
      } catch (error) {
        setErrors((prev) => ({
          ...prev,
          eventName: {
            type: "parameters_load_error",
            message: "Failed to load event parameters.",
            hasRetry: true,
          },
        }));
      } finally {
        setLoadingParameters(false);
      }
    };

    loadEventParameters();
  }, [formData.eventName, selectedApp?.firebase_app_id]);

  // Function to retry loading event parameters
  const retryLoadEventParameters = async () => {
    if (!formData.eventName || !selectedApp?.firebase_app_id) return;

    setLoadingParameters(true);
    // Clear the error first
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.eventName;
      return newErrors;
    });

    try {
      const eventParams = await fetchEventParameters(
        selectedApp.firebase_app_id,
        formData.eventName
      );
      setAllEventData(eventParams);

      // Convert the eventParams to the format expected by the rest of the component
      const eventData = eventParams.map((param) => ({
        firebase_app_id: selectedApp.firebase_app_id,
        event_name: formData.eventName,
        event_params_key: param.value,
        event_params_value: "", // This will be populated when we fetch parameter values
      }));

      // Extract unique parameter keys and sort alphabetically
      const uniqueParams = [
        ...new Set(eventParams.map((param) => param.value)),
      ];
      const paramOptions = uniqueParams
        .sort((a, b) => a.localeCompare(b)) // Sort alphabetically
        .map((paramKey) => ({
          label: paramKey,
          value: paramKey,
        }));
      setAvailableParameters(paramOptions);

      // For each parameter, we'll fetch values when the user selects it
      // Initialize empty parameter values
      const paramValueMap = {};
      uniqueParams.forEach((paramKey) => {
        paramValueMap[paramKey] = [];
      });
      setParameterValues(paramValueMap);

      // Clear selected parameters when event changes
      setFormData((prev) => ({
        ...prev,
        eventParameters: [], // Always array
        eventParamValues: {}, // Always object with empty arrays for each param
      }));

      // Initialize eventParamValues with empty arrays for each parameter
      const initialParamValues = {};
      uniqueParams.forEach((paramKey) => {
        initialParamValues[paramKey] = [];
      });

      // Update form data with initialized parameter values
      setFormData((prev) => ({
        ...prev,
        eventParamValues: initialParamValues,
      }));

      // Reset validation state when event changes
      setValidationState({ isValidated: false, isValid: false, message: "" });
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        eventName: {
          type: "parameters_load_error",
          message: "Failed to load event parameters.",
          hasRetry: true,
        },
      }));
    } finally {
      setLoadingParameters(false);
    }
  };

  // Fetch parameter values when event parameters are selected
  useEffect(() => {
    const loadParameterValues = async () => {
      // Only fetch parameter values if we have a valid event name, firebase app id, and selected parameters
      const hasValidEventName =
        formData.eventName &&
        formData.eventName !== null &&
        formData.eventName !== undefined &&
        formData.eventName !== "" &&
        typeof formData.eventName === "string" &&
        formData.eventName.trim().length > 0;

      const hasValidFirebaseAppId =
        selectedApp?.firebase_app_id &&
        selectedApp.firebase_app_id !== null &&
        selectedApp.firebase_app_id !== undefined &&
        selectedApp.firebase_app_id !== "";

      const hasSelectedParameters =
        formData.eventParameters &&
        Array.isArray(formData.eventParameters) &&
        formData.eventParameters.length > 0;

      if (
        !hasValidEventName ||
        !hasValidFirebaseAppId ||
        !hasSelectedParameters
      ) {
        return;
      }

      try {
        const paramValueMap = { ...parameterValues };

        // Fetch values for each selected parameter that doesn't have values yet
        for (const paramKey of formData.eventParameters) {
          if (
            !parameterValues[paramKey] ||
            parameterValues[paramKey].length === 0
          ) {
            try {
              const values = await fetchParameterValues(
                selectedApp.firebase_app_id,
                formData.eventName,
                paramKey
              );

              // Sort values: numeric values in ascending order, then non-numeric alphabetically
              const sortedValues = values.sort((a, b) => {
                const numA = parseFloat(a.value);
                const numB = parseFloat(b.value);
                const isNumA =
                  !isNaN(numA) &&
                  isFinite(numA) &&
                  a.value.toString().trim() !== "";
                const isNumB =
                  !isNaN(numB) &&
                  isFinite(numB) &&
                  b.value.toString().trim() !== "";

                // Both are numeric - sort numerically ascending
                if (isNumA && isNumB) {
                  return numA - numB;
                }

                // Only a is numeric - a comes first
                if (isNumA && !isNumB) {
                  return -1;
                }

                // Only b is numeric - b comes first
                if (!isNumA && isNumB) {
                  return 1;
                }

                // Both are non-numeric - sort alphabetically
                return a.value.localeCompare(b.value);
              });

              paramValueMap[paramKey] = sortedValues;
            } catch (error) {
              console.error(
                `Failed to fetch values for parameter ${paramKey}:`,
                error
              );
              paramValueMap[paramKey] = [];
            }
          }
        }

        setParameterValues(paramValueMap);
      } catch (error) {
        console.error("Failed to load parameter values:", error);
      }
    };

    loadParameterValues();
  }, [
    formData.eventParameters,
    formData.eventName,
    selectedApp?.firebase_app_id,
  ]);

  const generatedSQL = useMemo(() => {
    if (
      !formData.aggregationMethod ||
      !formData.eventName ||
      !formData.startDate ||
      !selectedApp?.project?.app_project_id
    ) {
      return "";
    }

    // Format date without timezone conversion to avoid date shifting
    const formatDateForSQL = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    // Build parameters for SQL generation
    const sqlParams = {
      aggregationMethod: formData.aggregationMethod,
      eventName: formData.eventName,
      startDateString: formatDateForSQL(formData.startDate),
      srcTableId: buildTableId(selectedApp.project.app_project_id),
      eventParams: formData.eventParameters
        .map((paramKey) => ({
          event_params_key: paramKey,
          event_params_value: formData.eventParamValues[paramKey] || [],
        }))
        .filter((param) => param.event_params_value.length > 0),
    };

    // Validate parameters before generating SQL
    const validation = validateSQLParams(sqlParams);
    if (!validation.isValid) {
      console.warn("SQL generation validation failed:", validation.errors);
      return "";
    }

    return generateCustomEventSQL(sqlParams);
  }, [
    formData.aggregationMethod,
    formData.eventName,
    formData.startDate,
    formData.eventParameters,
    formData.eventParamValues,
    selectedApp?.project?.app_project_id,
  ]);

  // Reset validation state when form data changes
  useEffect(() => {
    if (validationState.isValidated) {
      setValidationState({ isValidated: false, isValid: false, message: "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.aggregationMethod,
    formData.eventName,
    formData.startDate,
    selectedApp?.project?.app_project_id,
    selectedApp?.firebase_app_id,
  ]);

  // Cleanup validation timeout on component unmount
  useEffect(() => {
    return () => {
      if (validationTimeoutId) {
        clearTimeout(validationTimeoutId);
      }
    };
  }, [validationTimeoutId]);

  const validateForm = () => {
    const newErrors = validateCustomEventForm(formData, selectedApp);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target || e;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };
  const handleFieldChange = ({ name, value }) => {
    setFormData((prev) => {
      if (!prev) {
        return {
          metricName: "",
          startDate: new Date(),
          aggregationMethod: "event_count", // Default to event_count
          eventName: null,
          eventParameters: [],
          eventParamValues: {},
          [name]:
            value !== undefined
              ? value
              : name === "eventParameters"
              ? []
              : null,
        };
      }

      // For dropdown fields (eventName, aggregationMethod), treat empty string as null
      let processedValue = value;
      if (
        (name === "eventName" || name === "aggregationMethod") &&
        (value === undefined || value === null || value === "")
      ) {
        processedValue = name === "aggregationMethod" ? "event_count" : null; // Default aggregationMethod to event_count
      } else if (
        name === "eventParameters" &&
        (value === undefined || value === null)
      ) {
        processedValue = [];
      } else {
        processedValue =
          value !== undefined ? value : name === "eventParameters" ? [] : null;
      }

      const updatedData = {
        ...prev,
        [name]: processedValue,
      };

      if (name === "eventParameters") {
        // Ensure eventParamValues is always an object and only contains keys that exist in eventParameters
        const newEventParamValues = Array.isArray(value)
          ? Object.fromEntries(
              Object.entries(prev.eventParamValues || {}).filter(([k]) =>
                value.includes(k)
              )
            )
          : {};
        updatedData.eventParamValues = newEventParamValues;
      }

      return updatedData;
    });
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };
  const handleParamValueChange = (param, values) => {
    // Ensure values is always an array
    const safeValues = Array.isArray(values) ? values : [];

    setFormData((prev) => ({
      ...prev,
      eventParamValues: {
        ...prev.eventParamValues,
        [param]: safeValues,
      },
    }));

    // Clear parameter-specific error when values are selected
    if (safeValues.length > 0 && errors[`param_${param}`]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`param_${param}`];
        return newErrors;
      });
    }
  };

  // Helper function to set validation state with auto-clear timeout
  const setValidationStateWithTimeout = (state) => {
    // Clear any existing timeout
    if (validationTimeoutId) {
      clearTimeout(validationTimeoutId);
    }

    setValidationState(state);

    // Set new timeout to clear the message after 30 seconds
    if (state.isValidated) {
      const timeoutId = setTimeout(() => {
        setValidationState({ isValidated: false, isValid: false, message: "" });
        setValidationTimeoutId(null);
      }, 30000); // 30 seconds

      setValidationTimeoutId(timeoutId);
    }
  };

  // Component for individual parameter value selection
  const ParameterValueSelector = ({
    param,
    selectedValues,
    availableValues,
    onValueChange,
    error,
  }) => {
    const multiSelectRef = useRef(null);
    const inputId = `param-${param}`;
    const [filteredOptions, setFilteredOptions] = useState(
      availableValues || []
    );
    const [filterValue, setFilterValue] = useState("");

    // Ensure selectedValues is always an array to prevent controlled/uncontrolled issues
    const safeSelectedValues = Array.isArray(selectedValues)
      ? selectedValues
      : [];

    // Update filtered options when available values change
    useEffect(() => {
      setFilteredOptions(availableValues || []);
    }, [availableValues]);

    // Handle custom filtering with option to add new values
    const handleFilter = (event) => {
      const query = event.filter;
      setFilterValue(query);

      const newOptions = generateParameterOptions(availableValues, query);
      setFilteredOptions(newOptions);
    };

    // Handle selection change - process custom values
    const handleSelectionChange = (selectedOptions) => {
      const processedValues = selectedOptions.map((option) => {
        if (option.isCustom) {
          const newOption = { label: option.value, value: option.value };
          if (!availableValues.find((av) => av.value === option.value)) {
            setFilteredOptions((prev) => [
              ...prev.filter((p) => !p.isCustom),
              newOption,
            ]);
          }
          return option.value;
        }
        return option;
      });

      onValueChange(processedValues);

      // Delay reopening the dropdown to let the internal close finish
      setTimeout(() => {
        multiSelectRef.current?.show();
      }, 0);
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
        <div className="md:flex md:items-center">
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-blue-700 dark:text-blue-300 block md:inline"
          >
            {formatParamName(param)}:
          </label>
          {safeSelectedValues.length > 0 && (
            <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-1.5 py-0.5 rounded">
              {safeSelectedValues.length}
            </span>
          )}
        </div>

        <div className="md:col-span-3">
          <MultiSelect
            ref={multiSelectRef}
            inputId={inputId}
            name={inputId}
            value={safeSelectedValues}
            options={filteredOptions}
            onChange={(e) => handleSelectionChange(e.value || [])}
            placeholder={`Select or type ${formatParamName(
              param
            ).toLowerCase()} values`}
            className={classNames("w-full", {
              "p-invalid": error,
            })}
            display="chip"
            emptyMessage="Type to add a custom value"
            filter
            onFilter={handleFilter}
            filterPlaceholder={`Search or type new ${formatParamName(
              param
            ).toLowerCase()} value...`}
            showClear
            maxSelectedLabels={3}
            showSelectAll={(availableValues || []).length > 5}
            virtualScrollerOptions={{ itemSize: 38 }}
            panelClassName="max-h-60 overflow-auto"
            itemTemplate={(option) => (
              <div className="flex items-center py-1 px-2 text-sm">
                {option.isCustom ? (
                  <div className="flex items-center w-full">
                    <i className="pi pi-plus-circle text-green-600 mr-2" />
                    <span className="text-green-700 font-medium">
                      {option.label}
                    </span>
                  </div>
                ) : (
                  <span className="truncate" title={option.label}>
                    {option.label}
                  </span>
                )}
              </div>
            )}
          />
          {error && <small className="text-red-500 mt-1 block">{error}</small>}
          <small className="text-gray-500 dark:text-gray-400 mt-1 block">
            You can type custom values if not found in the list
          </small>
        </div>
      </div>
    );
  };

  // Component for parameter values section
  const ParameterValuesSection = () => (
    <div className="mt-4 space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center">
          <i className="pi pi-filter mr-2" />
          Parameter Values
        </h4>
        <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">
          {formData.eventParameters.length} parameter
          {formData.eventParameters.length !== 1 ? "s" : ""} selected
        </span>
      </div>

      <p className="text-xs text-blue-600 dark:text-blue-300 mb-3">
        Select specific values for each parameter to filter your events. Each
        parameter must have at least one value selected.
      </p>

      <div className="space-y-3">
        {formData.eventParameters.map((param) => (
          <ParameterValueSelector
            key={param}
            param={param}
            selectedValues={formData.eventParamValues[param] || []}
            availableValues={parameterValues[param] || []}
            onValueChange={(values) => handleParamValueChange(param, values)}
            error={errors[`param_${param}`]}
          />
        ))}
      </div>
    </div>
  );

  const handleValidateQuery = async () => {
    if (!generatedSQL) {
      setValidationStateWithTimeout({
        isValidated: true,
        isValid: false,
        message:
          "Please fill in all required fields before validating the query.",
      });
      return;
    }

    setValidatingQuery(true);
    setValidationState({ isValidated: false, isValid: false, message: "" });

    try {
      const result = await validateSqlQuery(generatedSQL);

      setValidationStateWithTimeout({
        isValidated: true,
        isValid: result.valid,
        message: result.message,
      });
    } catch (error) {
      setValidationStateWithTimeout({
        isValidated: true,
        isValid: false,
        message: `Validation failed: ${error.message}`,
      });
    } finally {
      setValidatingQuery(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSubmitMessage({ type: "", text: "" });
    setProgress(0);
    setCurrentStep("Creating event...");

    try {
      // Build event_params array from selected parameters and their values
      const eventParams = formData.eventParameters
        .map((paramKey) => ({
          event_params_key: paramKey,
          event_params_value: formData.eventParamValues[paramKey] || [],
        }))
        .filter((param) => param.event_params_value.length > 0); // Only include params with selected values

      // Generate the simple SQL aggregation formula for database storage
      const simpleSql =
        formData.aggregationMethod === "user_count"
          ? "COUNT(DISTINCT user_pseudo_id)"
          : "COUNT(*)";

      // Create a Date object that represents the exact date selected without timezone conversion
      const createDateForAPI = (date) => {
        // Create a new Date object using UTC to avoid timezone shifts
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();
        // Use UTC constructor to avoid timezone conversion
        return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      };

      // Prepare the data for the API
      const submissionData = {
        metric_name: formData.metricName,
        event_name: formData.eventName,
        event_params: eventParams.length > 0 ? eventParams : null, // Send as array of objects
        sql: simpleSql, // Store the simple aggregation formula, not the complex generated SQL
        start_date: createDateForAPI(formData.startDate),
        // Additional data for context
        aggregation_method: formData.aggregationMethod,
        event_parameters: formData.eventParameters,
        event_param_values: formData.eventParamValues,
        selectedApp: selectedApp, // Pass the entire selectedApp object
      };

      // Call the actual API to create the custom event
      const metricResponse = await createCustomEvent(submissionData);
      setProgress(50);
      setCurrentStep("Event created! Starting data processing...");

      // After successfully creating the event, trigger the Airflow DAG
      try {
        setSubmitMessage({
          type: "success",
          text: "Custom event created successfully! Starting data processing...",
        });

        setProgress(70);
        setCurrentStep("Starting data processing...");

        // Use the optimized hook to trigger DAG
        const dagTriggerData = {
          metric_id: metricResponse.metric_id,
          start_date: metricResponse.start_date,
          app: selectedApp?.id || null,
        };

        const result = await triggerDagWithHook(dagTriggerData);

        if (result.success) {
          setProgress(100);
          setCurrentStep("Completed!");
          setSubmitMessage({
            type: "success",
            text: "Custom event created and data processing started successfully! Your report will be ready within a few minutes. You can create another event or close this dialog.",
          });
        } else {
          throw new Error(result.error || "DAG trigger failed");
        }
      } catch (dagError) {
        setProgress(100);
        setCurrentStep("Event created, DAG trigger failed");
        setSubmitMessage({
          type: "error",
          text: "Custom event created successfully! However, automatic data processing failed. You can manually trigger the report generation later. You can create another event or close this dialog.",
        });
      }

      if (onSubmit) {
        onSubmit({
          ...formData,
          appInfo: selectedApp,
          generatedSQL,
          createdAt: new Date().toISOString(),
          metricResponse,
        });
      }

      // Don't auto-close the dialog - let user manually close it
    } catch (error) {
      setProgress(0);
      setCurrentStep("");
      setSubmitMessage({
        type: "error",
        text: `Failed to create custom event: ${error.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate missing fields and form validity
  const missingFieldsMessage = getMissingRequiredFields(formData, selectedApp);
  const isFormValid = missingFieldsMessage === null;

  // Additional check for event parameter values
  const hasAllParameterValues =
    formData.eventParameters && formData.eventParameters.length > 0
      ? formData.eventParameters.every((param) => {
          const values = formData.eventParamValues?.[param];
          return values && Array.isArray(values) && values.length > 0;
        })
      : false;

  const isFormCompletelyValid = isFormValid && hasAllParameterValues;

  const renderHeader = () => (
    <div className="flex items-center">
      <i
        className={classNames("text-2xl mr-3", {
          "pi pi-chart-line text-indigo-600": progress !== 100,
          "pi pi-check-circle text-green-600": progress === 100,
        })}
      />
      <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {progress === 100
          ? "Custom Event Created Successfully"
          : "Create Custom Event"}
      </span>
    </div>
  );

  const handleCreateAnother = () => {
    // Reset form for creating another metric
    setFormData({
      metricName: "",
      startDate: new Date(),
      aggregationMethod: "event_count", // Default to event_count
      eventName: null, // Use null for controlled state
      eventParameters: [], // Always array
      eventParamValues: {}, // Always object
    });
    setSubmitMessage({ type: "", text: "" });
    setProgress(0);
    setCurrentStep("");
    setErrors({}); // Also reset errors
    setValidationState({ isValidated: false, isValid: false, message: "" }); // Reset validation state
  };

  useEffect(() => {
    if (submitMessage.type === "success" && submitMessage.text) {
      toastRef.current?.show({
        severity: "success",
        summary: "Success",
        detail: submitMessage.text,
        life: 5000,
      });
    } else if (submitMessage.type === "error" && submitMessage.text) {
      toastRef.current?.show({
        severity: "error",
        summary: "Error",
        detail: submitMessage.text,
        life: 7000,
      });
    }
  }, [submitMessage]);

  const renderFooter = () => (
    <div className="flex flex-col gap-4">
      {loading && (
        <div className="w-full">
          <ProgressBar
            value={progress}
            showValue={false}
            className="h-3 rounded-full"
          />
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {currentStep}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2">
        {/* Helper text for missing fields */}
        {progress !== 100 && !isFormCompletelyValid && missingFieldsMessage && (
          <div className="text-right">
            <small className="text-red-500 text-xs">
              {missingFieldsMessage}
            </small>
          </div>
        )}

        <div className="flex flex-row gap-2 justify-end">
          {progress === 100 && (
            <Button
              label="Create Another Event"
              icon="pi pi-plus"
              className="p-button-success p-button-outlined"
              onClick={handleCreateAnother}
              disabled={loading}
            />
          )}
          <Button
            label={progress === 100 ? "Close" : "Create Custom Event"}
            icon={progress === 100 ? "pi pi-times" : "pi pi-check"}
            className="p-button-primary"
            onClick={progress === 100 ? onClose : handleSubmit}
            disabled={loading || (progress !== 100 && !isFormCompletelyValid)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <Dialog
      header={renderHeader}
      visible={visible}
      onHide={onClose}
      footer={renderFooter}
      modal
      className="w-full max-w-4xl"
      breakpoints={{ "960px": "75vw", "641px": "100vw" }}
      style={{ minHeight: "60vh" }}
    >
      <Toast ref={toastRef} position="top-right" />
      <div className="p-4 space-y-2">
        {/* Basic Configuration Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <i className="pi pi-info-circle text-blue-500 dark:text-blue-300" />
            <span className="font-semibold text-base text-gray-800 dark:text-gray-200">
              Basic Configuration
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* App Name Field */}
            <div className="field">
              <label
                htmlFor="appName"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                App Name
              </label>
              <InputText
                id="appName"
                name="appName"
                value={selectedApp?.app_full_name || ""}
                onChange={() => {}}
                placeholder="Select an app to load events"
                disabled
                className="w-full"
              />
              <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                Select an app to load available events
              </small>
            </div>

            {/* Event Name Field */}
            <div className="field">
              <label
                htmlFor="metricName"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Custom Event Name <span className="text-red-500">*</span>
              </label>
              <InputText
                id="metricName"
                name="metricName"
                value={formData.metricName}
                onChange={handleInputChange}
                placeholder="e.g., users_reached_level_1, ad_impressions_banner"
                className={classNames("w-full", {
                  "p-invalid": errors.metricName,
                })}
              />
              {errors.metricName && (
                <small className="text-red-500 mt-1 block">
                  {errors.metricName}
                </small>
              )}
            </div>

            {/* Start Date Field */}
            <div className="field">
              <label
                htmlFor="startDate"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Start Date <span className="text-red-500">*</span>
              </label>
              <Calendar
                inputId="startDate"
                name="startDate"
                value={formData.startDate || new Date()}
                onChange={(e) =>
                  handleFieldChange({ name: "startDate", value: e.value })
                }
                placeholder="Select start date"
                className={classNames("w-full", {
                  "p-invalid": errors.startDate,
                })}
                showIcon
                dateFormat="yy-mm-dd"
                maxDate={new Date()}
              />
              {errors.startDate && (
                <small className="text-red-500 mt-1 block">
                  {errors.startDate}
                </small>
              )}
              <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                Data will be collected from this date onwards (cannot be future
                dates)
              </small>
            </div>

            {/* Aggregation Method Field */}
            <div className="field">
              <label
                htmlFor="aggregationMethod"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Aggregation Method <span className="text-red-500">*</span>
              </label>
              <Dropdown
                inputId="aggregationMethod"
                name="aggregationMethod"
                value={formData.aggregationMethod || null}
                options={aggregationOptions || []}
                onChange={(e) =>
                  handleFieldChange({
                    name: "aggregationMethod",
                    value: e.value,
                  })
                }
                placeholder="Select aggregation method"
                className={classNames("w-full", {
                  "p-invalid": errors.aggregationMethod,
                })}
              />
              {errors.aggregationMethod && (
                <small className="text-red-500 mt-1 block">
                  {errors.aggregationMethod}
                </small>
              )}
              <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                How to calculate this event value
              </small>
            </div>
          </div>
        </div>

        {/* Event Configuration Section */}
        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-2 mb-2">
            <i className="pi pi-bolt text-yellow-500 dark:text-yellow-300" />
            <span className="font-semibold text-base text-gray-800 dark:text-gray-200">
              Event Configuration
            </span>
          </div>

          <div className="space-y-4">
            {!selectedApp?.firebase_app_id ? (
              <div className="p-3 rounded bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200">
                Please select an app to load available events
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="field sm:col-span-1">
                  <label
                    htmlFor="eventName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Base Event <span className="text-red-500">*</span>
                  </label>
                  <Dropdown
                    inputId="eventName"
                    name="eventName"
                    value={formData.eventName || null}
                    options={availableEvents || []}
                    onChange={(e) =>
                      handleFieldChange({
                        name: "eventName",
                        value: e.value || null,
                      })
                    }
                    placeholder={
                      loadingEvents
                        ? "Loading events..."
                        : "Search and select an event"
                    }
                    disabled={loadingEvents || !selectedApp?.firebase_app_id}
                    className={classNames("w-full", {
                      "p-invalid": errors.eventName,
                    })}
                    filter={true}
                    filterPlaceholder="Search events..."
                    showClear={true}
                  />
                  {errors.eventName && (
                    <div className="mt-1">
                      {typeof errors.eventName === "string" ? (
                        <small className="text-red-500 block">
                          {errors.eventName}
                        </small>
                      ) : errors.eventName.type === "parameters_load_error" ? (
                        <div className="flex items-center gap-2">
                          <small className="text-red-500">
                            {errors.eventName.message}
                          </small>
                          <Button
                            label="Try Again"
                            icon="pi pi-refresh"
                            onClick={retryLoadEventParameters}
                            className="p-button-sm p-button-outlined p-button-danger"
                            loading={loadingParameters}
                            disabled={loadingParameters}
                          />
                        </div>
                      ) : (
                        <small className="text-red-500 block">
                          {errors.eventName.message || errors.eventName}
                        </small>
                      )}
                    </div>
                  )}
                </div>

                <div className="field sm:col-span-2">
                  <label
                    htmlFor="eventParameters"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Event Parameters <span className="text-red-500">*</span>
                    {loadingParameters && (
                      <span className="ml-2 text-sm text-blue-600">
                        <i className="pi pi-spin pi-spinner mr-1"></i>
                        Loading parameters...
                      </span>
                    )}
                  </label>
                  <MultiSelect
                    inputId="eventParameters"
                    name="eventParameters"
                    value={
                      Array.isArray(formData.eventParameters)
                        ? formData.eventParameters
                        : []
                    }
                    options={availableParameters || []}
                    onChange={(e) =>
                      handleFieldChange({
                        name: "eventParameters",
                        value: Array.isArray(e.value) ? e.value : [],
                      })
                    }
                    placeholder={
                      loadingParameters
                        ? "Loading parameters..."
                        : !formData.eventName
                        ? "Select an event first"
                        : "Search and select parameters to filter events"
                    }
                    disabled={!formData.eventName || loadingParameters}
                    className={classNames("w-full", {
                      "p-invalid": errors.eventParameters,
                    })}
                    display="chip"
                    filter={true}
                    filterPlaceholder="Search parameters..."
                    showClear={true}
                    maxSelectedLabels={5}
                    showSelectAll={availableParameters.length > 3}
                    emptyFilterMessage="No parameters found"
                  />
                  {errors.eventParameters && (
                    <small className="text-red-500 mt-1 block">
                      {errors.eventParameters}
                    </small>
                  )}
                  <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                    Select parameters to filter which event values to be
                    calculated
                  </small>
                </div>
              </div>
            )}

            {formData.eventParameters.length > 0 && <ParameterValuesSection />}
          </div>
        </div>

        {/* SQL Preview Section */}
        {generatedSQL && isFormCompletelyValid && (
          <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="flex items-center justify-between">
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setSqlPreviewCollapsed(!sqlPreviewCollapsed)}
              >
                <i className="pi pi-database text-indigo-500 dark:text-indigo-300" />
                <span className="font-semibold text-base text-gray-800 dark:text-gray-200">
                  Generated SQL Preview
                </span>
                <i
                  className={`pi ${
                    sqlPreviewCollapsed ? "pi-chevron-down" : "pi-chevron-up"
                  } text-gray-500 dark:text-gray-400 transition-transform duration-200`}
                  title={
                    sqlPreviewCollapsed
                      ? "Expand SQL Preview"
                      : "Collapse SQL Preview"
                  }
                />
              </div>
              <Button
                type="button"
                label="Validate Query"
                icon={
                  validatingQuery
                    ? "pi pi-spin pi-spinner"
                    : "pi pi-check-circle"
                }
                onClick={handleValidateQuery}
                disabled={
                  validatingQuery || !generatedSQL || !isFormCompletelyValid
                }
                className="p-button-sm p-button-outlined"
                loading={validatingQuery}
              />
            </div>

            {!sqlPreviewCollapsed && (
              <>
                {/* Validation Status */}
                {validationState.isValidated && (
                  <div
                    className={`p-3 rounded-lg border ${
                      validationState.isValid
                        ? "bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200"
                        : "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200"
                    }`}
                  >
                    <div className="flex items-center">
                      <i
                        className={`mr-2 ${
                          validationState.isValid
                            ? "pi pi-check-circle text-green-600"
                            : "pi pi-times-circle text-red-600"
                        }`}
                      />
                      <span className="text-sm font-medium">
                        {validationState.isValid
                          ? "Query Valid"
                          : "Query Invalid"}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{validationState.message}</p>
                  </div>
                )}

                <SqlPreview
                  sql={generatedSQL}
                  title=""
                  validated={
                    validationState.isValidated && validationState.isValid
                  }
                  helpText="This SQL will be used to validate query syntax."
                />
              </>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default CustomEventCreateForm;
