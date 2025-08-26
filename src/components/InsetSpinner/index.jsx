import React from 'react';
import { HashLoader } from 'react-spinners';

/**
 * InsetSpinner
 * - Mặc định KHÔNG chặn click (pointer-events: none)
 * - Dùng blockClicks={true} nếu muốn chặn tương tác trong vùng spinner
 * - Nên đảm bảo parent có class "relative" để overlay chỉ phủ trong vùng đó
 */
function InsetSpinner({
  loading,
  blockClicks = false,   // true = chặn click; false = cho click xuyên qua (fix lỗi khó click)
  zIndex = 35,           // đủ cao để nằm trên nội dung, nhưng thấp hơn dropdown panel
  dimBackground = true,  // có phủ nền mờ hay không
  spinnerColor = '#3B82F6',
}) {
  if (!loading) return null;

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center ${
        dimBackground ? 'bg-gray-50/50' : ''
      }`}
      style={{
        zIndex,
        // Quan trọng: không ăn pointer để dropdown/overlay khác vẫn click được
        pointerEvents: blockClicks ? 'auto' : 'none',
      }}
      aria-live="polite"
      aria-busy="true"
    >
      <HashLoader color={spinnerColor} />
    </div>
  );
}

export default InsetSpinner;
