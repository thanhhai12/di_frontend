// MyDateRangePicker — “lock-on-open”, bám trang (absolute), không đuổi theo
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
  if (!s || !e) return 'Select date';
  const a = format(s, 'yyyy-MM-dd');
  const b = format(e, 'yyyy-MM-dd');
  return a === b ? a : `${a} → ${b}`;
};

export default function MyDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  vertical,             // optional
  portalWithin = null,  // optional: DOM node để portal (mặc định: document.body)
  zIndex = 1000,        // để header dễ che (đảm bảo header > zIndex này)
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState([{ startDate, endDate, key: 'selection' }]);
  const [pos, setPos] = useState({ top: -9999, left: -9999 });
  const [ready, setReady] = useState(false);
  const [direction, setDirection] = useState('horizontal');

  const anchorRef = useRef(null);
  const dropdownRef = useRef(null);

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
    const vw = window.innerWidth;
    const r = anchorRef.current?.getBoundingClientRect();
    const estimatedHorizontal = 820; // 2 calendars + preset
    if (r && r.left + estimatedHorizontal + 8 > vw) return 'vertical';
    return 'horizontal';
  };

  // Đặt vị trí tuyệt đối (so với document) MỘT LẦN khi mở
  const placeOnceAbsolute = () => {
    if (!anchorRef.current || !dropdownRef.current) return;
    const pad = 8;
    const r = anchorRef.current.getBoundingClientRect();
    const dw = dropdownRef.current.offsetWidth || 760;
    const dh = dropdownRef.current.offsetHeight || 420;

    let left = r.left + window.scrollX;   // chuyển sang hệ tọa độ document
    let top  = r.bottom + window.scrollY + pad;

    // Kẹp biên theo chiều ngang của viewport hiện tại (để khỏi “tràn” khi vừa mở)
    const vw = window.innerWidth;
    if (r.left + dw + pad > vw) {
      left = Math.max(window.scrollX + pad, window.scrollX + vw - dw - pad);
    }
    // Nếu thiếu chỗ bên dưới tại thời điểm mở, lật lên trên (vẫn tuyệt đối theo document)
    const vh = window.innerHeight;
    if (r.bottom + dh + pad > vh) {
      const flipped = r.top + window.scrollY - dh - pad;
      if (flipped > window.scrollY + pad) top = flipped;
    }

    setPos({ top, left });
  };

  useLayoutEffect(() => {
    if (!open) return;

    setReady(false);
    setDirection(resolveDirection());

    requestAnimationFrame(() => {
      placeOnceAbsolute();
      requestAnimationFrame(() => setReady(true));
    });

    // Không theo dõi scroll => không đuổi theo nút
    const onDocClick = (e) => {
      const t = e.target;
      if (!dropdownRef.current || !anchorRef.current) return;
      const inside = dropdownRef.current.contains(t);
      const onAnchor = anchorRef.current.contains(t);
      if (!inside && !onAnchor) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);

    // Tuỳ chọn: cập nhật nếu resize để tránh vỡ layout sau khi user thay đổi kích thước
    const onResize = () => {
      placeOnceAbsolute();
    };
    window.addEventListener('resize', onResize);

    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('resize', onResize);
    };
  }, [open, vertical]);

  const portalTarget = portalWithin || document.body;

  return (
    <div className="inline-block">
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex items-center  min-w-[200px] gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition"
        aria-label="Select date range"
        id='date-range-picker-button'
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{fmt(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>

      {open && createPortal(
        <div
          ref={dropdownRef}
          className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4"
          style={{
            position: 'absolute', // bám document (cuộn theo trang)
            top: pos.top,
            left: pos.left,
            zIndex: 10000,
            visibility: ready ? 'visible' : 'hidden',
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
        portalTarget
      )}
    </div>
  );
}
