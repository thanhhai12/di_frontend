import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { classNames } from 'primereact/utils';
import AlertMessage from './AlertMessage';

/**
 * ProgressDialog - A reusable dialog footer component with progress tracking and actions
 * @param {Object} props - Component props
 * @param {boolean} props.loading - Whether the operation is in progress
 * @param {number} props.progress - Progress percentage (0-100)
 * @param {string} props.currentStep - Current step description
 * @param {Object} props.submitMessage - Submit message object with type and text
 * @param {boolean} props.isFormValid - Whether the form is valid for submission
 * @param {boolean} props.showCreateAnother - Whether to show "Create Another" button
 * @param {Function} props.onSubmit - Submit handler
 * @param {Function} props.onCreateAnother - Create another handler
 * @param {Function} props.onClose - Close handler
 * @param {string} [props.submitLabel] - Custom submit button label
 * @param {string} [props.submitIcon] - Custom submit button icon
 * @param {string} [props.createAnotherLabel] - Custom create another button label
 * @param {string} [props.closeLabel] - Custom close button label
 */
const ProgressDialog = ({
  loading,
  progress,
  currentStep,
  submitMessage,
  isFormValid,
  showCreateAnother,
  onSubmit,
  onCreateAnother,
  onClose,
  submitLabel = 'Submit',
  submitIcon = 'pi pi-check',
  createAnotherLabel = 'Create Another',
  closeLabel = 'Close'
}) => {
  const isCompleted = progress === 100 && !loading;

  return (
    <div className="flex justify-end items-center pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex flex-col items-end gap-3 w-full">
        {/* Progress Section */}
        {loading && (
          <ProgressSection 
            progress={progress}
            currentStep={currentStep}
          />
        )}
        
        {/* Action Buttons */}
        <div className="flex justify-end w-full gap-3">
          {isCompleted && showCreateAnother ? (
            <CompletedActions
              onCreateAnother={onCreateAnother}
              onClose={onClose}
              createAnotherLabel={createAnotherLabel}
              closeLabel={closeLabel}
            />
          ) : (
            <SubmitAction
              loading={loading}
              isFormValid={isFormValid}
              onSubmit={onSubmit}
              submitLabel={submitLabel}
              submitIcon={submitIcon}
            />
          )}
        </div>
        
        {/* Submit Message */}
        {submitMessage.text && (
          <AlertMessage 
            type={submitMessage.type}
            message={submitMessage.text}
            className="w-full"
          />
        )}
      </div>
    </div>
  );
};

/**
 * ProgressSection - Sub-component for displaying progress
 */
const ProgressSection = ({ progress, currentStep }) => (
  <div className="w-full">
    <div className="flex justify-between items-center mb-2">
      <span className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1 mr-2">
        {currentStep}
      </span>
      <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
        {progress}%
      </span>
    </div>
    <ProgressBar 
      value={progress} 
      className="w-full h-2"
      style={{
        background: 'rgb(229 231 235)', // gray-200
      }}
    />
  </div>
);

/**
 * CompletedActions - Sub-component for completed state actions
 */
const CompletedActions = ({ 
  onCreateAnother, 
  onClose, 
  createAnotherLabel, 
  closeLabel 
}) => (
  <>
    <Button
      type="button"
      label={createAnotherLabel}
      icon="pi pi-plus"
      outlined
      className="px-6 py-2 text-base font-medium rounded-lg transition-all duration-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
      onClick={onCreateAnother}
    />
    <Button
      type="button"
      label={closeLabel}
      icon="pi pi-times"
      className="px-6 py-2 text-base font-medium rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition-all duration-200"
      onClick={onClose}
    />
  </>
);

/**
 * SubmitAction - Sub-component for submit action
 */
const SubmitAction = ({ 
  loading, 
  isFormValid, 
  onSubmit, 
  submitLabel, 
  submitIcon 
}) => {
  const getSubmitButtonState = () => {
    if (loading) {
      return {
        label: 'Processing...',
        icon: 'pi pi-spinner pi-spin',
        disabled: true,
        className: 'bg-indigo-600 text-white cursor-not-allowed opacity-75'
      };
    }
    
    if (!isFormValid) {
      return {
        label: submitLabel,
        icon: submitIcon,
        disabled: true,
        className: 'bg-gray-400 text-gray-700 cursor-not-allowed'
      };
    }
    
    return {
      label: submitLabel,
      icon: submitIcon,
      disabled: false,
      className: 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg'
    };
  };

  const buttonState = getSubmitButtonState();

  return (
    <Button
      type="submit"
      label={buttonState.label}
      icon={buttonState.icon}
      disabled={buttonState.disabled}
      className={classNames(
        'px-8 py-2 text-base font-medium rounded-lg transition-all duration-200',
        buttonState.className
      )}
      onClick={onSubmit}
      loading={loading}
    />
  );
};

ProgressDialog.propTypes = {
  loading: PropTypes.bool.isRequired,
  progress: PropTypes.number.isRequired,
  currentStep: PropTypes.string.isRequired,
  submitMessage: PropTypes.shape({
    type: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
    text: PropTypes.string,
  }).isRequired,
  isFormValid: PropTypes.bool.isRequired,
  showCreateAnother: PropTypes.bool.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCreateAnother: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  submitLabel: PropTypes.string,
  submitIcon: PropTypes.string,
  createAnotherLabel: PropTypes.string,
  closeLabel: PropTypes.string,
};

ProgressSection.propTypes = {
  progress: PropTypes.number.isRequired,
  currentStep: PropTypes.string.isRequired,
};

CompletedActions.propTypes = {
  onCreateAnother: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  createAnotherLabel: PropTypes.string.isRequired,
  closeLabel: PropTypes.string.isRequired,
};

SubmitAction.propTypes = {
  loading: PropTypes.bool.isRequired,
  isFormValid: PropTypes.bool.isRequired,
  onSubmit: PropTypes.func.isRequired,
  submitLabel: PropTypes.string.isRequired,
  submitIcon: PropTypes.string.isRequired,
};

export default ProgressDialog;
