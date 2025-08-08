import React from 'react';
import PropTypes from 'prop-types';

/**
 * SqlCodeBlock - A component for displaying SQL code with proper formatting and syntax highlighting
 * @param {Object} props - Component props
 * @param {string} props.sql - The SQL query string to display
 * @param {string} [props.title] - Optional title for the code block
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.showCopyButton=true] - Whether to show copy button
 * @param {boolean} [props.showLineNumbers=false] - Whether to show line numbers
 * @param {number} [props.maxHeight] - Maximum height in pixels
 */
const SqlCodeBlock = ({
  sql,
  title,
  className = "",
  showCopyButton = true,
  showLineNumbers = false,
  maxHeight = 300,
}) => {
  const [copied, setCopied] = React.useState(false);

  // Improved SQL formatting for better readability
  const formatSql = (sqlString) => {
    if (!sqlString) return '';
    
    // Clean up the SQL first
    let formatted = sqlString
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();

    // Apply formatting rules with proper indentation
    formatted = formatted
      // Main SQL keywords
      .replace(/\bSELECT\b/gi, 'SELECT')
      .replace(/\bFROM\b/gi, '\nFROM')
      .replace(/\bWHERE\b/gi, '\nWHERE')
      .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
      .replace(/\bHAVING\b/gi, '\nHAVING')
      .replace(/\bORDER BY\b/gi, '\nORDER BY')
      .replace(/\bLIMIT\b/gi, '\nLIMIT')
      
      // JOIN clauses
      .replace(/\bJOIN\b/gi, '\nJOIN')
      .replace(/\bINNER JOIN\b/gi, '\nINNER JOIN')
      .replace(/\bLEFT JOIN\b/gi, '\nLEFT JOIN')
      .replace(/\bRIGHT JOIN\b/gi, '\nRIGHT JOIN')
      .replace(/\bFULL JOIN\b/gi, '\nFULL JOIN')
      .replace(/\bON\b/gi, '\n  ON')
      
      // Subqueries and operators
      .replace(/\bUNION\b/gi, '\nUNION')
      .replace(/\bINTERSECT\b/gi, '\nINTERSECT')
      .replace(/\bEXCEPT\b/gi, '\nEXCEPT')
      .replace(/\bCASE\b/gi, '\n  CASE')
      .replace(/\bWHEN\b/gi, '\n    WHEN')
      .replace(/\bTHEN\b/gi, ' THEN')
      .replace(/\bELSE\b/gi, '\n    ELSE')
      .replace(/\bEND\b/gi, '\n  END')
      
      // Logical operators and functions
      .replace(/\bAND\b/gi, '\n  AND')
      .replace(/\bOR\b/gi, '\n   OR')
      .replace(/\bNOT\b/gi, 'NOT')
      .replace(/\bIN\b/gi, 'IN')
      .replace(/\bEXISTS\b/gi, 'EXISTS')
      .replace(/\bBETWEEN\b/gi, 'BETWEEN')
      .replace(/\bLIKE\b/gi, 'LIKE')
      .replace(/\bIS NULL\b/gi, 'IS NULL')
      .replace(/\bIS NOT NULL\b/gi, 'IS NOT NULL');

    // Clean up extra spaces and normalize line breaks
    formatted = formatted
      .replace(/\n\s+\n/g, '\n') // Remove empty lines with spaces
      .replace(/\n{3,}/g, '\n\n') // Limit consecutive line breaks
      .trim();

    return formatted;
  };

  // Copy to clipboard functionality
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Simple syntax highlighting for SQL keywords
  const applySyntaxHighlighting = (text) => {
    if (!text) return '';
    
    const keywords = [
      'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'ON',
      'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'UNION', 'INTERSECT', 'EXCEPT',
      'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'AND', 'OR', 'NOT', 'IN', 'EXISTS',
      'BETWEEN', 'LIKE', 'IS', 'NULL', 'INSERT', 'UPDATE', 'DELETE', 'CREATE',
      'ALTER', 'DROP', 'TABLE', 'INDEX', 'VIEW', 'DISTINCT', 'AS', 'COUNT',
      'SUM', 'AVG', 'MIN', 'MAX', 'SUBSTR', 'LENGTH', 'UPPER', 'LOWER'
    ];
    
    let highlighted = text;
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      highlighted = highlighted.replace(regex, 
        `<span class="text-blue-600 dark:text-blue-400 font-semibold">${keyword}</span>`
      );
    });
    
    return highlighted;
  };

  // Format and prepare SQL for display
  const formattedSql = formatSql(sql);
  const lines = formattedSql.split('\n');
  const highlightedSql = applySyntaxHighlighting(formattedSql);

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      {(title || showCopyButton) && (
        <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          {title && (
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {title}
            </h3>
          )}
          {showCopyButton && (
            <button
              onClick={copyToClipboard}
              className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              title="Copy SQL to clipboard"
            >
              {copied ? (
                <>
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Code Content */}
      <div className="relative">
        <div 
          className="overflow-auto"
          style={{ maxHeight: maxHeight ? `${maxHeight}px` : 'none' }}
        >
          <div className="flex">
            {/* Line Numbers */}
            {showLineNumbers && (
              <div className="flex-shrink-0 px-2 py-3 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400 font-mono leading-6">
                  {lines.map((_, index) => (
                    <div key={index} className="text-right">
                      {index + 1}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Code */}
            <div className="flex-1 p-3">
              <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-6">
                <code 
                  dangerouslySetInnerHTML={{ __html: highlightedSql }}
                />
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Footer with query info */}
      <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>SQL Query</span>
          <span>{lines.length} lines</span>
        </div>
      </div>
    </div>
  );
};

SqlCodeBlock.propTypes = {
  sql: PropTypes.string.isRequired,
  title: PropTypes.string,
  className: PropTypes.string,
  showCopyButton: PropTypes.bool,
  showLineNumbers: PropTypes.bool,
  maxHeight: PropTypes.number,
};

export default SqlCodeBlock;
