import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  { label: 'Last Month', range: [new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
                                  new Date(new Date().getFullYear(), new Date().getMonth(), 0)] },
];

const fmt = (s, e) => {
  if (!s || !e) return '';
  const a = format(s, 'yyyy-MM-dd'), b = format(e, 'yyyy-MM-dd');
  return a === b ? a : `${a} → ${b}`;
};

// Lấy chiều cao “safe top” (header dính)
function getSafeTop(stickyTopSelector) {
  const cssVar = getComputedStyle(document.documentElement).getPropertyValue('--sticky-top').trim();
  const parsePx = v => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  };
  if (cssVar) return parsePx(cssVar);

  if (stickyTopSelector) {
    const el = document.querySelector(stickyTopSelector);
    if (el) {
      const r = el.getBoundingClientRect();
      return r.top <= 0 ? Math.ceil(r.bottom) : Math.ceil(r.height);
    }
  }
  const cands = ['#appHeader', '.app-header', 'header.sticky', 'header[role="banner"]', '[data-sticky-header]'];
  for (const sel of cands) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.top <= 0) return Math.ceil(r.bottom);
  }
  return 0;
}

export default function MyDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  vertical,                 // true | false | undefined (auto)
  pad = 8,                  // khoảng cách với button
  zIndex = 25001,           // z-index của popover (đặt < header nếu muốn header che)
  stickyTopSelector,        // selector của header (nếu có)
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState([{ startDate, endDate, key: 'selection' }]);
  const [ready, setReady] = useState(false);
  const [pos, setPos] = useState({ top: -9999, left: -9999, dir: 'down', align: 'left' });

  const anchorRef = useRef(null);
  const ddRef = useRef(null);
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

  // Tính layout + vị trí (fixed theo viewport) và cập nhật mỗi frame để không “đuổi theo”
  const place = () => {
    const a = anchorRef.current, d = ddRef.current;
    if (!a || !d) return;

    const safeTop = getSafeTop(stickyTopSelector) + pad;
    const rect = a.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;

    const dw = d.offsetWidth || 760;
    const dh = d.offsetHeight || 420;

    // canh trái/phải để không tràn phải
    let align = 'left';
    let left = rect.left;
    if (left + dw + pad > vw) {
      left = Math.max(pad, vw - dw - pad);
      align = 'right';
    }

    // mặc định mở xuống, kẹp top ≥ safeTop
    let dir = 'down';
    let top = Math.max(rect.bottom + pad, safeTop);

    // flip lên nếu dưới thiếu chỗ và trên đủ
    const needFlip = top + dh + pad > vh;
    const canFlipUp = rect.top - dh - pad >= safeTop;
    if (needFlip && canFlipUp) {
      dir = 'up';
      top = Math.max(rect.top - dh - pad, safeTop);
    }

    setPos(prev => {
      if (
        Math.abs(prev.top - top) > 0.5 ||
        Math.abs(prev.left - left) > 0.5 ||
        prev.dir !== dir || prev.align !== align
      ) return { top, left, dir, align };
      return prev;
    });

    // chạy liên tục để khi scroll/zoom/resize vẫn dính nút, không lag
    rafRef.current = requestAnimationFrame(place);
  };

  useLayoutEffect(() => {
    if (!open) return;
    setReady(false);
    const raf = requestAnimationFrame(() => {
      place();
      requestAnimationFrame(() => setReady(true));
    });

    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onClickOutside = (e) => {
      const t = e.target;
      if (!ddRef.current || !anchorRef.current) return;
      const inside = ddRef.current.contains(t);
      const onAnchor = anchorRef.current.contains(t);
      if (!inside && !onAnchor) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);

    const onResize = () => { cancelAnimationFrame(rafRef.current); rafRef.current = requestAnimationFrame(place); };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('resize', onResize);
    };
  }, [open, stickyTopSelector]);

  const resolveDirection = () => {
    if (vertical === true) return 'vertical';
    if (vertical === false) return 'horizontal';
    const rect = anchorRef.current?.getBoundingClientRect();
    const estimatedHorizontal = 820;
    return rect && rect.left + estimatedHorizontal + pad > window.innerWidth ? 'vertical' : 'horizontal';
  };

  return (
    <div className="inline-block" style={{ zIndex: 1 }}>
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 bg-white rounded-xl p-button p-button-outlined shadow border border-gray-300 hover:border-blue-400 transition min-w-[220px]"
        aria-label="Select date range"
      >
        <FaCalendarAlt className="text-blue-500" />
        <span className="text-gray-800 font-medium text-sm">{fmt(startDate, endDate)}</span>
        <FaChevronDown className="ml-auto text-gray-400" />
      </button>

      {open && createPortal(
        <div
          ref={ddRef}
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex,
            visibility: ready ? 'visible' : 'hidden',
            // ngăn scroll-chaining trong popover, nhưng không khóa nền
            overscrollBehavior: 'contain',
            willChange: 'top,left,transform',
          }}
          className="bg-white rounded-xl shadow-xl border border-gray-200 p-4"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex flex-col gap-2 min-w-[160px]">
              <div className="font-semibold text-gray-700 mb-1 text-base">Quick Ranges</div>
              {PRESETS.map(p => (
                <button
                  key={p.label}
                  type="button"
                  className="text-left px-3 py-2 rounded hover:bg-blue-50 text-gray-700 transition text-sm"
                  onClick={() => {
                    onStartDateChange?.(p.range[0]);
                    onEndDateChange?.(p.range[1]);
                    setOpen(false);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <DateRange
                editableDateInputs
                moveRangeOnFirstSelection={false}
                ranges={range}
                onChange={item => onChangeRange(item)}
                months={2}
                direction={resolveDirection()}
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
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
