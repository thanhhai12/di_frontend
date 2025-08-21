import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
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
  {
    label: 'Last Month',
    range: [
      new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
      new Date(new Date().getFullYear(), new Date().getMonth(), 0),
    ],
  },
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
  const [ready, setReady] = useState(false); // ẩn panel cho tới khi đặt xong vị trí
  const [pos, setPos] = useState({ top: -9999, left: -9999 }); // toạ độ trang (absolute)
  const [direction, setDirection] = useState('horizontal');

  const anchorRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setRange([{ startDate, endDate, key: 'selection' }]);
  }, [startDate, endDate]);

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

  const resolveDirection = () => {
    if (vertical === true) return 'vertical';
    if (vertical === false) return 'horizontal';
    // Auto: thiếu chỗ ngang thì vertical
    const pad = 8;
    const vw = window.innerWidth;
    const rect = anchorRef.current?.getBoundingClientRect();
    const estimatedHorizontal = 820; // 2 calendar + cột preset
    if (rect && rect.left + estimatedHorizontal + pad > vw) return 'vertical';
    return 'horizontal';
  };

  // Đặt vị trí ban đầu theo toạ độ trang, kẹp mép viewport tại thời điểm mở
  const placeInitial = () => {
    if (!anchorRef.current || !dropdownRef.current) return;
    const pad = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sx = window.scrollX || window.pageXOffset;
    const sy = window.scrollY || window.pageYOffset;

    const rect = anchorRef.current.getBoundingClientRect();
    const dw = dropdownRef.current.offsetWidth || 760;
    const dh = dropdownRef.current.offsetHeight || 420;

    let left = rect.left + sx;
    let top = rect.bottom + 8 + sy;

    // kẹp phải
    const maxLeft = sx + vw - dw - pad;
    if (left > maxLeft) left = Math.max(sx + pad, maxLeft);

    // nếu thiếu chỗ dưới thì mở lên
    const maxBottom = sy + vh;
    if (top + dh > maxBottom) {
      top = Math.max(sy + pad, rect.top + sy - dh - 8);
    }

    setPos({ top, left });
  };

  useLayoutEffect(() => {
    if (!show) return;
    setReady(false);
    setDirection(resolveDirection());

    const raf = requestAnimationFrame(() => {
      placeInitial();
      requestAnimationFrame(() => setReady(true));
    });

    const onDocClick = (e) => {
      const t = e.target;
      if (!dropdownRef.current || !anchorRef.current) return;
      const inside = dropdownRef.current.contains(t);
      const onAnchor = anchorRef.current.contains(t);
      if (!inside && !onAnchor) setShow(false);
    };

    document.addEventListener('mousedown', onDocClick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', onDocClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, vertical]);

  return (
    <div className="inline-block font-sans" style={{ zIndex: 1002 }}>
      <button
        ref={anchorRef}
        className="flex items-center gap-2 min-w-[200px] bg-white rounded-xlg p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition"
        onClick={() => setShow((v) => !v)}
        aria-label="Select date range"
        type="button"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{formatDisplay(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>

      {show &&
        createPortal(
          <div
            ref={dropdownRef}
            className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4 date-picker-dropdown"
            style={{
              position: 'absolute',      // cố định theo toạ độ trang
              top: pos.top,
              left: pos.left,
              zIndex: 25001,
              visibility: ready ? 'visible' : 'hidden',
            }}
          >
            <div className="flex flex-col gap-2 min-w-[160px]">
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
          </div>,
          document.body
        )}
    </div>
  );
};

export default MyDateRangePicker;
