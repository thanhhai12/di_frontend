import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import InsetSpinner from "../../../components/InsetSpinner";
import {
  AbTestBasicForm,
  AbTestTargetingForm,
  AbTestGoalsForm,
  AbTestFunnelForm,
  AbTestConfigHeader,
  AbTestConfigContent,
  AbTestConfigActions,
} from "../../../components/AbTestExperiment/components";
import { useExperimentConfig, useFunnelConfig, useExperimentSave } from "../../../components/AbTestExperiment/hooks";

const ExperimentConfig = () => {
  const { id: experimentId } = useParams();
  const [allMetrics, setAllMetrics] = useState([]);

  // Custom hooks for state management
  const experimentConfig = useExperimentConfig(experimentId);
  const funnelConfig = useFunnelConfig(experimentId);
  const { saving, handleSave } = useExperimentSave(experimentConfig, funnelConfig);

  const steps = [
    { number: 1, title: "Basic Information", component: AbTestBasicForm },
    { number: 2, title: "Targeting", component: AbTestTargetingForm },
    { number: 3, title: "Goals", component: AbTestGoalsForm },
    { number: 4, title: "Conversion Funnels", component: AbTestFunnelForm },
  ];

  const handleGoalsMetricsLoaded = (metrics) => {
    setAllMetrics(metrics);
  };

  const handleSaveWithToast = async () => {
    await handleSave(experimentConfig.toast);
  };

  // Loading state
  if (experimentConfig.initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <InsetSpinner />
      </div>
    );
  }

  // Error state
  if (experimentConfig.error && !experimentConfig.formData.id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <i className="pi pi-times text-red-600 text-2xl"></i>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load</h3>
        <p className="text-gray-600 mb-4">{experimentConfig.error}</p>
        <Button
          label="Try Again"
          icon="pi pi-refresh"
          onClick={experimentConfig.loadExperimentData}
          className="p-button-outlined"
        />
      </div>
    );
  }

  const CurrentStepComponent = steps[experimentConfig.currentStep - 1].component;

  return (
    <div className="min-h-screen m-2">
      <Toast ref={experimentConfig.toast} />

      <AbTestConfigHeader
        formData={experimentConfig.formData}
        onCancel={experimentConfig.handleCancel}
        loading={experimentConfig.loading || saving}
      />

      <AbTestConfigContent
        steps={steps}
        currentStep={experimentConfig.currentStep}
        onStepClick={experimentConfig.setCurrentStep}
        CurrentStepComponent={CurrentStepComponent}
        formData={experimentConfig.formData}
        errors={experimentConfig.errors}
        onInputChange={experimentConfig.handleInputChange}
        loading={experimentConfig.loading || saving}
        funnelsLoading={funnelConfig.funnelsLoading}
        funnelConfig={funnelConfig.funnelConfig}
        setFunnelConfig={funnelConfig.setFunnelConfig}
        onMetricsLoaded={CurrentStepComponent === AbTestGoalsForm ? handleGoalsMetricsLoaded : undefined}
        onPrevious={experimentConfig.handlePrevious}
        onNext={experimentConfig.handleNext}
        onSave={handleSaveWithToast}
        totalSteps={steps.length}
      />
    </div>
  );
};

export default ExperimentConfig;
