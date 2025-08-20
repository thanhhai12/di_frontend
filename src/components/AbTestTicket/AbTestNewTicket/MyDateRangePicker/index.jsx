import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { DateRange } from "react-date-range";
import { addDays, format } from "date-fns";
import { FaCalendarAlt, FaChevronDown } from "react-icons/fa";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const PRESETS = [
  { label: "Today", range: [new Date(), new Date()] },
  {
    label: "Yesterday",
    range: [addDays(new Date(), -1), addDays(new Date(), -1)],
  },
  { label: "Last 7 days", range: [addDays(new Date(), -6), new Date()] },
  { label: "Last 30 days", range: [addDays(new Date(), -29), new Date()] },
  {
    label: "This Month",
    range: [
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      new Date(),
    ],
  },
  {
    label: "Last Month",
    range: [
      new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
      new Date(new Date().getFullYear(), new Date().getMonth(), 0),
    ],
  },
];

const formatDisplay = (start, end) => {
  if (!start || !end) return "Select date range";
  const s = format(start, "yyyy-MM-dd");
  const e = format(end, "yyyy-MM-dd");
  return s === e ? s : `${s} → ${e}`;
};

const MyDateRangePicker = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  vertical,
}) => {
  const [show, setShow] = useState(false);
  // Initialize with default dates only if both start and end dates are provided
  const [range, setRange] = useState([
    { 
      startDate: startDate || new Date(), 
      endDate: endDate || new Date(), 
      key: "selection" 
    },
  ]);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const pickerRef = useRef();
  const containerRef = useRef();

  useEffect(() => {
    // Only update range if both dates are provided
    if (startDate && endDate) {
      setRange([{ startDate, endDate, key: "selection" }]);
    } else {
      // Reset to default when dates are cleared
      setRange([{ 
        startDate: new Date(), 
        endDate: new Date(), 
        key: "selection" 
      }]);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    const handleClick = (e) => {
      if (
        show &&
        pickerRef.current &&
        !pickerRef.current.contains(e.target) &&
        containerRef.current &&
        !containerRef.current.contains(e.target)
      ) {
        setShow(false);
      }
    };
    if (show) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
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
  const [direction, setDirection] = useState("vertical");

  useEffect(() => {
    if (!show) return;
    const updatePosition = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const screenWidth = window.innerWidth;
        const dropdownWidth = 800;
        
        // Check if there's enough space on the right
        const spaceOnRight = screenWidth - rect.left;
        const spaceOnLeft = rect.right;
        
        let left = rect.left;
        
        // If not enough space on the right and there's more space on the left
        if (spaceOnRight < dropdownWidth && spaceOnLeft > spaceOnRight) {
          // Position to align the dropdown's right edge with the button's right edge
          left = rect.right - dropdownWidth;
          // Ensure it doesn't go off the left edge of the screen
          if (left < 10) {
            left = 10;
          }
        }
        
        setDropdownPosition({
          top: rect.bottom + 8,
          left: left,
        });
      }
    };

    const checkDirection = () => {
      if (containerRef.current) {
        updatePosition(); // Update position first
        
        // Set calendar direction based on vertical prop
        if (!vertical) {
          setDirection("horizontal");
        } else {
          setDirection("vertical");
        }
      }
    };

    checkDirection();
    window.addEventListener("resize", checkDirection);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", checkDirection);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [show, vertical]);

  return (
    <div
      className="relative text-sm inline-block font-sans"
      ref={containerRef}
    >
      <button
        className="flex items-center gap-2 n min-w-[200px] bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition"
        onClick={() => {
          if (!show && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const screenWidth = window.innerWidth;
            const dropdownWidth = 800; // Estimated dropdown width
            
            // Check if there's enough space on the right
            const spaceOnRight = screenWidth - rect.left;
            const spaceOnLeft = rect.right;
            
            let left = rect.left;
            
            // If not enough space on the right and there's more space on the left
            if (spaceOnRight < dropdownWidth && spaceOnLeft > spaceOnRight) {
              // Position to align the dropdown's right edge with the button's right edge
              left = rect.right - dropdownWidth;
              // Ensure it doesn't go off the left edge of the screen
              if (left < 10) {
                left = 10;
              }
            }
            
            setDropdownPosition({
              top: rect.bottom + 8,
              left: left,
            });
          }
          setShow((v) => !v);
        }}
        aria-label="Select date range"
        type="button"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className={`font-xs text-xs ${
          !startDate || !endDate 
            ? "text-gray-400" 
            : "text-gray-800"
        }`}>
          {formatDisplay(startDate, endDate)}
        </span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>
      {show &&
        createPortal(
          <div
            ref={pickerRef}
            className="bg-white text-sm rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4 date-picker-dropdown"
            style={{
              position: "relative",
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              zIndex: 2147483647,
              maxWidth: "90vw",
              maxHeight: "90vh",
              overflow: "auto",
            }}
          >
            <div className="flex flex-col gap-2 min-w-[140px]">
              <div className="font-semibold text-gray-700 mb-1 text-base">
                Quick Ranges
              </div>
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
                rangeColors={["#2563eb"]}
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
