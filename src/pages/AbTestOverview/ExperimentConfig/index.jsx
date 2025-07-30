import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { updateExperiment, getExperimentById } from "../../../components/AbTestExperiment/api/abTestExperimentApi";
import {
  createFunnel,
  updateFunnel,
  getFunnelsByExperiment,
} from "../../../components/AbTestExperiment/api/abTestFunnelApi";
import {
  AbTestStepNavigation,
  AbTestBasicForm,
  AbTestTargetingForm,
  AbTestGoalsForm,
  AbTestFunnelForm,
} from "../../../components/AbTestExperiment/components";
import InsetSpinner from "../../../components/InsetSpinner";
import { formatLocalDate } from "../../../utils/datetime";

// Normalize backend funnels to frontend format
const normalizeFunnels = (fetchedFunnels) =>
  fetchedFunnels.map((funnel) => ({
    name: funnel.name || "",
    id: funnel.id,
    index: funnel.index,
    steps: Array.isArray(funnel.steps) ? funnel.steps : [],
  }));

const ExperimentConfig = () => {
  const { id: experimentId } = useParams();
  const navigate = useNavigate();
  const toast = useRef(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    id: null,
    experiment_key: "",
    name: "",
    description: "",
    source: "",
    app: null,
    targeting: {
      buildNumber: {
        operator: "",
        values: [],
      },
      activationEvent: null,
    },
    primary_metric: null,
    secondary_metrics: [],
    status: "",
    type: "",
    start_date: null,
    end_date: null,
    variants_count: 2,
  });

  const [errors, setErrors] = useState({});
  const [funnelConfig, setFunnelConfig] = useState([]);
  const [allMetrics, setAllMetrics] = useState([]);
  const [funnelsLoading, setFunnelsLoading] = useState(false); // Add loading state for funnels
  const lastFetchedExperimentId = useRef(null); // Track last experimentId for which funnels were fetched

  const steps = [
    { number: 1, title: "Basic Information", component: AbTestBasicForm },
    { number: 2, title: "Targeting", component: AbTestTargetingForm },
    { number: 3, title: "Goals", component: AbTestGoalsForm },
    { number: 4, title: "Conversion Funnels", component: AbTestFunnelForm },
  ];

  // Load experiment data when component mounts
  useEffect(() => {
    if (experimentId) {
      loadExperimentData();
      // Fetch existing funnels for this experiment
      getFunnelsByExperiment(experimentId)
        .then((fetchedFunnels) => {
          if (Array.isArray(fetchedFunnels) && fetchedFunnels.length > 0) {
            setFunnelConfig(normalizeFunnels(fetchedFunnels));
          }
        })
        .catch((err) => {
          console.error("Error fetching funnels:", err);
        });
    }
  }, [experimentId]);

  // Fetch funnels when navigating to step 4 or when experimentId changes
  useEffect(() => {
    if (experimentId && currentStep === 4) {
      // Only fetch if not already loaded for this experimentId
      if (lastFetchedExperimentId.current !== experimentId) {
        setFunnelsLoading(true);
        getFunnelsByExperiment(experimentId)
          .then((fetchedFunnels) => {
            let funnelsArr = [];
            if (Array.isArray(fetchedFunnels)) {
              funnelsArr = fetchedFunnels;
            } else if (fetchedFunnels && Array.isArray(fetchedFunnels.results)) {
              funnelsArr = fetchedFunnels.results;
            } else if (fetchedFunnels && Array.isArray(fetchedFunnels.data)) {
              funnelsArr = fetchedFunnels.data;
            }
            if (funnelsArr.length > 0) {
              setFunnelConfig(normalizeFunnels(funnelsArr));
            } else {
              // Don't auto-create funnels - allow empty state for optional funnels
              setFunnelConfig([]);
            }
            lastFetchedExperimentId.current = experimentId;
          })
          .catch((err) => {
            // Don't auto-create funnels on error - allow empty state
            setFunnelConfig([]);
            console.error("Error fetching funnels on step 4:", err);
          })
          .finally(() => setFunnelsLoading(false));
      }
    }
  }, [experimentId, currentStep]);

  // Remove the useEffect that redirects on formData.app change

  const loadExperimentData = async () => {
    try {
      setInitialLoading(true);
      setError(null);

      if (!experimentId) {
        throw new Error("No experiment ID provided");
      }

      let experiment;

      try {
        experiment = await getExperimentById(experimentId);
      } catch (error) {
        throw new Error(`Failed to load experiment with ID ${experimentId}: ${error.message}`);
      }

      /* Declare formDataToSet */
      const formDataToSet = {
        id: experiment.id || experiment.experiment_id || null,
        experiment_key: experiment.experiment_key || "",
        name: experiment.name || "",
        description: experiment.description || "",
        source: experiment.source || "",
        app: experiment.app || null,
        targeting: experiment.targeting || {
          buildNumber: {
            operator: "",
            values: [],
          },
          activationEvent: null,
        },
        // Always use ID for metrics
        primary_metric: experiment.primary_metric?.id || experiment.primary_metric || null,
        secondary_metrics: Array.isArray(experiment.secondary_metrics)
          ? experiment.secondary_metrics.map((m) => m?.id ?? m)
          : [],
        status: experiment.status || "draft",
        type: experiment.type || "",
        start_date: experiment.start_date ? new Date(experiment.start_date) : null,
        end_date: experiment.end_date ? new Date(experiment.end_date) : null,
        variants_count: experiment.variants_count || 2,
      };
      /* End of formDataToSet */

      /* Set formData */
      setFormData(formDataToSet);
    } catch (error) {
      console.error("Error loading experiment:", error);
      setError(error.message);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: `Failed to load experiment: ${error.message}`,
        life: 5000,
      });
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    console.log(`Field: ${field}, Value:`, value);

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const validateCurrentStep = () => {
    const newErrors = {};

    if (currentStep === 1) {
      // Basic step validation
      if (!formData.name || !formData.name.trim()) {
        newErrors.name = "Name is required";
      } else if (formData.name.length > 255) {
        newErrors.name = "Name must be 255 characters or less";
      }

      if (!formData.status) {
        newErrors.status = "Status is required";
      }

      if (!formData.type) {
        newErrors.type = "Type is required";
      }

      if (formData.start_date && formData.end_date && formData.start_date >= formData.end_date) {
        newErrors.end_date = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateFunnels = (funnels) => {
    for (const funnel of funnels || []) {
      for (const step of funnel.steps || []) {
        if (!step.event || !step.event.trim()) return false;
        // Parameters are optional, but if they exist, they should be valid
        if (Array.isArray(step.params) && step.params.length > 0) {
          for (const param of step.params) {
            // If either param or operator is filled, both should be filled
            if ((param.param && !param.operator) || (!param.param && param.operator)) {
              return false;
            }
          }
        }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setCurrentStep((prev) => {
      // If on step 1, skip to step 3
      if (prev === 1) return 3;
      // Otherwise, normal next (but don't go past last step)
      return Math.min(prev + 1, steps.length);
    });
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => {
      // If on step 3, skip back to step 1
      if (prev === 3) return 1;
      // Otherwise, normal previous (but don't go below 1)
      return Math.max(prev - 1, 1);
    });
  };

  const handleGoalsMetricsLoaded = (metrics) => {
    setAllMetrics(metrics);
  };

  const handleSave = async () => {
    if (!validateCurrentStep()) {
      return;
    }
    // Validate funnel steps before saving
    if (!validateFunnels(funnelConfig)) {
      toast.current?.show({
        severity: "error",
        summary: "Validation Error",
        detail:
          "Please fill in all required fields in every funnel step before saving. If you add parameters, both parameter name and operator must be filled.",
        life: 5000,
      });
      return;
    }
    try {
      setLoading(true);
      setError(null);
      // Debug log for funnelConfig
      console.log("funnelConfig at save:", funnelConfig);
      // Build metricsById map
      const metricsById = {};
      allMetrics.forEach((metric) => {
        metricsById[metric.id] = metric;
      });

      // Build metric_configs from formData
      const metric_configs = [];
      if (formData.primary_metric) {
        metric_configs.push({
          metric_id: formData.primary_metric,
          role: "primary",
        });
      }
      if (Array.isArray(formData.secondary_metrics)) {
        formData.secondary_metrics.forEach((metricId) => {
          metric_configs.push({
            metric_id: metricId,
            role: "secondary",
          });
        });
      }

      const updateData = {
        experiment_key: formData.experiment_key || "",
        name: formData.name?.trim() || "",
        description: formData.description?.trim() || "",
        source: formData.source,
        targeting: formData.targeting,
        status: formData.status,
        type: formData.type,
        start_date: formData.start_date ? formatLocalDate(formData.start_date) : null,
        end_date: formData.end_date ? formatLocalDate(formData.end_date) : null,
        metric_configs,
      };

      if (!formData.id) {
        throw new Error("No experiment ID available for update");
      }
      await updateExperiment(formData.id, updateData, metricsById);
      // Save funnel config
      if (funnelConfig && funnelConfig.length > 0) {
        for (let i = 0; i < funnelConfig.length; i++) {
          const funnel = funnelConfig[i];

          // Clean the funnel data to remove empty parameters
          const cleanedFunnel = {
            ...funnel,
            steps:
              funnel.steps?.map((step) => ({
                ...step,
                params:
                  step.params?.filter(
                    (param) =>
                      param.param && param.param.trim() !== "" && param.operator && param.operator.trim() !== ""
                  ) || [],
              })) || [],
          };

          const payload = {
            experiment: formData.id,
            index: funnel.index !== undefined ? funnel.index : i,
            name: funnel.name || "",
            steps: (cleanedFunnel.steps || []).map((step) => ({
              event: step.event,
              params: step.params,
            })),
          };
          if (funnel.id) {
            await updateFunnel(funnel.id, payload);
          } else {
            await createFunnel(formData.id, payload);
          }
        }
      }
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Experiment and funnel config updated successfully",
        life: 3000,
      });
      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      console.error("Error updating experiment or funnel config:", error);
      setError(error.message);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message || "Failed to update experiment or funnel config",
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <InsetSpinner />
      </div>
    );
  }

  if (error && !formData.id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <i className="pi pi-times text-red-600 text-2xl"></i>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button label="Try Again" icon="pi pi-refresh" onClick={loadExperimentData} className="p-button-outlined" />
      </div>
    );
  }

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="min-h-screen sm:mt-8 md:mt-2">
      <Toast ref={toast} />

      {/* Header */}
      <div className="relative border-b border-gray-200 dark:border-gray-800 dark:bg-gray-900 px-2 py-2 sm:px-2 md:px-4 lg:px-8">
        <div className="max-w-7xl mx-auto px-2 sm:px-2 md:px-4 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-2 min-h-[40px]">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
              <Button
                icon="pi pi-arrow-left"
                className="p-button-text p-button-plain"
                onClick={handleCancel}
                tooltip="Back to experiments"
              />
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-semibold text-gray-900 dark:text-gray-100 truncate">
                  Experiment Configuration
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 truncate">
                  {formData.experiment_key || "Configure your A/B test experiment"}
                </p>
              </div>
            </div>

            {/* Only keep Cancel, make it compact on mobile */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                label="Cancel"
                icon="pi pi-times"
                className="p-button-danger p-button-sm min-w-0 w-auto"
                onClick={handleCancel}
                disabled={loading}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 lg:gap-8">
          {/* Step Navigation */}
          <div className="hidden sm:block w-36 sm:w-48 lg:w-64 flex-shrink-0 mx-auto sm:mx-0">
            <AbTestStepNavigation steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} />
          </div>

          {/* Step Content */}
          <div className="flex-1">
            {/* Horizontal Step Navigation for mobile */}
            <div className="flex sm:hidden mb-2">
              <AbTestStepNavigation steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} horizontal />
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-semibold">
                    {currentStep}
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">{steps[currentStep - 1].title}</h2>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <CurrentStepComponent
                  formData={formData}
                  errors={errors}
                  onInputChange={handleInputChange}
                  loading={loading || (CurrentStepComponent === AbTestFunnelForm && funnelsLoading)}
                  onMetricsLoaded={CurrentStepComponent === AbTestGoalsForm ? handleGoalsMetricsLoaded : undefined}
                  {...(CurrentStepComponent === AbTestFunnelForm
                    ? { funnels: funnelConfig, setFunnels: setFunnelConfig }
                    : {})}
                />
              </div>

              {/* Step Actions */}
              <div className="flex justify-between items-center p-4 sm:p-6 border-t border-gray-200">
                <Button
                  label="Previous"
                  icon="pi pi-chevron-left"
                  className="p-button-outlined p-button-sm"
                  onClick={handlePrevious}
                  disabled={currentStep === 1 || loading}
                />

                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
                  Step {currentStep} of {steps.length}
                </div>

                {currentStep < steps.length ? (
                  <Button
                    label="Next"
                    icon="pi pi-chevron-right"
                    className="p-button-primary p-button-sm"
                    onClick={handleNext}
                    disabled={loading}
                  />
                ) : (
                  <Button
                    label={loading ? "Saving..." : "Finish"}
                    icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"}
                    className="p-button-primary p-button-sm"
                    onClick={handleSave}
                    disabled={loading}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperimentConfig;
