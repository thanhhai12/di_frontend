import React, { useState, useCallback, useEffect, useRef } from "react";

/**
 * JsonBlock - A reusable component for JSON input and formatting
 * @param {Object} props - Component props
 * @param {string} props.value - The JSON string to display
 * @param {Function} props.onChange - Callback when the value changes
 * @param {string} [props.error] - Error message to display
 * @param {string} [props.label] - Label for the input
 * @param {string} [props.placeholder] - Placeholder text
 * @param {string} [props.className] - Additional CSS classes
 * @param {number} [props.rows] - Number of rows in the textarea
 * @param {boolean} [props.readOnly] - Whether the input is read-only
 * @param {boolean} [props.showLineNumbers] - Whether to show line numbers
 * @param {boolean} [props.autoFormat] - Whether to auto-format the JSON
 */
const JsonBlock = ({
  value,
  onChange,
  error,
  label,
  placeholder = "Enter JSON configuration",
  className = "",
  rows = 10,
  readOnly = false,
  showLineNumbers = true,
  autoFormat = true,
}) => {
  const [isFormatted, setIsFormatted] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null); // Validate JSON
  const validateJson = useCallback((jsonString) => {
    if (!jsonString.trim()) {
      setLocalError(null);
      return true;
    }

    try {
      JSON.parse(jsonString);
      setLocalError(null);
      return true;
    } catch (err) {
      setLocalError(`Invalid JSON: ${err.message}`);
      return false;
    }
  }, []);

  const formatJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (error) {
      console.error("Error formatting JSON:", error);
      return jsonString;
    }
  };

  const minifyJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed);
    } catch (error) {
      console.error("Error minifying JSON:", error);
      return jsonString;
    }
  };

  const handleToggleFormat = () => {
    if (value && validateJson(value)) {
      const newValue = isFormatted ? minifyJson(value) : formatJson(value);
      onChange(newValue);
      setIsFormatted(!isFormatted);
    }
  };
  const handleValueChange = (newValue) => {
    // Set typing state and clear any previous timeout
    setIsTyping(true);
    setLocalError(null); // Clear any existing errors while typing

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Update the value
    onChange(newValue);

    // Set a timeout to validate after user stops typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      // Only validate after user stops typing
      validateJson(newValue);
    }, 1500); // 1.5 second debounce to give user more time
  };

  const handleKeyDown = (e) => {
    // Auto-indent on Enter
    if (e.key === "Enter" && isFormatted) {
      e.preventDefault();
      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const lines = value.substring(0, start).split("\n");
      const currentLine = lines[lines.length - 1];
      const indent = currentLine.match(/^\s*/)[0];

      // Add extra indent if line ends with { or [
      const extraIndent = currentLine.trim().endsWith("{") || currentLine.trim().endsWith("[") ? "  " : "";

      const newValue = value.substring(0, start) + "\n" + indent + extraIndent + value.substring(end);
      onChange(newValue);

      // Set cursor position
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length;
      }, 0);
    }

    // Tab for indentation
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = value.substring(0, start) + "  " + value.substring(end);
      onChange(newValue);

      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };
  // Auto-format on mount if value is valid JSON
  useEffect(() => {
    if (value && autoFormat) {
      try {
        JSON.parse(value); // Just check if valid without showing errors
        const formatted = formatJson(value);
        if (formatted !== value) {
          setIsFormatted(true);
        }
      } catch (e) {
        // Ignore formatting errors but don't show error on initial mount
        setIsFormatted(false);
      }
    }
  }, []);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);
  // Only display errors if we're not actively typing
  const displayError = isTyping ? null : error || localError;

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        {label && <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200">{label}</label>}
        <div className="flex items-center space-x-3">
          {/* Format Status */}
          {isFormatted && (
            <span className="inline-flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              Formatted
            </span>
          )}

          {/* Validation Status */}
          {value && !displayError && (
            <span className="inline-flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
              </svg>
              Valid JSON
            </span>
          )}

          {/* Format Toggle */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">Format</span>
            <button
              type="button"
              onClick={handleToggleFormat}
              disabled={readOnly || !value || !!displayError}
              className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed ${
                isFormatted ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-600"
              }`}
              role="switch"
              aria-checked={isFormatted}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isFormatted ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
      {/* Editor Container */}
      <div
        className={`relative rounded-lg border transition-all duration-200 ${
          isFocused
            ? "border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/20 dark:ring-indigo-400/20"
            : displayError
            ? "border-red-300 dark:border-red-600"
            : "border-gray-300 dark:border-gray-600"
        } ${readOnly ? "bg-gray-50 dark:bg-gray-800/50" : "bg-white dark:bg-gray-800"}`}
      >
        {/* Line Numbers (if enabled) */}
        {showLineNumbers && value && (
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gray-50 dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-700 rounded-l-lg">
            <div className="p-3 font-mono text-xs text-gray-400 dark:text-gray-500 leading-5">
              {value.split("\n").map((_, index) => (
                <div key={index} className="text-right">
                  {index + 1}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Textarea */}
        <textarea
          value={value}
          onChange={(e) => handleValueChange(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            // Clear error when focusing to give user a fresh start
            setLocalError(null);
          }}
          onBlur={() => {
            setIsFocused(false);
            setIsTyping(false);
            // Clear timeout and validate when user leaves the field
            if (typingTimeoutRef.current) {
              clearTimeout(typingTimeoutRef.current);
            }
            if (value) validateJson(value);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full font-mono text-sm p-3 bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none resize-none rounded-lg ${
            showLineNumbers && value ? "pl-16" : ""
          } ${isFormatted ? "whitespace-pre" : ""}`}
          placeholder={placeholder}
          style={{
            tabSize: 2,
            lineHeight: "1.25rem",
          }}
          rows={rows}
          readOnly={readOnly}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />

        {/* Error Overlay */}
        {displayError && (
          <div className="absolute inset-0 bg-red-50/90 dark:bg-red-900/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg border border-red-200 dark:border-red-700 max-w-md mx-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-200">JSON Error</h3>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-1 break-words">{displayError}</p>
                </div>
                <button
                  onClick={() => setLocalError(null)}
                  className="flex-shrink-0 text-red-400 hover:text-red-500 transition-colors duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>{" "}
      {/* Footer Info */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center space-x-4">
          {value && (
            <>
              <span>{value.split("\n").length} lines</span>
              <span>{value.length} characters</span>
              {isTyping && <span className="text-indigo-500 animate-pulse">Typing...</span>}
            </>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-600 dark:text-gray-100 dark:border-gray-500">
            Tab
          </kbd>
          <span>to indent</span>
        </div>
      </div>
    </div>
  );
};

export default JsonBlock;
