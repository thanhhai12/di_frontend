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

const fmt = (s, e) => {
  if (!s || !e) return '';
  const a = format(s, 'yyyy-MM-dd');
  const b = format(e, 'yyyy-MM-dd');
  return a === b ? a : `${a} → ${b}`;
};

export default function MyDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  vertical, // optional: force vertical/horizontal
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState([{ startDate, endDate, key: 'selection' }]);
  const [pos, setPos] = useState({ top: -9999, left: -9999 });
  const [ready, setReady] = useState(false);
  const [direction, setDirection] = useState('horizontal');

  const anchorRef = useRef(null);
  const dropdownRef = useRef(null);
  const roRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    setRange([{ startDate, endDate, key: 'selection' }]);
  }, [startDate, endDate]);

  const onChangeRange = (item) => {
    const sel = item.selection;
    setRange([sel]);
    onStartDateChange?.(sel.startDate);
    onEndDateChange?.(sel.endDate);
  };

  const onPreset = (p) => {
    onStartDateChange?.(p.range[0]);
    onEndDateChange?.(p.range[1]);
    setOpen(false);
  };

  const resolveDirection = () => {
    if (vertical === true) return 'vertical';
    if (vertical === false) return 'horizontal';
    const pad = 8;
    const vw = window.innerWidth;
    const rect = anchorRef.current?.getBoundingClientRect();
    const estimatedHorizontal = 820; // 2 calendars + preset
    if (rect && rect.left + estimatedHorizontal + pad > vw) return 'vertical';
    return 'horizontal';
  };

  // Định vị dưới anchor theo viewport (position: fixed)
  const place = () => {
    if (!anchorRef.current || !dropdownRef.current) return;
    const pad = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const r = anchorRef.current.getBoundingClientRect();
    const dw = dropdownRef.current.offsetWidth || 760;
    const dh = dropdownRef.current.offsetHeight || 420;

    let left = r.left;
    let top = r.bottom + pad;

    // kẹp biên
    if (left + dw + pad > vw) left = Math.max(pad, vw - dw - pad);

    // flip lên nếu thiếu chỗ phía dưới
    if (top + dh + pad > vh) {
      top = r.top - dh - pad;
      if (top < pad) top = Math.max(pad, r.bottom + pad);
    }

    setPos((prev) =>
      Math.abs(prev.top - top) > 0.5 || Math.abs(prev.left - left) > 0.5 ? { top, left } : prev
    );
  };

  useLayoutEffect(() => {
    if (!open) return;

    setReady(false);
    setDirection(resolveDirection());

    rafRef.current = requestAnimationFrame(() => {
      place();
      requestAnimationFrame(() => setReady(true));
    });

    // Theo dõi BẤT KỲ cuộn nào (capture) để bám anchor khi bạn cuộn panel/trang
    const onScrollAny = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(place);
    };
    document.addEventListener('scroll', onScrollAny, true);

    // Resize viewport
    const onResize = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(place);
    };
    window.addEventListener('resize', onResize);

    // Theo dõi anchor thay đổi kích thước/vị trí
    roRef.current = new ResizeObserver(() => place());
    anchorRef.current && roRef.current.observe(anchorRef.current);

    // Click outside để đóng
    const onDocClick = (e) => {
      const t = e.target;
      if (!dropdownRef.current || !anchorRef.current) return;
      const inside = dropdownRef.current.contains(t);
      const onAnchor = anchorRef.current.contains(t);
      if (!inside && !onAnchor) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener('scroll', onScrollAny, true);
      window.removeEventListener('resize', onResize);
      roRef.current?.disconnect();
      document.removeEventListener('mousedown', onDocClick);
    };
  }, [open, vertical]);

  return (
    <div className="inline-block" style={{ zIndex: 1002 }}>
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition min-w-[220px]"
        aria-label="Select date range"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{fmt(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>

      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4"
            style={{
              position: 'fixed',      // bám viewport
              top: pos.top,
              left: pos.left,
              zIndex: 25001,
              visibility: ready ? 'visible' : 'hidden',
              // KHÔNG khóa trang; cho phép scroll bình thường
              // (có thể bật contain nếu muốn chặn scroll-chaining riêng dropdown)
              // overscrollBehavior: 'contain',
              willChange: 'transform, top, left',
            }}
          >
            <div className="flex flex-col gap-2 min-w-[160px]">
              <div className="font-semibold text-gray-700 mb-1 text-base">Quick Ranges</div>
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="text-left px-3 py-2 rounded hover:bg-blue-50 text-gray-700 transition text-sm"
                  onClick={() => onPreset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <DateRange
                editableDateInputs
                onChange={onChangeRange}
                moveRangeOnFirstSelection={false}
                ranges={range}
                months={2}
                direction={direction}
                showMonthAndYearPickers
                showDateDisplay={false}
                rangeColors={['#2563eb']}
                minDate={new Date(2000, 0, 1)}
                maxDate={addDays(new Date(), 365)}
              />
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm"
                  onClick={() => setOpen(false)}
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
}
