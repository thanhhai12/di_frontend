/**
 * Sorts event parameter values with numeric values first (ascending), then alphabetical values
 * @param {Array} values - Array of objects with 'value' property
 * @returns {Array} - Sorted array of values
 */
export const sortEventParamValues = (values) => {
  return values.sort((a, b) => {
    const numA = parseFloat(a.value);
    const numB = parseFloat(b.value);
    const isNumA = !isNaN(numA) && isFinite(numA) && a.value.toString().trim() !== "";
    const isNumB = !isNaN(numB) && isFinite(numB) && b.value.toString().trim() !== "";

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
}; 