import React from "react";
import PropTypes from "prop-types";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { Calendar } from "primereact/calendar";
import { classNames } from "primereact/utils";

/**
 * FormField - A reusable form field component that supports different input types
 * @param {Object} props - Component props
 * @param {string} props.label - Field label
 * @param {string} props.name - Field name
 * @param {string|number|Date} props.value - Field value
 * @param {Function} props.onChange - Change handler
 * @param {string} [props.error] - Error message
 * @param {('text'|'dropdown'|'multiselect'|'date'|'textarea')} [props.type='text'] - Input type
 * @param {Array} [props.options] - Options for dropdown
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.disabled] - Whether the field is disabled
 * @param {boolean} [props.required] - Whether the field is required
 * @param {string} [props.icon] - PrimeIcons class for an icon to display next to the label
 * @param {string} [props.autocomplete] - Autocomplete attribute for input
 * @param {string} [props.helpText] - Help text to display below the input
 * @param {boolean} [props.filter] - Enable filtering for dropdown
 * @param {string} [props.filterPlaceholder] - Placeholder text for filter input
 * @param {boolean} [props.showClear] - Show clear button for dropdown
 */
const FormField = ({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  options,
  className = "",
  disabled,
  required,
  icon,
  autocomplete,
  helpText,
  filter,
  filterPlaceholder,
  showClear,
  ...rest
}) => {// Memoize class names to prevent unnecessary recalculations
  const inputWrapperClasses = React.useMemo(
    () =>
      classNames("relative transition-all duration-200", {
        "opacity-60": disabled,
      }),
    [disabled]
  );
  const inputClasses = React.useMemo(
    () =>
      classNames(
        "w-full text-base px-4 py-3 rounded-lg border transition-all duration-200",
        "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100",
        "border-gray-300 dark:border-gray-600",
        "focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent",
        "placeholder-gray-500 dark:placeholder-gray-400",
        "shadow-sm focus:shadow-md",
        {
          "border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20": error,
          "bg-gray-100 dark:bg-gray-700 cursor-not-allowed": disabled,
          "min-h-[48px]": type === 'dropdown' || type === 'multiselect' || type === 'date',
        },
        className
      ),
    [error, disabled, className, type]
  );

  const labelClasses = React.useMemo(
    () =>
      classNames(
        "block text-sm font-medium mb-2 transition-colors duration-200",
        "text-gray-700 dark:text-gray-300",
        {
          "text-red-600 dark:text-red-400": error,
        }
      ),
    [error]
  );

  // Handle multiselect change
  const handleMultiSelectChange = (e) => {
    onChange({ name, value: e.value });
  };

  // Handle dropdown change
  const handleDropdownChange = (e) => {
    onChange({ name, value: e.value });
  };

  // Handle date change
  const handleDateChange = (e) => {
    onChange({ name, value: e.value });
  };

  // Handle text input change
  const handleTextChange = (e) => {
    onChange(e);
  };
  // Ensure proper default values for different input types
  const normalizedValue = React.useMemo(() => {
    if (type === 'multiselect') {
      return Array.isArray(value) ? value : [];
    }
    if (type === 'dropdown') {
      return value || null;
    }
    return value || '';
  }, [value, type]);  // Memoize input rendering to prevent unnecessary re-renders
  const renderInput = React.useCallback(() => {
    // Filter out props that shouldn't be passed to DOM elements
    const { 
      placeholder, 
      autoComplete, 
      rows, 
      maxLength, 
      minLength, 
      pattern,
      step,
      min,
      max,
      ...filteredRest 
    } = rest;

    const commonProps = {
      id: name,
      name,
      value: normalizedValue,
      className: inputClasses,
      disabled,
      "aria-label": label,
      "aria-required": required,
      "aria-invalid": !!error,
      placeholder,
      autoComplete,
      maxLength,
      minLength,
      pattern,
      step,
      min,
      max,
    };

    // For PrimeReact components, we need inputId for proper label association
    const primeReactProps = {
      ...commonProps,
      inputId: name, // PrimeReact components use inputId instead of id for the actual input element
      // Don't spread filteredRest here to avoid passing unknown props to PrimeReact components
    };switch (type) {      case "dropdown":
        return (
          <div className={inputWrapperClasses}>
            <Dropdown 
              {...primeReactProps} 
              options={options} 
              onChange={handleDropdownChange}
              filter={filter}
              filterPlaceholder={filterPlaceholder}
              showClear={showClear}
              className={classNames(
                "w-full",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent",
                "shadow-sm focus:shadow-md",
                {
                  "border-red-500 dark:border-red-400": error,
                }
              )}
              panelClassName="z-50"
              itemTemplate={(option) => (
                <div className="flex items-center py-2 px-3 text-sm">
                  <span className="truncate">{option.label}</span>
                </div>
              )}
              valueTemplate={(option, props) => {
                if (option) {
                  return (
                    <div className="flex items-center">
                      <span className="truncate">{option.label}</span>
                    </div>
                  );
                }
                return <span className="text-gray-500">{props.placeholder}</span>;
              }}
            />
          </div>
        );case "multiselect":
        return (
          <div className={inputWrapperClasses}>
            <MultiSelect 
              {...primeReactProps} 
              options={options} 
              onChange={handleMultiSelectChange}
              filter
              display="chip"
              maxSelectedLabels={3}
              showClear
              showSelectAll={false}
              virtualScrollerOptions={{ itemSize: 43 }}
              panelClassName="max-h-72 z-50"
              emptyMessage="No options found"
              filterPlaceholder="Type to search..."
              className={classNames(
                "w-full",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent",
                "shadow-sm focus:shadow-md",
                {
                  "border-red-500 dark:border-red-400": error,
                }
              )}
              itemTemplate={(option) => (
                <div className="flex items-center py-2 px-3 text-sm">
                  <span className="truncate">{option.label}</span>
                </div>
              )}
            />
          </div>
        );      case "date":
        return (
          <div className={inputWrapperClasses}>
            <Calendar 
              {...primeReactProps} 
              onChange={handleDateChange}
              className={classNames(
                "w-full",
                {
                  "p-invalid": error,
                }
              )}
              inputClassName={classNames(
                "w-full text-base px-4 py-3 rounded-lg border transition-all duration-200",
                "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent",
                "placeholder-gray-500 dark:placeholder-gray-400",
                "shadow-sm focus:shadow-md",
                "min-h-[48px]",
                {
                  "border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20": error,
                  "bg-gray-100 dark:bg-gray-700 cursor-not-allowed": disabled,
                }
              )}
              panelClassName="z-50"
              dateFormat="mm/dd/yy"
              showIcon
            />
          </div>
        );      case "textarea":
        return (
          <div className={inputWrapperClasses}>
            <textarea
              {...commonProps}
              onChange={handleTextChange}
              rows={rows || 3}
              className={`${inputClasses} resize-y min-h-[80px]`}
              style={{ resize: 'vertical' }}
            />
          </div>
        );default:
        return (
          <div className={inputWrapperClasses}>
            <InputText 
              {...primeReactProps} 
              onChange={handleTextChange}
              className={classNames(
                "w-full text-base px-4 py-3 rounded-lg border transition-all duration-200",
                "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent",
                "placeholder-gray-500 dark:placeholder-gray-400",
                "shadow-sm focus:shadow-md",
                "min-h-[48px]",
                {
                  "border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20": error,
                  "bg-gray-100 dark:bg-gray-700 cursor-not-allowed": disabled,
                },
                className
              )}
            />
          </div>
        );
    }
  }, [name, normalizedValue, onChange, type, options, inputClasses, disabled, label, required, error, inputWrapperClasses, rest]);
  return (
    <div className="field mb-6">
      <label htmlFor={name} className={labelClasses}>
        {icon && <i className={`${icon} mr-2 text-indigo-600 dark:text-indigo-400`} />} 
        {label}
        {required && (
          <span className="text-red-500 dark:text-red-400 ml-1 text-lg leading-none" aria-hidden="true">
            *
          </span>
        )}      </label>
      {renderInput()}
      {helpText && (
        <div className="mt-1">
          <small className="text-xs text-gray-500 dark:text-gray-400">
            {helpText}
          </small>
        </div>
      )}
      {error && (
        <div className="mt-2 animate-slideDown">
          <div className="flex items-start space-x-2">
            <svg 
              className="w-4 h-4 text-red-500 dark:text-red-400 mt-0.5 flex-shrink-0" 
              fill="currentColor" 
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <small 
              className="text-sm text-red-600 dark:text-red-400 font-medium" 
              role="alert" 
              aria-live="polite"
            >
              {error}
            </small>
          </div>
        </div>
      )}
    </div>
  );
};

FormField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.string, 
    PropTypes.number, 
    PropTypes.instanceOf(Date),
    PropTypes.array
  ]),
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  type: PropTypes.oneOf(["text", "dropdown", "multiselect", "date", "textarea"]),
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    })
  ),
  className: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  icon: PropTypes.string,
  autocomplete: PropTypes.string,
  helpText: PropTypes.string,
  filter: PropTypes.bool,
  filterPlaceholder: PropTypes.string,
  showClear: PropTypes.bool,
};

FormField.defaultProps = {
  type: "text",
  className: "",
  disabled: false,
  required: false,
};

export default React.memo(FormField);
