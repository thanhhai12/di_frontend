// Chart utility functions for AbTestExperiment components

// Transform data for compare mode
export const transformDataForCompareMode = (data, compareMode) => {
  if (!compareMode || !data?.data || data.data.length === 0) {
    return data?.data || [];
  }

  const baselineTrace = data.data.find((t) => t.name === "Baseline");
  if (!baselineTrace) return data.data;

  return data.data.map((trace) => {
    if (trace.name === "Baseline") {
      // Baseline should always be 0% in compare mode
      return {
        ...trace,
        y: trace.y.map(() => 0),
      };
    } else {
      // For variants, calculate relative change vs baseline
      return {
        ...trace,
        y: trace.y.map((yValue, index) => {
          const baselineValue = baselineTrace.y[index];
          if (baselineValue && baselineValue !== null && baselineValue !== 0) {
            const relativeChange = (yValue / baselineValue - 1) * 100;
            return relativeChange;
          }
          return null;
        }),
      };
    }
  });
};

// Calculate Y-axis range for compare mode
export const getCompareModeYAxisRange = (transformedData, compareMode) => {
  if (!compareMode || !transformedData || transformedData.length === 0) {
    return { min: undefined, max: undefined };
  }

  // Find min and max values across all series
  let minValue = Infinity;
  let maxValue = -Infinity;

  transformedData.forEach((trace) => {
    trace.y.forEach((value) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        minValue = Math.min(minValue, value);
        maxValue = Math.max(maxValue, value);
      }
    });
  });

  // Add some padding and ensure reasonable bounds
  const padding = Math.max(5, Math.abs(maxValue - minValue) * 0.1);
  minValue = Math.max(-100, minValue - padding);
  maxValue = Math.min(100, maxValue + padding);

  return { min: minValue, max: maxValue };
};

// Create tooltip formatter
export const createTooltipFormatter = (isCompareMode) => {
  return function (params) {
    let result = `<div style="font-weight: 600; margin-bottom: 8px; color: #ffffff;">${params[0].axisValue}</div>`;
    params.forEach((param) => {
      let displayValue;
      if (isCompareMode) {
        if (param.seriesName === "Baseline") {
          displayValue = "0% (baseline)";
        } else {
          // For variants in compare mode, show the percentage change
          if (Array.isArray(param.value)) {
            const changeValue = param.value[1];
            displayValue =
              typeof changeValue === "number" ? `${changeValue > 0 ? "+" : ""}${changeValue.toFixed(2)}%` : "N/A";
          } else if (typeof param.value === "number") {
            displayValue = `${param.value > 0 ? "+" : ""}${param.value.toFixed(2)}%`;
          } else {
            displayValue = "N/A";
          }
        }
      } else {
        // Original tooltip logic for non-compare mode
        if (Array.isArray(param.value)) {
          displayValue = typeof param.value[1] === "number" ? param.value[1].toFixed(3) : param.value[1];
        } else if (typeof param.value === "string" && param.value.includes(",")) {
          const parts = param.value.split(",");
          const numericValue = parseFloat(parts[1]);
          displayValue = isNaN(numericValue) ? param.value : numericValue.toFixed(3);
        } else if (typeof param.value === "number") {
          displayValue = param.value.toFixed(3);
        } else {
          displayValue = param.value;
        }
      }

      const color = param.color || "#ffffff";
      const seriesName = param.seriesName;

      result += `
        <div style="display: flex; align-items: center; margin: 4px 0;">
          <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${color}; margin-right: 8px;"></span>
          <span style="color: #ffffff; font-weight: 500;">${seriesName}:</span>
          <span style="color: #ffffff; font-weight: 600; margin-left: 8px;">${displayValue}</span>
        </div>
      `;
    });
    return result;
  };
};
