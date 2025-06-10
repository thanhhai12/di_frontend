import React from "react";
import PropTypes from "prop-types";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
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
 * @param {('text'|'dropdown'|'date'|'textarea')} [props.type='text'] - Input type
 * @param {Array} [props.options] - Options for dropdown
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.disabled] - Whether the field is disabled
 * @param {boolean} [props.required] - Whether the field is required
 * @param {string} [props.icon] - PrimeIcons class for an icon to display next to the label
 * @param {string} [props.autocomplete] - Autocomplete attribute for input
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
  ...rest
}) => {
  // Memoize class names to prevent unnecessary recalculations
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
        "w-full text-base h-12 transition-all duration-200",
        {
          "p-invalid": error,
          "bg-gray-50": disabled,
        },
        className
      ),
    [error, disabled, className]
  );

  const labelClasses = React.useMemo(
    () =>
      classNames("block text-sm font-medium mb-1.5 transition-colors duration-200", {
        "text-gray-700": !error,
        "text-red-500": error,
      }),
    [error]
  );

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

  // Memoize input rendering to prevent unnecessary re-renders
  const renderInput = React.useCallback(() => {
    const commonProps = {
      id: name,
      name,
      value,
      className: inputClasses,
      disabled,
      "aria-label": label,
      "aria-required": required,
      "aria-invalid": !!error,
      ...rest,
    };

    switch (type) {
      case "dropdown":
        return (
          <div className={inputWrapperClasses}>
            <Dropdown {...commonProps} options={options} onChange={handleDropdownChange} />
          </div>
        );
      case "date":
        return (
          <div className={inputWrapperClasses}>
            <Calendar {...commonProps} onChange={handleDateChange} />
          </div>
        );
      case "textarea":
        return (
          <div className={inputWrapperClasses}>
            <textarea
              {...commonProps}
              onChange={handleTextChange}
              rows={rest.rows || 3}
              className={`${inputClasses} resize-y rounded-md`}
            />
          </div>
        );
      default:
        return (
          <div className={inputWrapperClasses}>
            <InputText {...commonProps} onChange={handleTextChange} />
          </div>
        );
    }
  }, [name, value, onChange, type, options, inputClasses, disabled, label, required, error, inputWrapperClasses, rest]);

  return (
    <div className="field mb-4">
      <label htmlFor={name} className={labelClasses}>
        {icon && <i className={`${icon} mr-2`} />} {label}
        {required && (
          <span className="text-red-500 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {renderInput()}
      {error && (
        <small className="p-error block mt-1 text-sm animate-fade-in" role="alert" aria-live="polite">
          {error}
        </small>
      )}
    </div>
  );
};

FormField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.instanceOf(Date)]),
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  type: PropTypes.oneOf(["text", "dropdown", "date", "textarea"]),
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
};

FormField.defaultProps = {
  type: "text",
  className: "",
  disabled: false,
  required: false,
};

export default React.memo(FormField);
