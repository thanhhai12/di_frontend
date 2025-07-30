import { useMemo } from "react";

/**
 * Custom hook for filtering experiments
 * Separates filtering logic from component rendering
 */
export const useExperimentFilters = (experiments, searchFilter, statusFilter) => {
  const filteredExperiments = useMemo(() => {
    // Ensure experiments is always an array
    const experimentsArray = Array.isArray(experiments) ? experiments : [];
    let filtered = [...experimentsArray];

    // Apply search filter
    if (searchFilter?.trim()) {
      const search = searchFilter.toLowerCase().trim();
      filtered = filtered.filter(
        (exp) =>
          (exp.name || "").toLowerCase().includes(search) ||
          (exp.experiment_key || "").toLowerCase().includes(search) ||
          (exp.description || "").toLowerCase().includes(search)
      );
    }

    // Apply status filter
    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter((exp) => exp.status === statusFilter);
    }

    return filtered;
  }, [experiments, searchFilter, statusFilter]);

  return filteredExperiments;
};
