import React from 'react';
import PropTypes from 'prop-types';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';

/**
 * SlidePanel - A slide-out panel component that appears from the right side using PrimeReact Sidebar
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the panel is open
 * @param {Function} props.onClose - Close callback
 * @param {string} props.title - Panel title
 * @param {React.ReactNode} props.children - Panel content
 * @param {('sm'|'md'|'lg'|'xl'|'2xl')} [props.size='lg'] - Panel size
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.showCloseButton=true] - Whether to show close button
 * @param {React.ReactNode} [props.footer] - Optional footer content
 */
const SlidePanel = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'lg',
  className = '',
  showCloseButton = true,
  footer
}) => {
  const getSizeValue = () => {
    switch (size) {
      case 'sm':
        return '20rem'; // 320px
      case 'md':
        return '28rem'; // 448px
      case 'lg':
        return '32rem'; // 512px
      case 'xl':
        return '36rem'; // 576px
      case '2xl':
        return '42rem'; // 672px
      default:
        return '32rem';
    }
  };
  const customHeader = (
    <div className="flex align-items-center justify-content-between">
      <h2 className="text-xl font-semibold text-900 m-0">
        {title}
      </h2>
    </div>
  );
  return (
    <>
      <style>{`
        .slide-panel .p-sidebar-content {
          display: flex !important;
          flex-direction: column !important;
          height: 100% !important;
          padding: 0 !important;
        }
        .slide-panel-content-wrapper {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 100%;
        }
        .slide-panel-main-content {
          flex: 1;
          overflow-y: auto;
          padding: 1rem;
        }
        .slide-panel-footer {
          flex-shrink: 0;
          border-top: 1px solid var(--surface-border);
          padding: 0.75rem 1rem;
          background: var(--surface-ground);
        }
      `}</style>      <Sidebar
        visible={isOpen}
        position="right"
        onHide={onClose}
        className={`slide-panel ${className}`}
        style={{ width: getSizeValue() }}
        header={customHeader}
        modal
        dismissable
      >
        <div className="slide-panel-content-wrapper">
          {/* Content */}
          <div className="slide-panel-main-content">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="slide-panel-footer">
              {footer}
            </div>
          )}
        </div>
      </Sidebar>
    </>
  );
};

SlidePanel.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', '2xl']),
  className: PropTypes.string,
  showCloseButton: PropTypes.bool,
  footer: PropTypes.node,
};

export default SlidePanel;
