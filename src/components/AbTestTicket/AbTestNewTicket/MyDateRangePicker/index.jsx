// MyDateRangePicker — lock-on-open, bám TRANG (document, absolute), không đuổi theo,
// và luôn nổi trên MyFilterBoard nhờ z-index cực cao.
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

// z-index cực cao để luôn nổi trên mọi modal/overlay
const Z_SUPER_TOP = 2147483001; // ~2^31, vẫn an toàn cho trình duyệt

export default function MyDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  vertical,          // optional
  zIndex = Z_SUPER_TOP, // mặc định: cao hơn mọi thứ
  pad = 8,           // khoảng cách so với anchor khi mở
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState([{ startDate, endDate, key: 'selection' }]);
  const [pos, setPos] = useState({ top: -99999, left: -99999 });
  const [ready, setReady] = useState(false);
  const [direction, setDirection] = useState('horizontal');
  const [mountEl, setMountEl] = useState(null);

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

  // Tính toạ độ theo DOCUMENT (absolute bám trang) MỘT LẦN khi mở
  const computeDocumentPositionOnce = () => {
    if (!anchorRef.current || !dropdownRef.current) return;

    const r = anchorRef.current.getBoundingClientRect();
    const dw = dropdownRef.current.offsetWidth  || 760;
    const dh = dropdownRef.current.offsetHeight || 420;

    let left = r.left + window.scrollX;
    let top  = r.bottom + window.scrollY + pad;

    // Clamp một lần theo viewport lúc mở (tránh tràn khung nhìn)
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (r.left + dw + pad > vw) {
      left = Math.max(window.scrollX + 8, window.scrollX + vw - dw - pad);
    }
    if (r.bottom + dh + pad > vh) {
      const flipped = r.top + window.scrollY - dh - pad;
      if (flipped > window.scrollY + 8) top = flipped;
    }

    setPos({ top, left });
  };

  useLayoutEffect(() => {
    if (!open) return;

    // Portal mount vào body để thoát mọi stacking/overflow
    const el = document.createElement('div');
    document.body.appendChild(el);
    setMountEl(el);

    setReady(false);
    setDirection(resolveDirection());

    // Chờ DOM mount -> đo kích thước -> tính vị trí -> hiển thị
    let raf1 = requestAnimationFrame(() => {
      computeDocumentPositionOnce();
      const raf2 = requestAnimationFrame(() => setReady(true));
      // cleanup nested raf
      raf1 = () => cancelAnimationFrame(raf2);
    });

    const onDocClick = (e) => {
      const t = e.target;
      const inside = dropdownRef.current?.contains(t);
      const onAnchor = anchorRef.current?.contains(t);
      if (!inside && !onAnchor) setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };

    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);

    // ❌ KHÔNG nghe scroll/resize —> không “đuổi theo”, yên vị trí đã tính
    return () => {
      if (typeof raf1 === 'number') cancelAnimationFrame(raf1);
      else if (typeof raf1 === 'function') raf1();
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
      if (el && el.parentNode) el.parentNode.removeChild(el);
      setMountEl(null);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, vertical, zIndex, pad]);

  return (
    <div className="inline-block">
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex items-center min-w-[200px] gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition"
        aria-label="Select date range"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{fmt(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>

      {open && mountEl && createPortal(
        <div
          ref={dropdownRef}
          role="dialog"
          aria-modal="true"
          className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col md:flex-row p-4 gap-4"
          style={{
            position: 'absolute',           // bám document
            top: ready ? pos.top : -99999,  // trước khi ready: để khỏi nhấp nháy
            left: ready ? pos.left : -99999,
            zIndex: Math.max(zIndex, Z_SUPER_TOP), // luôn cao hơn modal/overlay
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
        mountEl
      )}
    </div>
  );
}
