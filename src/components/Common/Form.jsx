import React, { useState, useCallback } from "react";
import { Card } from "primereact/card";
import PropTypes from "prop-types";

/**
 * A modern, responsive form component that can act as a modal dialog or an inline form wrapper.
 * Features enhanced styling, dark mode support, animations, and accessibility improvements.
 *
 * @component
 * @example
 * ```jsx
 * // Modal usage
 * <Form
 *   title="Create User"
 *   onSubmit={handleSubmit}
 *   onClose={handleClose}
 *   loading={isLoading}
 *   error={errorMessage}
 *   size="md"
 *   isModal={true}
 * >
 *   <FormField label="Name" name="name" />
 * </Form>
 *
 * // Inline usage with initial values
 * <Form
 *   title="Edit Item"
 *   onSubmit={handleSubmit}
 *   loading={isLoading}
 *   error={errorMessage}
 *   isModal={false}
 *   initialValues={{ itemName: "Existing Item" }}
 * >
 *   <FormField label="Item Name" name="itemName" />
 * </Form>
 * ```
 */
const Form = ({
  // Required props
  title,
  onSubmit,

  // Optional props with defaults
  onClose,
  loading = false,
  error = null,
  children,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
  showCancel = true,
  showCloseButton = true,
  isModal = true,
  initialValues = {},

  // Styling props
  className = "",
  titleClassName = "sm:text-lg md:text-xl text-gray-900 font-semibold",
  childrenClassName = "",
  size = "md", // sm, md, lg, xl
  position = "center", // center, top, bottom (only for modal)

  // Customization props
  headerIcon = null,
  submitIcon = "pi pi-check-circle",
  cancelIcon = "pi pi-times",
  loadingIcon = "pi pi-spin pi-spinner",
  loadingText = "Processing...",

  // New prop for controlling submit button visibility (still here for compatibility, but custom `footer` takes precedence)
  showSubmit = true, // Defaults to true

  // New prop for custom footer content
  footer = null, // Allows passing custom footer content

  // Animation props (only for modal)
  animation = "fadeIn",
  closeOnBackdropClick = true,
  // Additional props
  disabled = false,
  footerClassName = "",
}) => {
  const [localFormData, setLocalFormData] = useState(initialValues);
  // Size mapping - enhanced for better responsiveness
  const sizeClasses = {
    sm: "w-full max-w-sm sm:max-w-md",
    md: "w-full max-w-lg sm:max-w-xl lg:max-w-2xl",
    lg: "w-full max-w-2xl sm:max-w-3xl lg:max-w-4xl",
    xl: "w-full max-w-4xl sm:max-w-5xl lg:max-w-6xl",
  };

  // Position mapping with improved responsive positioning
  const positionClasses = {
    center: "items-center justify-center",
    top: "items-start justify-center pt-8 sm:pt-16",
    bottom: "items-end justify-center pb-8 sm:pb-16",
  };

  // Animation classes for smooth transitions
  const animationClasses = {
    fadeIn: "animate-fadeIn",
    slideIn: "animate-slideInUp",
    scaleIn: "animate-scaleIn",
  };
  const header = (
    <div className={`flex items-center justify-between ${isModal
        ? "px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-900"
        : "px-2 py-3"
      } transition-colors duration-200`}
    >
      <div className="flex items-center space-x-3">
        {headerIcon || (
          isModal ? (
            <div className="w-1 h-8 bg-gradient-to-b from-indigo-500 to-indigo-600 rounded-full shadow-sm"></div>
          ) : null
        )}        {title && (
          <h2
            id="form-title"
            className={`${titleClassName} text-gray-900 dark:text-gray-100 transition-colors duration-200`}
          >
            {title}
          </h2>
        )}
      </div>      {isModal && showCloseButton && onClose && (
        <button
          onClick={onClose}
          className="p-2 rounded-lg text-gray-400 dark:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors duration-200"
          aria-label="Close form"
        >
          <svg
            className="w-5 h-5 transition-colors duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );

  const handleChange = useCallback((name, value) => {
    setLocalFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmitInternal = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(e);
    }
  };

  // Memoize the onChange handler for FormField children
  const getChildOnChange = useCallback(
    (childName) => {
      return (e) => {
        const valueToPass = e.target ? e.target.value : e.value; // Handle standard input and primereact dropdown/calendar
        handleChange(childName, valueToPass);
      };
    },
    [handleChange]
  ); // Dependency on memoized handleChange

  // Clone children and inject props
  const childrenWithProps = React.Children.map(children, (child) => {
    if (React.isValidElement(child) && child.type && child.type.name === "FormField") {
      return React.cloneElement(child, {
        value: localFormData[child.props.name] || "",
        onChange: getChildOnChange(child.props.name), // Use the memoized onChange handler
      });
    }
    return child;
  }); const formContent = (
    <Card
      className={`
        ${isModal ? sizeClasses[size] : "w-full"} 
        ${isModal ? "mx-4 my-4" : ""} 
        relative
        ${isModal ? "z-[10000]" : ""} 
        rounded-xl lg:rounded-2xl 
        shadow-2xl
        bg-white dark:bg-gray-800 
        border border-gray-200 dark:border-gray-700
        overflow-hidden 
        transition-all duration-300 ease-out
        ${className}
      `}
      header={header}
      pt={{
        root: { className: "p-0" },
        header: { className: "p-0" },
        content: { className: "p-0" },
        footer: { className: "p-0" },
      }}
    >
      <form onSubmit={handleSubmitInternal} className="space-y-1">        {error && (
        <div className="animate-slideDown px-4 sm:px-6 pt-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400 dark:text-red-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <div className="text-sm font-medium text-red-800 dark:text-red-300" role="alert" aria-live="polite">
                  {Array.isArray(error) ? (
                    <ul className="list-disc pl-5 space-y-1">
                      {error.map((err, index) => (
                        <li key={index}>{err}</li>
                      ))}
                    </ul>
                  ) : (
                    error
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}        <div className={`
          ${isModal ? "px-4 sm:px-6 py-4" : "px-0 py-2"} 
          bg-gray-50 dark:bg-gray-900/50 
          ${childrenClassName}
        `}>
          <div className="space-y-4 sm:space-y-6">
            {childrenWithProps}
          </div>
        </div>        <div
          className={`
            flex flex-col sm:flex-row justify-end gap-3 sm:gap-4
            ${isModal ? "px-4 sm:px-6 py-4 sm:py-5" : "px-2 py-3"} 
            bg-gray-50 dark:bg-gray-900/30
            transition-colors duration-200
            ${footerClassName}
          `}
        >
          {footer ? (
            footer
          ) : (
            <>              {showCancel && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="
                    w-full sm:w-auto
                    inline-flex items-center justify-center 
                    px-4 py-2.5 
                    border border-gray-300 dark:border-gray-600 
                    text-sm font-medium 
                    rounded-lg 
                    text-gray-700 dark:text-gray-300 
                    bg-white dark:bg-gray-700 
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 
                    dark:focus:ring-offset-gray-800
                    transition-all duration-200 
                    shadow-sm
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                disabled={loading || disabled}
              >
                <i className={`${cancelIcon} mr-2 text-sm`}></i>
                {cancelLabel}
              </button>
            )}
              {showSubmit && (
                <button
                  type="submit"
                  disabled={loading || disabled}
                  className="
                    w-full sm:w-auto
                    inline-flex items-center justify-center 
                    px-4 py-2.5 
                    border border-transparent 
                    text-sm font-medium 
                    rounded-lg 
                    text-white 
                    bg-gradient-to-r from-indigo-600 to-indigo-700 
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 
                    dark:focus:ring-offset-gray-800
                    transition-all duration-200 
                    shadow-lg
                    disabled:opacity-50 disabled:cursor-not-allowed
                    disabled:from-indigo-600 disabled:to-indigo-600
                  "
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="animate-pulse">{loadingText}</span>
                    </>
                  ) : (
                    <>
                      <i className={`${submitIcon} mr-2 text-sm`}></i>
                      {submitLabel}
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </form>
    </Card>
  );
  if (isModal) {
    return (
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm flex ${positionClasses[position]} justify-center z-[9999] animate-${animation} overflow-y-auto`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "form-title" : undefined}
      >
        {closeOnBackdropClick && (
          <div
            className="fixed inset-0"
            onClick={onClose}
            aria-label="Close modal by clicking backdrop"
          ></div>
        )}
        {formContent}
      </div>
    );
  } else {
    return formContent;
  }
};

Form.propTypes = {
  // Required props
  title: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,

  // Optional props
  onClose: PropTypes.func,
  loading: PropTypes.bool,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  submitLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  showCancel: PropTypes.bool,
  showCloseButton: PropTypes.bool,
  isModal: PropTypes.bool,
  initialValues: PropTypes.object, // New propType

  // Styling props
  className: PropTypes.string,
  titleClassName: PropTypes.string,
  childrenClassName: PropTypes.string,
  size: PropTypes.oneOf(["sm", "md", "lg", "xl"]), // Only applicable for modal
  position: PropTypes.oneOf(["center", "top", "bottom"]), // Only applicable for modal

  // Customization props
  headerIcon: PropTypes.node,
  submitIcon: PropTypes.string,
  cancelIcon: PropTypes.string,
  loadingIcon: PropTypes.string,
  loadingText: PropTypes.string,

  // New prop for controlling submit button visibility (still here for compatibility, but custom `footer` takes precedence)
  showSubmit: PropTypes.bool, // New propType

  // New prop for custom footer content
  footer: PropTypes.node, // New propType for custom footer

  // Animation props (only for modal)
  animation: PropTypes.string,
  closeOnBackdropClick: PropTypes.bool,
  // Additional props
  disabled: PropTypes.bool,
  footerClassName: PropTypes.string,
};

export default Form;
