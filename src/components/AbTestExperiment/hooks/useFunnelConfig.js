import { useState, useEffect, useRef } from "react";
import { createFunnel, updateFunnel, getFunnelsByExperiment, bulkUpdateFunnels, deleteFunnel } from "../api/abTestFunnelApi";

// Normalize backend funnels to frontend format (API format is now standard)
const normalizeFunnels = (fetchedFunnels) => {
  if (!Array.isArray(fetchedFunnels)) return [];
  
  return fetchedFunnels.map((funnel) => ({
    name: funnel.name || "",
    id: funnel.id,
    index: funnel.index,
    funnel_type: funnel.funnel_type || "S",
    steps: Array.isArray(funnel.steps) ? funnel.steps : [],
  }));
};

export const useFunnelConfig = (experimentId) => {
  const [funnelConfig, setFunnelConfig] = useState([]);
  const [funnelsLoading, setFunnelsLoading] = useState(false);
  const lastFetchedExperimentId = useRef(null);

  // Load funnels when experimentId changes
  useEffect(() => {
    if (experimentId) {
      loadFunnels();
    }
  }, [experimentId]);

  const loadFunnels = async () => {
    if (lastFetchedExperimentId.current === experimentId) {
      return; // Already loaded
    }

    setFunnelsLoading(true);
    try {
      const fetchedFunnels = await getFunnelsByExperiment(experimentId);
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
        setFunnelConfig([]);
      }
      
      lastFetchedExperimentId.current = experimentId;
    } catch (err) {
      console.error("Error fetching funnels:", err);
      setFunnelConfig([]);
    } finally {
      setFunnelsLoading(false);
    }
  };

  const validateFunnels = (funnels) => {
    if (!funnels || !Array.isArray(funnels)) return true;

    return funnels.every((funnel) => {
      if (!funnel.steps || !Array.isArray(funnel.steps)) return true;

      return funnel.steps.every((step) => {
        // Check if event_name is provided
        if (!step.event_name || step.event_name.trim() === "") {
          return false;
        }

        // event_params can be empty array [] - that's valid
        if (!step.event_params || !Array.isArray(step.event_params)) return true;

        return step.event_params.every((param) => {
          // If param has any value, both key and operator must be filled
          if (param.key || param.operator || (Array.isArray(param.value) && param.value.length > 0)) {
            return param.key && param.key.trim() !== "" && param.operator && param.operator.trim() !== "";
          }
          return true; // Empty parameters are allowed (will be filtered out)
        });
      });
    });
  };

  const saveFunnels = async (funnelConfig, experimentId, toast) => {
    if (!funnelConfig || funnelConfig.length === 0) {
      // If no funnels in config, delete all existing funnels
      try {
        const existingFunnels = await getFunnelsByExperiment(experimentId);
        if (Array.isArray(existingFunnels) && existingFunnels.length > 0) {
          for (const funnel of existingFunnels) {
            if (funnel.id) {
              await deleteFunnel(funnel.id);
            }
          }
        }
        return;
      } catch (error) {
        console.error("Error deleting existing funnels:", error);
        throw error;
      }
    }

    try {
      // First, try to use bulk update endpoint
      const cleanedFunnels = funnelConfig.map((funnel, index) => {
        // Clean the funnel data to remove empty parameters
        const cleanedFunnel = {
          ...funnel,
          steps: funnel.steps?.map((step) => ({
            ...step,
            event_params: step.event_params?.filter(
              (param) =>
                param.key && param.key.trim() !== "" && param.operator && param.operator.trim() !== ""
            ) || [],
          })) || [],
        };

        return {
          experiment: experimentId,
          index: index, // Use current array index
          name: funnel.name || `Funnel ${index + 1}`,
          funnel_type: funnel.funnel_type || "S",
          steps: (cleanedFunnel.steps || []).map((step, stepIndex) => ({
            step_index: stepIndex,
            event_name: step.event_name,
            event_params: (step.event_params || []).map((param) => ({
              key: param.key,
              value: Array.isArray(param.value) ? param.value : [],
              operator: param.operator,
            })),
          })),
        };
      });

      console.log("Attempting bulk update with funnels:", cleanedFunnels);

      try {
        // Try bulk update first
        await bulkUpdateFunnels(experimentId, cleanedFunnels);
        console.log("Bulk update successful");
        return;
      } catch (bulkError) {
        console.warn("Bulk update failed, falling back to individual updates:", bulkError);
        
        // Fallback: Delete all existing funnels and recreate
        const existingFunnels = await getFunnelsByExperiment(experimentId);
        if (Array.isArray(existingFunnels) && existingFunnels.length > 0) {
          for (const funnel of existingFunnels) {
            if (funnel.id) {
              await deleteFunnel(funnel.id);
            }
          }
        }

        // Create new funnels
        for (let i = 0; i < cleanedFunnels.length; i++) {
          const funnel = cleanedFunnels[i];
          const { id, ...createPayload } = funnel; // Remove id for creation
          
          console.log(`Creating funnel ${i}:`, createPayload);
          await createFunnel(experimentId, createPayload);
        }
        
        console.log("Individual create/delete strategy completed");
      }
    } catch (error) {
      console.error("Error saving funnels:", error);
      throw error;
    }
  };

  return {
    funnelConfig,
    setFunnelConfig,
    funnelsLoading,
    validateFunnels,
    saveFunnels,
    loadFunnels,
  };
}; 