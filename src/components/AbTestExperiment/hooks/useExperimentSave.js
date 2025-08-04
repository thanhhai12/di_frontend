import { useState } from "react";
import { useNavigate } from "react-router-dom";

export const useExperimentSave = (experimentConfig, funnelConfig) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const handleSave = async (toast) => {
    if (!experimentConfig.validateCurrentStep()) {
      return;
    }

    // Validate funnel steps before saving
    if (!funnelConfig.validateFunnels(funnelConfig.funnelConfig)) {
      toast.current?.show({
        severity: "error",
        summary: "Validation Error",
        detail:
          "Please fill in all required fields in every funnel step before saving. Event name is required. If you add parameters, both parameter key and operator must be filled.",
        life: 5000,
      });
      return;
    }

    try {
      setSaving(true);
      
      // Debug log for funnelConfig
      console.log("funnelConfig at save:", funnelConfig.funnelConfig);
      
      // Update experiment data
      const updateData = experimentConfig.buildUpdateData([]); // allMetrics will be passed separately
      await experimentConfig.updateExperimentData(updateData, {});
      
      // Save funnel config
      await funnelConfig.saveFunnels(
        funnelConfig.funnelConfig, 
        experimentConfig.formData.id, 
        toast
      );
      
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
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message || "Failed to update experiment or funnel config",
        life: 5000,
      });
    } finally {
      setSaving(false);
    }
  };

  return {
    saving,
    handleSave,
  };
}; 