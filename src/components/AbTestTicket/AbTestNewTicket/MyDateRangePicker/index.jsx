import React, { useState, useRef, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { addDays, format } from 'date-fns';
import { FaCalendarAlt, FaChevronDown } from 'react-icons/fa';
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
  const pickerRef = useRef();

  useEffect(() => {
    setRange([{ startDate, endDate, key: 'selection' }]);
  }, [startDate, endDate]);

  useEffect(() => {
    const handleClick = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setShow(false);
    };
    if (show) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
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

  // Determine picker direction based on available space
  const [direction, setDirection] = useState('vertical');
  const containerRef = useRef();

  useEffect(() => {
    if (!show) return;
    const checkDirection = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const screenWidth = window.innerWidth;
        // if (rect.left + 1500 < screenWidth) {
        if (!vertical) {
          setDirection('horizontal');
        } else {
          setDirection('vertical');
        }
      }
    };
    checkDirection();
    window.addEventListener('resize', checkDirection);
    return () => window.removeEventListener('resize', checkDirection);
  }, [show]);

  return (
    <div className="relative inline-block font-sans" ref={containerRef} style={{ zIndex: 1002 }}>
      <button
        className=" flex items-center gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition min-w-[220px]"
        onClick={() => setShow((v) => !v)}
        aria-label="Select date range"
        type="button"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{formatDisplay(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>
      {show && (
        <div
          ref={pickerRef}
          className="absolute mt-2 left-0 bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4 date-picker-dropdown"
          style={{ zIndex: 25001 }}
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
          <div>
            <DateRange
              editableDateInputs={true}
              onChange={handleRangeChange}
              moveRangeOnFirstSelection={false}
              ranges={range}
              months={2}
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
        </div>
      )}
    </div>
  );
};

export default MyDateRangePicker;