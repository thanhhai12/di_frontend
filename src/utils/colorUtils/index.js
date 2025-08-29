/**
 * Convert hex color to rgba with opacity
 * @param {string} hex - The hex color code (e.g. "#ff0000")
 * @param {number} [opacity=0.2] - The opacity value (0 to 1)
 * @returns {string} The rgba color string
 */
const hexToRgba = (hex, opacity = 0.2) => {
  // Remove # if present
  hex = hex.replace("#", "");

  // Parse hex to RGB
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export default hexToRgba;
