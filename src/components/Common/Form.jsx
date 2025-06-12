import React, { useState, useCallback } from "react";
import { Card } from "primereact/card";
import { Message } from "primereact/message";
import { Divider } from "primereact/divider";
import PropTypes from "prop-types";

/**
 * A reusable form component that can act as a modal dialog or an inline form wrapper.
 * It manages its own state for form fields based on initialValues and injects necessary props into FormField children.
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
  hideDivider = false,
  footerClassName = "",
}) => {
  const [localFormData, setLocalFormData] = useState(initialValues);

  // Size mapping
  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
  };

  // Position mapping (only for modal)
  const positionClasses = {
    center: "items-center",
    top: "items-start pt-16",
    bottom: "items-end pb-16",
  };

  const header = (
    <div
      className={`text-xl text-bold flex items-center justify-between ${
        isModal ? "py-3 border-b border-gray-100" : "py-2"
      }`}
    >
      <div className="flex items-center space-x-2">
        {headerIcon || (isModal ? <div className="w-1 h-8 bg-indigo-500 rounded-full"></div> : null)}
        {title && <h2 className={titleClassName}>{title}</h2>}
      </div>
      {isModal && showCloseButton && onClose && (
        <button
          onClick={onClose}
          className="p-1 mr-4 rounded-full"
          aria-label="Close form"
        >
          <i className="pi pi-times text-sm text-gray-500 hover:text-white hover:bg-red-600 hover:rounded-md p-1"></i>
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
  });

  const formContent = (
    <Card
      className={`w-full ${isModal ? sizeClasses[size] : ""} ${isModal ? "mx-4" : ""} relative ${
        isModal ? "z-[10000]" : ""
      } rounded-xl shadow-2xl bg-white overflow-hidden ${className}`}
      header={header}
      pt={{
        root: { className: "p-0" },
        header: { className: "p-0" },
        content: { className: "p-0" },
        footer: { className: "p-0" },
      }}
    >
      <form onSubmit={handleSubmitInternal} className="space-y-2">
        {error && (
          <div className="animate-slideDown px-4 pt-2">
            <Message severity="error" text={error} className="w-full" />
          </div>
        )}

        <div className={`${isModal ? "px-4" : "px-0"} ${childrenClassName}`}>{childrenWithProps}</div>

        {!hideDivider && <Divider className="my-2" />}

        <div
          className={`flex justify-end gap-2 ${
            isModal ? "p-3" : "p-2"
          } sticky bottom-0 bg-white z-10 ${footerClassName}`}
        >
          {footer ? (
            footer
          ) : (
            <>
              {showCancel && onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center px-3 py-2 border border-gray-200 text-sm font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                  disabled={loading || disabled}
                >
                  <i className={`${cancelIcon} mr-1.5 text-sm`}></i>
                  {cancelLabel}
                </button>
              )}
              {showSubmit && (
                <button
                  type="submit"
                  disabled={loading || disabled}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600"
                >
                  {loading ? (
                    <>
                      <i className={`${loadingIcon} mr-1.5 text-sm`}></i>
                      <span className="animate-pulse">{loadingText}</span>
                    </>
                  ) : (
                    <>
                      <i className={`${submitIcon} mr-1.5 text-sm`}></i>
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
      >
        {closeOnBackdropClick && <div className="fixed inset-0" onClick={onClose}></div>}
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
  hideDivider: PropTypes.bool,
  footerClassName: PropTypes.string,
};

export default Form;
