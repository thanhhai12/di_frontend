import React from 'react';
import PropTypes from 'prop-types';
import SectionHeader from './SectionHeader';

/**
 * SqlPreview - A component for displaying SQL code with validation status
 * @param {Object} props - Component props
 * @param {string} props.sql - The SQL query string to display
 * @param {string} [props.title] - Title for the preview section
 * @param {boolean} [props.validated] - Whether the SQL is validated
 * @param {string} [props.helpText] - Help text to display below the SQL
 * @param {string} [props.className] - Additional CSS classes
 */
const SqlPreview = ({
  sql,
  title = "SQL Preview",
  validated = false,
  helpText,
  className = ""
}) => {
  if (!sql) return null;

  return (
    <div className={`space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6 ${className}`}>      
      <SqlCodeDisplay sql={sql} />
      
      {helpText && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {helpText}
          </p>
        </div>
      )}
    </div>
  );
};

/**
 * SqlCodeDisplay - Sub-component for displaying the actual SQL code
 */
const SqlCodeDisplay = ({ sql }) => {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy SQL:', err);
    }
  };

  return (
    <div className="relative group">
      <div className="p-4 bg-gray-900 rounded-lg border-l-4 border-green-500 overflow-hidden">
        <div className="flex items-start justify-between mb-2">
          <span className="text-xs text-gray-400 uppercase tracking-wide font-medium">
            SQL Query
          </span>
          <button
            onClick={copyToClipboard}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-white"
            title="Copy SQL to clipboard"
          >
            <i className={`text-sm ${copied ? 'pi pi-check text-green-400' : 'pi pi-copy'}`} />
          </button>
        </div>
        
        <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed">
          {sql}
        </pre>
      </div>
      
      {copied && (
        <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded shadow-lg animate-fade-in">
          Copied!
        </div>
      )}
    </div>
  );
};

SqlPreview.propTypes = {
  sql: PropTypes.string.isRequired,
  title: PropTypes.string,
  validated: PropTypes.bool,
  helpText: PropTypes.string,
  className: PropTypes.string,
};

SqlCodeDisplay.propTypes = {
  sql: PropTypes.string.isRequired,
};

export default SqlPreview;
