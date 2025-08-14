import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { MultiSelect } from "primereact/multiselect";
import { classNames } from "primereact/utils";
import {
  generateParameterOptions,
} from "@/components/CustomEvent/utils/customEventUtils";

const EventParamValuesSelector = ({ param, selectedValues, availableValues, onValueChange, error }) => {
  const multiSelectRef = useRef(null);
  const inputId = `param-${param}`;
  const [filteredOptions, setFilteredOptions] = useState(availableValues || []);
  const [filterValue, setFilterValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Ensure selectedValues is always an array to prevent controlled/uncontrolled issues
  const safeSelectedValues = Array.isArray(selectedValues) ? selectedValues : [];

  // Update filtered options when available values change
  useEffect(() => {
    setFilteredOptions(availableValues || []);
  }, [availableValues]);

  // Handle custom filtering with option to add new values
  const handleFilter = (event) => {
    const query = event.filter;
    setFilterValue(query);

    const newOptions = generateParameterOptions(availableValues, query);
    setFilteredOptions(newOptions);
  };

  // Handle selection change - process custom values and keep dropdown open
  const handleSelectionChange = (selectedOptions) => {
    const processedValues = selectedOptions.map((option) => {
      if (option.isCustom) {
        const newOption = { label: option.value, value: option.value };
        if (!availableValues.find((av) => av.value === option.value)) {
          setFilteredOptions((prev) => [...prev.filter((p) => !p.isCustom), newOption]);
        }
        return option.value;
      }
      return option;
    });

    onValueChange(processedValues);

    // Keep the dropdown open after selection
    setTimeout(() => {
      if (multiSelectRef.current && multiSelectRef.current.show) {
        try {
          multiSelectRef.current.show();
        } catch (error) {
          // Ignore any errors from trying to show the dropdown
          console.debug('Could not reopen dropdown:', error);
        }
      }
    }, 100);
  };

  // Handle dropdown hide events - prevent closing in some cases
  const handleHide = () => {
    setIsOpen(false);
  };

  // Handle dropdown show events
  const handleShow = () => setIsOpen(true);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
      <div className="md:flex md:items-center">
        <label htmlFor={inputId} className="text-sm font-medium text-blue-700 dark:text-blue-300 block md:inline">
          {param}:
        </label>
        {safeSelectedValues.length > 0 && (
          <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-1.5 py-0.5 rounded">
            {safeSelectedValues.length}
          </span>
        )}
      </div>

      <div className="md:col-span-3">
        <MultiSelect
          ref={multiSelectRef}
          inputId={inputId}
          name={inputId}
          value={safeSelectedValues}
          options={filteredOptions}
          onChange={(e) => handleSelectionChange(e.value || [])}
          onShow={handleShow}
          onHide={handleHide}
          placeholder={`Select or type ${param.toLowerCase()} values`}
          className={classNames("w-full text-sm", {
            "p-invalid": error,
          })}
          display="chip"
          emptyMessage="Type to add a custom value"
          filter
          onFilter={handleFilter}
          filterPlaceholder={`Search or type new ${param.toLowerCase()} value...`}
          showClear
          maxSelectedLabels={3}
          showSelectAll={(availableValues || []).length > 5}
          virtualScrollerOptions={{ itemSize: 38 }}
          panelClassName="max-h-60 overflow-auto"
          itemTemplate={(option) => (
            <div className="flex items-center py-1 px-2 text-sm">
              {option.isCustom ? (
                <div className="flex items-center w-full">
                  <i className="pi pi-plus-circle text-green-600 mr-2" />
                  <span className="text-green-700 font-medium">{option.label}</span>
                </div>
              ) : (
                <span className="truncate" title={option.label}>
                  {option.label}
                </span>
              )}
            </div>
          )}
        />
        {error && <small className="text-red-500 mt-1 block">{error}</small>}
        <small className="text-gray-500 dark:text-gray-400 mt-1 block">
          You can type custom values if not found in the list
        </small>
      </div>
    </div>
  );
};

EventParamValuesSelector.propTypes = {
  param: PropTypes.string.isRequired,
  selectedValues: PropTypes.array,
  availableValues: PropTypes.array,
  onValueChange: PropTypes.func.isRequired,
  error: PropTypes.string,
};

EventParamValuesSelector.defaultProps = {
  selectedValues: [],
  availableValues: [],
  error: null,
};

export default EventParamValuesSelector;
