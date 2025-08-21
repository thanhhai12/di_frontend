// Thin wrapper để giữ đúng props & hành vi của component chung
import ComparativeSingleFilterSelector from "../../../../Common/ComparativeFilterSelector/SingleFilterSelector";
import { useLayoutEffect, useRef, useState } from "react";

/** Hiển thị children (chip) tối đa 2 dòng, phần dư -> +N */
function ClampTwoRows({ items, className = "" }) {
  const boxRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const children = Array.from(box.children);
    if (children.length === 0) {
      setVisibleCount(0);
      return;
    }
    const rowTops = [];
    let count = 0;

    for (const el of children) {
      const top = el.offsetTop;
      if (rowTops.length === 0 || Math.abs(top - rowTops[rowTops.length - 1]) > 2) {
        rowTops.push(top);
      }
      if (rowTops.length <= 2) count++;
      else break;
    }
    setVisibleCount(count);
  }, [items.length]);

  const total = items.length;
  const shown = visibleCount ?? total;
  const hidden = Math.max(0, total - shown);

  return (
    <div
      ref={boxRef}
      className={`flex flex-wrap gap-2 max-h-[64px] overflow-hidden ${className}`}
    >
      {items.slice(0, shown)}
      {hidden > 0 && (
        <div className="px-3 py-1 rounded-lg border border-gray-200 bg-blue-50 text-xs text-blue-700">
          +{hidden}
        </div>
      )}
    </div>
  );
}


export default function SingleFilterSelector(props) {
  return <ComparativeSingleFilterSelector {...props} />;
}
