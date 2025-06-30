import React from 'react';
import PropTypes from 'prop-types';
import { Tag } from 'primereact/tag';

const IntegrationBadge = ({ checkName, status, size = 'medium', onClick, showTooltip = false }) => {  const getStatusSeverity = (status) => {
    if (status === true) {
      return 'success';
    } else if (status === false) {
      return 'danger';
    } else {
      return 'secondary';
    }
  };

  const getStatusIcon = (status) => {
    if (status === true) {
      return 'pi pi-check';
    } else if (status === false) {
      return 'pi pi-times';
    } else {
      return 'pi pi-question';
    }
  };  const getTagSize = (size) => {
    switch (size) {
      case 'tiny':
        return { fontSize: '0.625rem', padding: '0.125rem 0.25rem' };
      case 'small':
        return { fontSize: '0.75rem', padding: '0.25rem 0.5rem' };
      case 'large':
        return { fontSize: '0.875rem', padding: '0.5rem 1rem' };
      default:
        return { fontSize: '0.75rem', padding: '0.25rem 0.75rem' };
    }
  };

  const formatCheckName = (name) => {
    // Simplify common check names for better display
    if (name.includes('Basic Configuration')) return 'Required ID Fields';
    
    // For other names, take first 2 words or abbreviate
    const words = name.split(' ');
    if (words.length <= 2) return name;
    return words.slice(0, 2).join(' ');
  };  return (
    <Tag
      value={formatCheckName(checkName)}
      severity={getStatusSeverity(status)}
      icon={getStatusIcon(status)}
      rounded
      className={`transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md hover:scale-105' : ''
      }`}
      style={getTagSize(size)}
      onClick={onClick ? () => onClick(checkName) : undefined}
      title={showTooltip ? checkName : undefined}
      pt={{
        root: {
          role: onClick ? 'button' : undefined,
          tabIndex: onClick ? 0 : undefined,
          onKeyDown: onClick ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick(checkName);
            }
          } : undefined
        }
      }}
    />
  );
};

IntegrationBadge.propTypes = {
  checkName: PropTypes.string.isRequired,
  status: PropTypes.bool,
  size: PropTypes.oneOf(['tiny', 'small', 'medium', 'large']),
  onClick: PropTypes.func,
  showTooltip: PropTypes.bool,
};

export default IntegrationBadge;
