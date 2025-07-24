import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

const FunnelsStep = ({ formData, errors, onInputChange, loading }) => {
  // Mock funnel data
  const [funnels, setFunnels] = useState([
    {
      id: 1,
      name: "User Onboarding Flow",
      steps: [
        { name: "App Launch", event: "app_launch", status: "Started" },
        { name: "Tutorial Completion", event: "tutorial_complete", status: "Started" },
        { name: "First Action", event: "first_action", status: "Started" },
      ],
      conversionRate: "65%",
      isActive: true
    },
    {
      id: 2,
      name: "Purchase Funnel",
      steps: [
        { name: "Product View", event: "product_view", status: "Started" },
        { name: "Add to Cart", event: "add_to_cart", status: "Started" },
        { name: "Checkout", event: "checkout", status: "Started" },
        { name: "Purchase", event: "purchase", status: "Started" },
      ],
      conversionRate: "12%",
      isActive: false
    }
  ]);

  // Mock funnel step options
  const eventOptions = [
    { label: "App Launch", value: "app_launch" },
    { label: "Tutorial Start", value: "tutorial_start" },
    { label: "Tutorial Complete", value: "tutorial_complete" },
    { label: "First Action", value: "first_action" },
    { label: "Product View", value: "product_view" },
    { label: "Add to Cart", value: "add_to_cart" },
    { label: "Checkout", value: "checkout" },
    { label: "Purchase", value: "purchase" },
  ];

  const statusOptions = [
    { label: "Started", value: "Started" },
    { label: "Completed", value: "Completed" },
    { label: "Dropped", value: "Dropped" },
  ];

  const [newFunnel, setNewFunnel] = useState({
    name: "",
    steps: [{ name: "", event: "", status: "Started" }]
  });

  const addFunnelStep = (funnelIndex) => {
    const updatedFunnels = [...funnels];
    updatedFunnels[funnelIndex].steps.push({
      name: "",
      event: "",
      status: "Started"
    });
    setFunnels(updatedFunnels);
  };

  const removeFunnelStep = (funnelIndex, stepIndex) => {
    const updatedFunnels = [...funnels];
    updatedFunnels[funnelIndex].steps.splice(stepIndex, 1);
    setFunnels(updatedFunnels);
  };

  const updateFunnelStep = (funnelIndex, stepIndex, field, value) => {
    const updatedFunnels = [...funnels];
    updatedFunnels[funnelIndex].steps[stepIndex][field] = value;
    setFunnels(updatedFunnels);
  };

  const toggleFunnelActive = (funnelIndex) => {
    const updatedFunnels = [...funnels];
    updatedFunnels[funnelIndex].isActive = !updatedFunnels[funnelIndex].isActive;
    setFunnels(updatedFunnels);
  };

  const addNewFunnel = () => {
    if (newFunnel.name.trim()) {
      setFunnels([...funnels, {
        id: funnels.length + 1,
        name: newFunnel.name,
        steps: newFunnel.steps.filter(step => step.name && step.event),
        conversionRate: "0%",
        isActive: true
      }]);
      setNewFunnel({
        name: "",
        steps: [{ name: "", event: "", status: "Started" }]
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Existing Funnels */}
      <div className="space-y-4">
        {funnels.map((funnel, funnelIndex) => (
          <div
            key={funnel.id}
            className={`border rounded-lg p-4 ${funnel.isActive ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}
          >
            {/* Funnel Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${funnel.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                  <i className="pi pi-sitemap text-sm"></i>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{funnel.name}</h4>
                  <p className="text-xs text-gray-500">
                    {funnel.steps.length} steps • {funnel.conversionRate} conversion rate
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  label={funnel.isActive ? "Active" : "Inactive"}
                  icon={funnel.isActive ? "pi pi-check-circle" : "pi pi-circle"}
                  className={`p-button-sm ${funnel.isActive ? 'p-button-success' : 'p-button-outlined'}`}
                  onClick={() => toggleFunnelActive(funnelIndex)}
                />
              </div>
            </div>

            {/* Funnel Steps */}
            <div className="space-y-3">
              {funnel.steps.map((step, stepIndex) => (
                <div
                  key={stepIndex}
                  className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
                >
                  {/* Step Number */}
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
                    {stepIndex + 1}
                  </div>

                  {/* Step Name */}
                  <div className="flex-1">
                    <InputText
                      value={step.name}
                      onChange={(e) => updateFunnelStep(funnelIndex, stepIndex, 'name', e.target.value)}
                      placeholder="Step name"
                      className="w-full"
                      disabled={loading}
                    />
                  </div>

                  {/* Event */}
                  <div className="w-48">
                    <Dropdown
                      value={step.event}
                      options={eventOptions}
                      onChange={(e) => updateFunnelStep(funnelIndex, stepIndex, 'event', e.value)}
                      placeholder="Select event"
                      className="w-full"
                      disabled={loading}
                    />
                  </div>

                  {/* Status */}
                  <div className="w-32">
                    <Dropdown
                      value={step.status}
                      options={statusOptions}
                      onChange={(e) => updateFunnelStep(funnelIndex, stepIndex, 'status', e.value)}
                      className="w-full"
                      disabled={loading}
                    />
                  </div>

                  {/* Remove Step */}
                  <Button
                    icon="pi pi-trash"
                    className="p-button-text p-button-danger p-button-sm"
                    onClick={() => removeFunnelStep(funnelIndex, stepIndex)}
                    disabled={funnel.steps.length <= 1}
                    tooltip="Remove step"
                  />
                </div>
              ))}

              {/* Add Step Button */}
              <Button
                label="Add Step"
                icon="pi pi-plus"
                className="p-button-outlined p-button-sm"
                onClick={() => addFunnelStep(funnelIndex)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add New Funnel */}
      <div className="border-t border-gray-200 pt-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <i className="pi pi-plus-circle text-blue-600"></i>
          Add New Funnel
        </h4>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          {/* Funnel Name */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Funnel Name
            </label>
            <InputText
              value={newFunnel.name}
              onChange={(e) => setNewFunnel({...newFunnel, name: e.target.value})}
              placeholder="Enter funnel name (e.g., Registration Flow)"
              className="w-full"
            />
          </div>

          {/* First Step */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              First Step
            </label>
            <div className="flex gap-3">
              <InputText
                value={newFunnel.steps[0].name}
                onChange={(e) => setNewFunnel({
                  ...newFunnel,
                  steps: [{...newFunnel.steps[0], name: e.target.value}]
                })}
                placeholder="Step name"
                className="flex-1"
              />
              <Dropdown
                value={newFunnel.steps[0].event}
                options={eventOptions}
                onChange={(e) => setNewFunnel({
                  ...newFunnel,
                  steps: [{...newFunnel.steps[0], event: e.value}]
                })}
                placeholder="Select event"
                className="w-48"
              />
            </div>
          </div>

          {/* Add Funnel Button */}
          <Button
            label="Add Funnel"
            icon="pi pi-plus"
            onClick={addNewFunnel}
            disabled={!newFunnel.name.trim() || !newFunnel.steps[0].name || !newFunnel.steps[0].event}
          />
        </div>
      </div>

      {/* Funnel Analytics Preview */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <i className="pi pi-chart-line text-blue-600"></i>
          Funnel Analytics Preview
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{funnels.filter(f => f.isActive).length}</div>
            <div className="text-xs text-blue-800">Active Funnels</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {funnels.reduce((acc, f) => acc + f.steps.length, 0)}
            </div>
            <div className="text-xs text-blue-800">Total Steps</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">85%</div>
            <div className="text-xs text-blue-800">Avg. Completion</div>
          </div>
        </div>
        
        <div className="mt-3 text-xs text-blue-800">
          📊 Funnel data will be available after experiment launch
        </div>
      </div>

      {/* Funnel Tips */}
      <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
        <h4 className="text-sm font-semibold text-yellow-900 mb-2 flex items-center gap-2">
          <i className="pi pi-lightbulb text-yellow-600"></i>
          Funnel Optimization Tips
        </h4>
        <ul className="text-xs text-yellow-800 space-y-1">
          <li>• Start with 2-4 key steps to avoid complexity</li>
          <li>• Focus on user actions that indicate progress toward your goal</li>
          <li>• Consider both macro and micro conversions</li>
          <li>• Monitor drop-off points to identify optimization opportunities</li>
        </ul>
      </div>
    </div>
  );
};

export default FunnelsStep;
