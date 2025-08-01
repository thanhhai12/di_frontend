import React from "react";
import PropTypes from "prop-types";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import {
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  getStatusIcon,
  getTypeIcon,
  SOURCE_OPTIONS,
  getSourceColor,
} from "../../../constants";

const AbTestBasicForm = ({ formData, errors, onInputChange, loading }) => {
  return (
    <div className="space-y-4">
      {/* Experiment Name and Source Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Experiment Name */}
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700">
            Display Name <span className="text-red-500">*</span>
          </label>
          <InputText
            id="name"
            value={formData.name}
            onChange={(e) => onInputChange("name", e.target.value)}
            placeholder="Enter a descriptive name for this experiment"
            className={`p-inputtext-sm w-full ${errors.name ? "p-invalid" : ""}`}
            disabled={loading}
          />
          {errors.name && (
            <small className="text-red-600 flex items-center gap-1">
              <i className="pi pi-exclamation-triangle text-xs"></i>
              {errors.name}
            </small>
          )}
        </div>

        {/* Source */}
        <div className="space-y-2">
          <label htmlFor="source" className="block text-sm font-semibold text-gray-700">
            Source
          </label>
          <Dropdown
            id="source"
            value={formData.source}
            options={Array.isArray(SOURCE_OPTIONS) ? SOURCE_OPTIONS : []}
            onChange={(e) => onInputChange("source", e.value)}
            placeholder="Select experiment source"
            className="w-full"
            disabled={loading}
            itemTemplate={(option) => (
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getSourceColor(option.value)}`}></div>
                <span className="text-sm">{option.label}</span>
              </div>
            )}
            valueTemplate={(option) =>
              option ? (
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getSourceColor(option.value)}`}></div>
                  <span className="text-sm">{option.label}</span>
                </div>
              ) : (
                <span className="text-gray-500 text-sm">Select source</span>
              )
            }
          />
        </div>
      </div>

      {/* Status and Type Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Status */}
        <div className="space-y-2">
          <label htmlFor="status" className="block text-sm font-semibold text-gray-700">
            Status <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="status"
            value={formData.status}
            options={Array.isArray(STATUS_OPTIONS) ? STATUS_OPTIONS : []}
            onChange={(e) => onInputChange("status", e.value)}
            placeholder="Select status"
            className={`w-full ${errors.status ? "p-invalid" : ""}`}
            disabled={loading}
            itemTemplate={(option) => (
              <div className="flex items-center gap-2">
                <i className={`pi ${getStatusIcon(option.value)} text-sm`}></i>
                <span className="text-sm">{option.label}</span>
              </div>
            )}
            valueTemplate={(option) =>
              option ? (
                <div className="flex items-center gap-2">
                  <i className={`pi ${getStatusIcon(option.value)} text-sm`}></i>
                  <span className="text-sm">{option.label}</span>
                </div>
              ) : (
                <span className="text-gray-500 text-sm">Select status</span>
              )
            }
          />
          {errors.status && (
            <small className="text-red-600 flex items-center gap-1">
              <i className="pi pi-exclamation-triangle text-xs"></i>
              {errors.status}
            </small>
          )}
        </div>

        {/* Type */}
        <div className="space-y-2">
          <label htmlFor="type" className="block text-sm font-semibold text-gray-700">
            Type <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="type"
            value={formData.type}
            options={Array.isArray(TYPE_OPTIONS) ? TYPE_OPTIONS : []}
            onChange={(e) => onInputChange("type", e.value)}
            placeholder="Select type"
            className={`w-full ${errors.type ? "p-invalid" : ""}`}
            disabled={loading}
            itemTemplate={(option) => (
              <div className="flex items-center gap-2">
                <i className={`pi ${getTypeIcon(option.value)} text-sm`}></i>
                <span className="text-sm">{option.label}</span>
              </div>
            )}
            valueTemplate={(option) =>
              option ? (
                <div className="flex items-center gap-2">
                  <i className={`pi ${getTypeIcon(option.value)} text-sm`}></i>
                  <span className="text-sm">{option.label}</span>
                </div>
              ) : (
                <span className="text-gray-500 text-sm">Select type</span>
              )
            }
          />
          {errors.type && (
            <small className="text-red-600 flex items-center gap-1">
              <i className="pi pi-exclamation-triangle text-xs"></i>
              {errors.type}
            </small>
          )}
        </div>
      </div>

      {/* Timeline and Description Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Timeline Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* Start Date */}
            <div className="space-y-2">
              <label htmlFor="startDate" className="block text-sm font-semibold text-gray-700">
                Start Date
              </label>
              <Calendar
                id="startDate"
                value={formData.start_date}
                onChange={(e) => onInputChange("start_date", e.value)}
                placeholder="Select start date"
                className="w-full"
                showIcon
                disabled={loading}
                dateFormat="dd/mm/yy"
              />
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <label htmlFor="endDate" className="block text-sm font-semibold text-gray-700">
                End Date
              </label>
              <Calendar
                id="endDate"
                value={formData.end_date}
                onChange={(e) => onInputChange("end_date", e.value)}
                placeholder="Select end date (optional)"
                className={`w-full ${errors.end_date ? "p-invalid" : ""}`}
                showIcon
                disabled={loading}
                dateFormat="dd/mm/yy"
              />
              {errors.end_date && (
                <small className="text-red-600 flex items-center gap-1">
                  <i className="pi pi-exclamation-triangle text-xs"></i>
                  {errors.end_date}
                </small>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label htmlFor="description" className="block text-sm font-semibold text-gray-700">
            Description
          </label>
          <InputTextarea
            id="description"
            value={formData.description}
            onChange={(e) => onInputChange("description", e.target.value)}
            placeholder="Enter a detailed description of your experiment goals and hypothesis..."
            className="w-full"
            disabled={loading}
            rows={2}
            autoResize
          />
        </div>
      </div>
    </div>
  );
};

AbTestBasicForm.propTypes = {
  formData: PropTypes.shape({
    name: PropTypes.string,
    source: PropTypes.string,
    status: PropTypes.string,
    type: PropTypes.string,
    start_date: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    end_date: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    description: PropTypes.string,
  }),
  errors: PropTypes.object,
  onInputChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

AbTestBasicForm.defaultProps = {
  formData: {},
  errors: {},
  loading: false,
};

export default AbTestBasicForm;
