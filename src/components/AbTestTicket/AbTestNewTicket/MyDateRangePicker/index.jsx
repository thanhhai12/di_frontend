import React, { useState, useRef, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { addDays, format } from 'date-fns';
import { FaCalendarAlt, FaChevronDown } from 'react-icons/fa';
import { createPortal } from 'react-dom';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

const PRESETS = [
  { label: 'Today', range: [new Date(), new Date()] },
  { label: 'Yesterday', range: [addDays(new Date(), -1), addDays(new Date(), -1)] },
  { label: 'Last 7 days', range: [addDays(new Date(), -6), new Date()] },
  { label: 'Last 30 days', range: [addDays(new Date(), -29), new Date()] },
  { label: 'This Month', range: [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()] },
  { label: 'Last Month', range: [
    new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
    new Date(new Date().getFullYear(), new Date().getMonth(), 0)
  ]},
];

const formatDisplay = (start, end) => {
  if (!start || !end) return '';
  const s = format(start, 'yyyy-MM-dd');
  const e = format(end, 'yyyy-MM-dd');
  return s === e ? s : `${s} → ${e}`;
};

const MyDateRangePicker = ({ startDate, endDate, onStartDateChange, onEndDateChange, vertical }) => {
  const [show, setShow] = useState(false);
  const [range, setRange] = useState([{ startDate, endDate, key: 'selection' }]);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const pickerRef = useRef();
  const buttonRef = useRef();

  useEffect(() => {
    setRange([{ startDate, endDate, key: 'selection' }]);
  }, [startDate, endDate]);

  useEffect(() => {
    const handleClick = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target) && 
          buttonRef.current && !buttonRef.current.contains(e.target)) {
        setShow(false);
      }
    };
    if (show) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [show]);

  // Calculate position when showing the picker
  useEffect(() => {
    if (show && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      
      // Estimated picker dimensions
      const pickerWidth = 700; // approximate width
      const pickerHeight = 400; // approximate height
      
      // Start with position right below the button
      let top = rect.bottom + 8;
      let left = rect.left;
      
      // Adjust if picker would go off-screen horizontally
      if (left + pickerWidth > window.innerWidth) {
        left = window.innerWidth - pickerWidth - 20; // 20px margin
      }
      if (left < 20) left = 20; // minimum 20px from left edge
      
      // Adjust if picker would go off-screen vertically - show above button
      if (top + pickerHeight > window.innerHeight) {
        top = rect.top - pickerHeight - 8; // show above button
      }
      
      // Ensure minimum distance from top
      if (top < 20) {
        top = 20;
      }
      
      setPosition({ top, left });
    }
  }, [show]);

  const handleRangeChange = (item) => {
    setRange([item.selection]);
    onStartDateChange(item.selection.startDate);
    onEndDateChange(item.selection.endDate);
  };

  const handlePreset = (preset) => {
    onStartDateChange(preset.range[0]);
    onEndDateChange(preset.range[1]);
    setShow(false);
  };

  // Determine picker direction based on vertical prop
  const direction = vertical ? 'vertical' : 'horizontal';

  return (
    <div className="relative inline-block font-sans" style={{ zIndex: 1002 }}>
      <button
        ref={buttonRef}
        className=" flex items-center gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition min-w-[220px]"
        onClick={() => setShow((v) => !v)}
        aria-label="Select date range"
        type="button"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{formatDisplay(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>
      {show && createPortal(
        <div
          ref={pickerRef}
          className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4 date-picker-dropdown"
          style={{ 
            position: 'fixed',
            top: `${position.top}px`,
            left: `${position.left}px`,
            zIndex: 99999,
            maxWidth: '90vw',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}
        >
          <div className="flex flex-col gap-2 min-w-[140px]">
            <div className="font-semibold text-gray-700 mb-1 text-base">Quick Ranges</div>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                className="text-left px-3 py-2 rounded hover:bg-blue-50 text-gray-700 transition text-sm"
                onClick={() => handlePreset(preset)}
                type="button"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="overflow-auto">
            <DateRange
              editableDateInputs={true}
              onChange={handleRangeChange}
              moveRangeOnFirstSelection={false}
              ranges={range}
              months={window.innerWidth < 768 ? 1 : 2}
              direction={direction}
              showMonthAndYearPickers={true}
              showDateDisplay={false}
              rangeColors={['#2563eb']}
              minDate={new Date(2000, 0, 1)}
              maxDate={addDays(new Date(), 365)}
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm"
                onClick={() => setShow(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm"
                onClick={() => setShow(false)}
                type="button"
              >
                Apply
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default MyDateRangePicker;