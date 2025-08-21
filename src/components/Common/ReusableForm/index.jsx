import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';

/**
 * Reusable form component with validation and common field types
 */
const ReusableForm = ({
  fields = [],
  initialData = {},
  onSubmit,
  onCancel,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
  loading = false,
  validationRules = {},
  className = "",
}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});

  // Validate a single field
  const validateField = (fieldName, value) => {
    const rules = validationRules[fieldName];
    if (!rules) return null;

    if (rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
      return `${fieldName} is required`;
    }

    if (rules.minLength && value && value.length < rules.minLength) {
      return `${fieldName} must be at least ${rules.minLength} characters`;
    }

    if (rules.maxLength && value && value.length > rules.maxLength) {
      return `${fieldName} must not exceed ${rules.maxLength} characters`;
    }

    if (rules.pattern && value && !rules.pattern.test(value)) {
      return rules.patternMessage || `${fieldName} format is invalid`;
    }

    if (rules.custom && typeof rules.custom === 'function') {
      return rules.custom(value, formData);
    }

    return null;
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    fields.forEach(field => {
      const error = validateField(field.name, formData[field.name]);
      if (error) {
        newErrors[field.name] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  // Handle field change
  const handleChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));

    // Clear error for this field
    if (errors[fieldName]) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: null
      }));
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  // Render field based on type
  const renderField = (field) => {
    const { name, label, type, options, placeholder, disabled, ...fieldProps } = field;
    const hasError = !!errors[name];
    const value = formData[name] || '';

    const commonProps = {
      id: name,
      value,
      onChange: (e) => handleChange(name, e.target.value),
      className: classNames('w-full', { 'p-invalid': hasError }),
      disabled: disabled || loading,
      placeholder: placeholder || `Enter ${label.toLowerCase()}`,
      ...fieldProps
    };

    switch (type) {
      case 'text':
      case 'email':
      case 'password':
        return (
          <InputText
            {...commonProps}
            type={type}
          />
        );

      case 'textarea':
        return (
          <InputTextarea
            {...commonProps}
            rows={4}
          />
        );

      case 'select':
        return (
          <Dropdown
            {...commonProps}
            options={options || []}
            onChange={(e) => handleChange(name, e.value)}
            value={value}
          />
        );

      case 'multiselect':
        return (
          <MultiSelect
            {...commonProps}
            options={options || []}
            onChange={(e) => handleChange(name, e.value)}
            value={value || []}
          />
        );

      case 'date':
        return (
          <Calendar
            {...commonProps}
            onChange={(e) => handleChange(name, e.value)}
            value={value ? new Date(value) : null}
            showIcon
          />
        );

      case 'checkbox':
        return (
          <Checkbox
            {...commonProps}
            onChange={(e) => handleChange(name, e.checked)}
            checked={!!value}
          />
        );

      default:
        return (
          <InputText
            {...commonProps}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      {fields.map((field) => (
        <div key={field.name} className="field">
          <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-2">
            {field.label}
            {validationRules[field.name]?.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </label>
          
          {renderField(field)}
          
          {field.description && (
            <small className="block mt-1 text-gray-500">{field.description}</small>
          )}
          
          {errors[field.name] && (
            <small className="block mt-1 text-red-600">{errors[field.name]}</small>
          )}
        </div>
      ))}

      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button
            type="button"
            label={cancelLabel}
            icon="pi pi-times"
            className="p-button-outlined"
            onClick={onCancel}
            disabled={loading}
          />
        )}
        
        <Button
          type="submit"
          label={submitLabel}
          icon="pi pi-check"
          loading={loading}
        />
      </div>
    </form>
  );
};

export default ReusableForm;
