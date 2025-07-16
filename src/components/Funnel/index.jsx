// FunnelChartPage.jsx
import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';

const initialSteps = [
  { name: 'Website Visit', value: 1000 },
  { name: 'Signup', value: 700 },
  { name: 'Email Confirmed', value: 500 },
  { name: 'Trial Started', value: 300 },
  { name: 'Purchased', value: 150 },
];

export default function FunnelChart() {
  const [steps, setSteps] = useState(initialSteps);
  const [refreshKey, setRefreshKey] = useState(0); // Force chart refresh

  const handleInputChange = (index, field, value) => {
    const updated = [...steps];
    updated[index][field] = field === 'value' ? parseInt(value) || 0 : value;
    setSteps(updated);
  };

  const addStep = () => {
    if (steps.length < 10) {
      setSteps([...steps, { label: '', value: 0 }]);
    }
  };

  const removeStep = (index) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const funnelData = steps
    .filter(s => s.label && !isNaN(s.value))
    .sort((a, b) => b.value - a.value);

  const option = {
    title: {
      text: 'Conversion Funnel',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
      },
    },
    tooltip: {
      trigger: 'item',
      formatter: ({ name, value, percent }) => `${name}: ${value} (${percent}%)`,
    },
    series: [
      {
        type: 'funnel',
        left: '10%',
        top: 60,
        bottom: 20,
        width: '80%',
        sort: 'descending',
        gap: 6,
        label: {
          show: true,
          position: 'inside',
          fontSize: 14,
          color: '#fff',
        },
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
          shadowColor: 'rgba(0, 0, 0, 0.1)',
          shadowBlur: 5,
        },
        emphasis: {
          label: {
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        data: funnelData,
      },
    ],
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center mb-6 text-purple-700">Funnel Chart Builder</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Step name"
                value={step.label}
                onChange={(e) => handleInputChange(index, 'label', e.target.value)}
                className="w-full px-3 py-2 rounded border focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                type="number"
                placeholder="Value"
                value={step.value}
                onChange={(e) => handleInputChange(index, 'value', e.target.value)}
                className="w-24 px-3 py-2 rounded border text-right"
              />
              {steps.length > 1 && (
                <button
                  onClick={() => removeStep(index)}
                  className="text-red-500 hover:text-red-700 text-xl"
                  title="Remove step"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
          {steps.length < 10 && (
            <button
              onClick={addStep}
              className="bg-blue-100 text-blue-800 px-4 py-2 rounded hover:bg-blue-200 transition"
            >
              ➕ Add Step
            </button>
          )}

          <button
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 transition"
          >
            🔄 Refresh Chart
          </button>
        </div>

        <ReactECharts
          key={refreshKey}
          option={option}
          style={{ height: '500px', width: '100%' }}
        />
      </div>
    </div>
  );
}
