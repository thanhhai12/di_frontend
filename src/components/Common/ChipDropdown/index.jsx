import React from "react";
import PropTypes from "prop-types";
import { Dropdown } from "primereact/dropdown";
import "./style.css";

/**
 * ChipDropdown - A reusable dropdown component styled as a chip
 * 
 * This component creates a dropdown that appears as a clean chip without the typical
 * dropdown input styling. It's designed for use cases where you want to add items
 * from a list in a more compact, chip-like interface.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {any} props.value - Current selected value
 * @param {Array} props.options - Array of options to display in the dropdown
 * @param {Function} props.onChange - Callback function called when selection changes
 * @param {string} [props.placeholder] - Text to display in the chip (no default)
 * @param {boolean} [props.filter=true] - Whether to enable search/filter functionality
 * @param {string} [props.filterBy="label"] - Field name to filter by
 * @param {string} [props.filterPlaceholder] - Placeholder text for the search input (no default)
 * @param {boolean} [props.showClear=false] - Whether to show a clear button
 * @param {Function} [props.itemTemplate] - Custom template function for dropdown items
 * @param {string} [props.className="w-auto"] - Additional CSS classes
 * @param {boolean} [props.disabled=false] - Whether the dropdown is disabled
 * 
 * @example
 * ```jsx
 * <ChipDropdown
 *   value={selectedValue}
 *   options={metricOptions}
 *   onChange={(e) => setSelectedValue(e.value)}
 *   placeholder="Add Metric(s)"
 *   filterPlaceholder="Search metrics..."
 *   itemTemplate={(option) => (
 *     <div className="flex items-center gap-2">
 *       <span>{option.label}</span>
 *     </div>
 *   )}
 * />
 * ```
 */
const ChipDropdown = ({
  value,
  options,
  onChange,
  placeholder,
  filter = true,
  filterBy = "label",
  filterPlaceholder,
  showClear = false,
  itemTemplate,
  className = "w-auto",
  disabled = false,
}) => {
  return (
    <Dropdown
      value={value}
      options={options}
      onChange={onChange}
      placeholder={placeholder}
      className={`${className} chip-dropdown`}
      filter={filter}
      filterBy={filterBy}
      filterPlaceholder={filterPlaceholder}
      showClear={showClear}
      disabled={disabled}
      itemTemplate={itemTemplate}
      valueTemplate={() => (
        <div className="inline-flex items-center gap-1 px-1 py-1 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300 transition-colors hover:text-gray-800 dark:hover:text-gray-100">
          <i className="pi pi-plus text-sm"></i>
          <span>{placeholder}</span>
        </div>
      )}
    />
  );
};

export default ChipDropdown;
