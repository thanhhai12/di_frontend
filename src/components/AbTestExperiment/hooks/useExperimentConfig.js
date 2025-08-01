import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { updateExperiment, getExperimentById } from "../api/abTestExperimentApi";
import { formatLocalDate } from "../../../utils/datetime";

export const useExperimentConfig = (experimentId) => {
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

  // Load experiment data when component mounts
  useEffect(() => {
    if (experimentId) {
      loadExperimentData();
    }
  }, [experimentId]);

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

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setCurrentStep((prev) => {
      // If on step 1, skip to step 3
      if (prev === 1) return 3;
      // Otherwise, normal next (but don't go past last step)
      return Math.min(prev + 1, 4);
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

  const handleCancel = () => {
    navigate(-1);
  };

  const updateExperimentData = async (updateData, metricsById) => {
    if (!formData.id) {
      throw new Error("No experiment ID available for update");
    }
    await updateExperiment(formData.id, updateData, metricsById);
  };

  const buildUpdateData = (allMetrics) => {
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

    return {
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
  };

  return {
    // State
    currentStep,
    setCurrentStep,
    loading,
    setLoading,
    initialLoading,
    error,
    formData,
    errors,
    toast,
    
    // Actions
    handleInputChange,
    validateCurrentStep,
    handleNext,
    handlePrevious,
    handleCancel,
    loadExperimentData,
    updateExperimentData,
    buildUpdateData,
  };
}; 