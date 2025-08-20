/**
 * Date formatting utilities for consistent date display across the application
 */

/**
 * Month abbreviations for date formatting
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Supported date format patterns
 */
export const DATE_FORMATS = {
  DD_MMM_YYYY: "DD-MMM-YYYY", // 01-Jul-2025
  DD_MMM_YY: "DD-MMM-YY", // 01-Jul-25
  MMM_DD: "MMM-DD", // Jul-01
  DD_MMM: "DD-MMM", // 01-Jul
  MMM_YYYY: "MMM-YYYY", // Jul-2025
  MMM_YY: "MMM-YY", // Jul-25
};

/**
 * Formats a date string into a shorter, more readable format
 * @param {string|Date} dateInput - Date string or Date object to format
 * @param {string} format - Format pattern (use DATE_FORMATS constants)
 * @returns {string} Formatted date string or original input if formatting fails
 */
export const formatDateLabel = (dateInput, format = DATE_FORMATS.DD_MMM_YYYY) => {
  if (!dateInput) return dateInput;

  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return dateInput; // Return original if invalid date

    const day = date.getDate().toString().padStart(2, "0");
    const month = MONTHS[date.getMonth()];
    const year = date.getFullYear();
    const shortYear = year.toString().slice(-2);

    // Support different date formats
    switch (format) {
      case DATE_FORMATS.DD_MMM_YYYY:
        return `${day}-${month}-${year}`;
      case DATE_FORMATS.DD_MMM_YY:
        return `${day}-${month}-${shortYear}`;
      case DATE_FORMATS.MMM_DD:
        return `${month}-${day}`;
      case DATE_FORMATS.DD_MMM:
        return `${day}-${month}`;
      case DATE_FORMATS.MMM_YYYY:
        return `${month}-${year}`;
      case DATE_FORMATS.MMM_YY:
        return `${month}-${shortYear}`;
      default:
        return `${day}-${month}-${year}`;
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn("Date formatting error:", error);
    }
    return dateInput; // Return original string if formatting fails
  }
};

/**
 * Creates a date formatter function with a specific format
 * Useful for React components and callbacks
 * @param {string} format - Format pattern (use DATE_FORMATS constants)
 * @returns {Function} Date formatter function
 */
export const createDateFormatter = (format = DATE_FORMATS.DD_MMM_YYYY) => {
  return (dateInput) => formatDateLabel(dateInput, format);
};

/**
 * Checks if a string appears to be a date
 * @param {string} str - String to check
 * @returns {boolean} True if string appears to be a date
 */
export const isDateString = (str) => {
  if (typeof str !== "string") return false;

  // Common date patterns
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}/, // YYYY-MM-DD
    /^\d{2}\/\d{2}\/\d{4}/, // MM/DD/YYYY
    /^\d{4}\/\d{2}\/\d{2}/, // YYYY/MM/DD
    /^\d{4}-\d{2}-\d{2}T/, // ISO format
  ];

  return datePatterns.some((pattern) => pattern.test(str)) && !isNaN(new Date(str).getTime());
};

/**
 * Auto-detects and formats dates in an array of values
 * @param {Array} values - Array of values that might contain dates
 * @param {string} format - Format pattern (use DATE_FORMATS constants)
 * @returns {Array} Array with dates formatted
 */
export const autoFormatDates = (values, format = DATE_FORMATS.DD_MMM_YYYY) => {
  return values.map((value) => {
    if (isDateString(value)) {
      return formatDateLabel(value, format);
    }
    return value;
  });
};

export default {
  formatDateLabel,
  createDateFormatter,
  isDateString,
  autoFormatDates,
  DATE_FORMATS,
};
