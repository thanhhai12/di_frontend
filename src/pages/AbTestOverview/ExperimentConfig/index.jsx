import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { getExperimentByName, updateExperiment, getExperimentById, getExperimentByKey } from '../../../components/AbTestExperiment/api/experimentApi';
import { StepNavigation, BasicStep, GoalsStep, FunnelsStep } from '../../../components/AbTestExperiment/components/ExperimentConfig';
import InsetSpinner from '../../../components/InsetSpinner';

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
    metrics: [],
    status: "",
    type: "",
    start_date: null,
    end_date: null,
    variants_count: 2,
  });

  const [errors, setErrors] = useState({});

  const steps = [
    { number: 1, title: 'Basic Information', component: BasicStep },
    { number: 2, title: 'Goals', component: GoalsStep },
    { number: 3, title: 'Funnels', component: FunnelsStep },
  ];

  // Load experiment data when component mounts
  useEffect(() => {
    console.log("ExperimentConfig mounted with experimentId:", experimentId);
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

      // If experimentId is a number, use direct ID lookup
      // If it's a string, it's likely the experiment name or key, so search by name
      const isNumericId = !isNaN(experimentId) && !isNaN(parseFloat(experimentId));

      if (isNumericId) {
        try {
          console.log("Fetching by ID:", experimentId);
          experiment = await getExperimentById(experimentId);
        } catch (error) {
          throw new Error(`Failed to load experiment with ID ${experimentId}: ${error.message}`);
        }
      } else {
        try {
          // First try to find by experiment_key (most likely case)
          console.log("Fetching by key:", experimentId);
          experiment = await getExperimentByKey(experimentId);
        } catch (error) {
          // If that fails, try to find by name as fallback
          try {
            console.log("Fetching by name:", experimentId);
            experiment = await getExperimentByName(experimentId);
          } catch (nameError) {
            throw new Error(`Experiment not found: "${experimentId}"`);
          }
        }
      }

      console.log("Loaded experiment:", experiment);

      const formDataToSet = {
        id: experiment.id || experiment.experiment_id || null,
        experiment_key: experiment.experiment_key || "",
        name: experiment.name || "",
        description: experiment.description || "",
        source: experiment.source || "",
        app: experiment.app || null,
        primary_metric: experiment.primary_metric || null,
        secondary_metrics: Array.isArray(experiment.secondary_metrics) ? experiment.secondary_metrics : [],
        status: experiment.status || "draft",
        type: experiment.type || "",
        start_date: experiment.start_date ? new Date(experiment.start_date) : null,
        end_date: experiment.end_date ? new Date(experiment.end_date) : null,
        variants_count: experiment.variants_count || 2,
      };

      console.log("Setting form data:", formDataToSet);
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
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSave = async () => {
    if (!validateCurrentStep()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const updateData = {
        experiment_key: formData.experiment_key || "",
        name: formData.name?.trim() || "",
        description: formData.description?.trim() || "",
        source: formData.source,
        primary_metric: formData.primary_metric || null,
        secondary_metrics: Array.isArray(formData.secondary_metrics) ? formData.secondary_metrics : [],
        status: formData.status,
        type: formData.type,
        start_date: formData.start_date ? formData.start_date.toISOString().split("T")[0] : null,
        end_date: formData.end_date ? formData.end_date.toISOString().split("T")[0] : null,
      };

      console.log("FormData before submit:", formData);
      console.log("UpdateData being sent:", updateData);

      if (!formData.id) {
        throw new Error("No experiment ID available for update");
      }

      await updateExperiment(formData.id, updateData);

      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Experiment updated successfully",
        life: 3000,
      });

      // Navigate back to experiment list or overview
      setTimeout(() => {
        navigate(-1); // Go back to previous page
      }, 1000);

    } catch (error) {
      console.error("Error updating experiment:", error);
      setError(error.message);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message || "Failed to update experiment",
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
        <Button 
          label="Try Again" 
          icon="pi pi-refresh" 
          onClick={loadExperimentData} 
          className="p-button-outlined"
        />
      </div>
    );
  }

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="min-h-screen bg-gray-50">
      <Toast ref={toast} />
      
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-10">
            <div className="flex items-center gap-4">
              <Button
                icon="pi pi-arrow-left"
                className="p-button-text p-button-plain"
                onClick={handleCancel}
                tooltip="Back to experiments"
              />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Experiment Configuration
                </h1>
                <p className="text-sm text-gray-500">
                  {formData.experiment_key || 'Configure your A/B test experiment'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                label="Cancel"
                icon="pi pi-times"
                className="p-button-outlined p-button-sm"
                onClick={handleCancel}
                disabled={loading}
              />
              <Button
                label={loading ? "Saving..." : "Save Changes"}
                icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"}
                className="p-button-primary p-button-sm"
                onClick={handleSave}
                disabled={loading}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex gap-8">
          {/* Step Navigation */}
          <div className="w-64 flex-shrink-0">
            <StepNavigation
              steps={steps}
              currentStep={currentStep}
              onStepClick={setCurrentStep}
            />
          </div>

          {/* Step Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-semibold">
                    {currentStep}
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {steps[currentStep - 1].title}
                  </h2>
                </div>
              </div>

              <div className="p-6">
                <CurrentStepComponent
                  formData={formData}
                  errors={errors}
                  onInputChange={handleInputChange}
                  loading={loading}
                />
              </div>

              {/* Step Actions */}
              <div className="flex justify-between items-center p-6 border-t border-gray-200">
                <Button
                  label="Previous"
                  icon="pi pi-chevron-left"
                  className="p-button-outlined"
                  onClick={handlePrevious}
                  disabled={currentStep === 1 || loading}
                />
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  Step {currentStep} of {steps.length}
                </div>

                <Button
                  label={currentStep === steps.length ? "Finish" : "Next"}
                  icon={currentStep === steps.length ? "pi pi-check" : "pi pi-chevron-right"}
                  iconPos={currentStep === steps.length ? "left" : "right"}
                  onClick={currentStep === steps.length ? handleSave : handleNext}
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperimentConfig;
