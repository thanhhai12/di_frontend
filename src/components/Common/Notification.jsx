import React from 'react';
import PropTypes from 'prop-types';
import { classNames } from 'primereact/utils';

/**
 * Notification - Enhanced toast notification component
 * @param {Object} props - Component props
 * @param {string} props.message - The notification message
 * @param {('success'|'error'|'warning'|'info')} [props.type='success'] - Notification type
 * @param {Function} [props.onClose] - Close callback
 * @param {number} [props.duration=5000] - Auto-close duration in ms (0 = no auto-close)
 * @param {('top-right'|'top-left'|'bottom-right'|'bottom-left'|'top-center'|'bottom-center')} [props.position='top-right'] - Position
 * @param {boolean} [props.persistent=false] - Whether to prevent auto-close on hover
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.showIcon=true] - Whether to show the icon
 * @param {boolean} [props.showClose=true] - Whether to show close button
 */
const Notification = ({ 
  message, 
  type = 'success', 
  onClose, 
  duration = 5000,
  position = 'top-right',
  persistent = false,
  className = '',
  showIcon = true,
  showClose = true
}) => {  const [isHovered, setIsHovered] = React.useState(false);
  const timeoutRef = React.useRef(null);

  // Auto-close functionality with hover pause
  React.useEffect(() => {
    if (duration && onClose) {
      const startTimer = () => {
        timeoutRef.current = setTimeout(() => {
          onClose();
        }, duration);
      };

      const clearTimer = () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };

      // Start timer initially
      startTimer();

      // Pause on hover if not persistent
      if (!persistent && isHovered) {
        clearTimer();
      } else if (!persistent && !isHovered && timeoutRef.current === null) {
        startTimer();
      }

      return clearTimer;
    }
  }, [duration, onClose, isHovered, persistent]);

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          text: 'text-green-700 dark:text-green-300',
          border: 'border-green-200 dark:border-green-800',
          icon: 'text-green-500 dark:text-green-400',
          focusRing: 'focus:ring-green-500'
        };
      case 'error':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          text: 'text-red-700 dark:text-red-300',
          border: 'border-red-200 dark:border-red-800',
          icon: 'text-red-500 dark:text-red-400',
          focusRing: 'focus:ring-red-500'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          text: 'text-yellow-700 dark:text-yellow-300',
          border: 'border-yellow-200 dark:border-yellow-800',
          icon: 'text-yellow-500 dark:text-yellow-400',
          focusRing: 'focus:ring-yellow-500'
        };
      case 'info':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          text: 'text-blue-700 dark:text-blue-300',
          border: 'border-blue-200 dark:border-blue-800',
          icon: 'text-blue-500 dark:text-blue-400',
          focusRing: 'focus:ring-blue-500'
        };
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          text: 'text-gray-700 dark:text-gray-300',
          border: 'border-gray-200 dark:border-gray-800',
          icon: 'text-gray-500 dark:text-gray-400',
          focusRing: 'focus:ring-gray-500'
        };
    }
  };

  const getPositionStyles = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'top-center':
        return 'top-4 left-1/2 transform -translate-x-1/2';
      case 'top-right':
        return 'top-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'bottom-center':
        return 'bottom-4 left-1/2 transform -translate-x-1/2';
      case 'bottom-right':
        return 'bottom-4 right-4';
      default:
        return 'top-4 right-4';
    }
  };

  const renderIcon = () => {
    if (!showIcon) return null;

    const iconProps = {
      className: `h-5 w-5 flex-shrink-0 ${styles.icon}`,
      viewBox: "0 0 20 20",
      fill: "currentColor"
    };

    switch (type) {
      case 'success':
        return (
          <svg {...iconProps}>
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'error':
        return (
          <svg {...iconProps}>
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'warning':
        return (
          <svg {...iconProps}>
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'info':
        return (
          <svg {...iconProps}>
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const styles = getTypeStyles();
  return (
    <div 
      className={classNames(
        'fixed z-[99999] animate-fade-in',
        getPositionStyles(),
        className
      )}
      onMouseEnter={() => !persistent && setIsHovered(true)}
      onMouseLeave={() => !persistent && setIsHovered(false)}
    >
      <div 
        className={classNames(
          'border rounded-lg shadow-lg p-4 max-w-sm min-w-[300px] backdrop-blur-sm',
          'transition-all duration-200 transform hover:scale-105',
          styles.bg,
          styles.border
        )}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div className="flex items-start">
          {showIcon && (
            <div className="flex-shrink-0 mr-3">
              {renderIcon()}
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <p className={classNames(
              'text-sm font-medium leading-relaxed',
              styles.text
            )}>
              {message}
            </p>
          </div>
          
          {showClose && onClose && (
            <div className="ml-3 flex-shrink-0">
              <button
                type="button"
                onClick={onClose}
                className={classNames(
                  'inline-flex rounded-md p-1.5 transition-colors duration-150',
                  'hover:bg-black/10 dark:hover:bg-white/10',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2',
                  styles.focusRing
                )}
                aria-label="Close notification"
              >
                <svg 
                  className={`h-4 w-4 ${styles.icon}`} 
                  viewBox="0 0 20 20" 
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
        
        {/* Progress bar for auto-close */}
        {duration > 0 && !persistent && (
          <div className="mt-2 w-full bg-black/10 dark:bg-white/10 rounded-full h-1 overflow-hidden">
            <div 
              className={classNames(
                'h-full rounded-full transition-all ease-linear',
                {
                  'bg-green-500': type === 'success',
                  'bg-red-500': type === 'error', 
                  'bg-yellow-500': type === 'warning',
                  'bg-blue-500': type === 'info'
                }
              )}
              style={{
                width: isHovered ? '100%' : '0%',
                animationDuration: isHovered ? '0s' : `${duration}ms`,
                animationName: isHovered ? 'none' : 'shrink',
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

Notification.propTypes = {
  message: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  onClose: PropTypes.func,
  duration: PropTypes.number,
  position: PropTypes.oneOf([
    'top-right', 'top-left', 'top-center',
    'bottom-right', 'bottom-left', 'bottom-center'
  ]),
  persistent: PropTypes.bool,
  className: PropTypes.string,
  showIcon: PropTypes.bool,
  showClose: PropTypes.bool,
};

export default Notification;

// CSS-in-JS for progress bar animation
const progressBarStyles = `
  @keyframes shrink {
    from { width: 100%; }
    to { width: 0%; }
  }
`;

// Inject styles into head if not already present
if (typeof window !== 'undefined' && !document.querySelector('#notification-styles')) {
  const style = document.createElement('style');
  style.id = 'notification-styles';
  style.textContent = progressBarStyles;
  document.head.appendChild(style);
}