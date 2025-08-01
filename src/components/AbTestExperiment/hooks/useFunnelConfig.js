import { useState, useEffect, useRef } from "react";
import { createFunnel, updateFunnel, getFunnelsByExperiment } from "../api/abTestFunnelApi";

// Normalize backend funnels to frontend format
const normalizeFunnels = (fetchedFunnels) =>
  fetchedFunnels.map((funnel) => ({
    name: funnel.name || "",
    id: funnel.id,
    index: funnel.index,
    funnel_type: funnel.funnel_type || "direct",
    steps: Array.isArray(funnel.steps) 
      ? funnel.steps.map((step) => ({
          event: step.event_name || "", // Convert event_name back to event
          params: Array.isArray(step.event_params) 
            ? step.event_params.map((param) => ({
                param: param.key || "", // Convert key back to param
                value: Array.isArray(param.value) ? param.value : [], // Keep value as array
                operator: param.operator || "", // Keep operator as is
              }))
            : [],
        }))
      : [],
  }));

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
        // Check if event is provided
        if (!step.event || step.event.trim() === "") {
          return false;
        }

        if (!step.params || !Array.isArray(step.params)) return true;

        return step.params.every((param) => {
          // If param has any value, both param and operator must be filled
          if (param.param || param.operator || (Array.isArray(param.value) && param.value.length > 0)) {
            return param.param && param.param.trim() !== "" && param.operator && param.operator.trim() !== "";
          }
          return true; // Empty parameters are allowed (will be filtered out)
        });
      });
    });
  };

  const saveFunnels = async (funnelConfig, experimentId, toast) => {
    if (!funnelConfig || funnelConfig.length === 0) {
      return;
    }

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
        experiment: experimentId,
        index: funnel.index !== undefined ? funnel.index : i,
        name: funnel.name || "",
        funnel_type: funnel.funnel_type || "direct",
        steps: (cleanedFunnel.steps || []).map((step, stepIndex) => ({
          step_index: stepIndex,
          event_name: step.event,
          event_params: (step.params || []).map((param) => ({
            key: param.param,
            value: Array.isArray(param.value) ? param.value : [],
            operator: param.operator,
          })),
        })),
      };
      
      // Debug log to see the exact payload structure
      console.log(`Saving funnel ${i}:`, payload);
      
      try {
        if (funnel.id) {
          await updateFunnel(funnel.id, payload);
        } else {
          await createFunnel(experimentId, payload);
        }
      } catch (error) {
        console.error(`Error saving funnel ${i}:`, error);
        throw error;
      }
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