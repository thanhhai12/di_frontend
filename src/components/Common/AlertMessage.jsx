import PropTypes from 'prop-types';
import { Messages } from 'primereact/messages';
import { useRef, useEffect } from 'react';

/**
 * AlertMessage - A reusable component for inline alert messages
 * @param {Object} props - Component props
 * @param {string} props.message - The message to display
 * @param {('success'|'error'|'warn'|'info')} [props.type='info'] - Alert type
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.dismissible] - Whether the alert can be dismissed
 * @param {Function} [props.onDismiss] - Callback when alert is dismissed
 * @param {boolean} [props.centered] - Whether to center the text
 * @param {string} [props.size] - Size variant ('sm', 'md', 'lg')
 */
const AlertMessage = ({
  message,
  type = 'info',
  className = '',
  dismissible = false,
  onDismiss,
  centered = true,
  size = 'md'
}) => {
  const msgs = useRef(null);

  useEffect(() => {
    if (message && msgs.current) {
      msgs.current.show([{
        severity: type === 'error' ? 'error' : type === 'warning' ? 'warn' : type,
        summary: message,
        closable: dismissible
      }]);
    }
  }, [message, type, dismissible]);

  const handleClear = () => {
    if (onDismiss) {
      onDismiss();
    }
  };

  if (!message) return null;

  const getSizeClass = () => {
    switch (size) {
      case 'sm': return 'text-xs';
      case 'lg': return 'text-base';
      default: return 'text-sm';
    }
  };

  return (
    <div className={`${className} ${getSizeClass()} ${centered ? 'text-center' : ''}`}>
      <Messages 
        ref={msgs} 
        onRemove={handleClear}
      />
    </div>
  );
};

AlertMessage.propTypes = {
  message: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  className: PropTypes.string,
  dismissible: PropTypes.bool,
  onDismiss: PropTypes.func,
  centered: PropTypes.bool,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default AlertMessage;
