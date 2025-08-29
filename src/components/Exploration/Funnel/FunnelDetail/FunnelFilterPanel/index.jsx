import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import SteppedEventParamSelector from '../../../../Common/SteppedEventParamSelector';

// Funnel type choices
const funnelTypeOptions = [
  { label: 'Sequential', value: 'sequential' },
  { label: 'Non-sequential', value: 'non_sequential' },
];

const FunnelFilterPanel = ({
  ticketDetail,
  callbackUpdate,
  filters,
  // optional props nếu bạn muốn điều khiển mở/đóng sidebar từ ngoài:
  drawerOpen: drawerOpenProp,
  onDrawerClose,
  onSaved,
  withBackdrop = true,
  // optional: bạn có thể truyền renderChart để render chart ngay dưới Steps Row
  renderChart,
  // hoặc truyền children để hiển thị chart (children sẽ ở dưới Steps Row)
  children,
  headless = false,
}) => {
  const stepEditorRef = useRef(null);
  const drawerRef = useRef(null);
  const ticketFilters = ticketDetail?.filters || {};

  // ====== State ======
  const [drawerOpen, setDrawerOpen] = useState(!!drawerOpenProp);
  const [steps, setSteps] = useState([]);
  const [funnelType, setFunnelType] = useState('sequential');
  const [newFunnelType, setNewFunnelType] = useState(null);

  // đồng bộ prop drawerOpen (nếu dùng từ ngoài)
  useEffect(() => {
    if (typeof drawerOpenProp === 'boolean') setDrawerOpen(drawerOpenProp);
  }, [drawerOpenProp]);

  // ====== Parse filters -> steps ban đầu ======
  const parseStepsFromTicketFilters = useCallback((tf) => {
    const s = [];
    try {
      // parse list event
      for (const event of (tf?.event || '').split(',').filter(Boolean)) {
        s.push({ eventName: event, params: [] });
      }
      // parse event params
      for (const ep of (tf?.event_param || '').split(';').filter(Boolean)) {
        const [index1, epName, epCond, epVal] = ep.split(':');
        const i = (parseInt(index1, 10) || 1) - 1;
        if (!s[i]) s[i] = { eventName: '', params: [] };
        s[i].params.push({ paramName: epName, condition: epCond, value: epVal });
      }
    } catch (e) {
      console.error('Parse steps error:', e);
    }
    return s;
  }, []);

  useEffect(() => {
    const s = parseStepsFromTicketFilters(ticketFilters);
    setSteps(s);
    setFunnelType(ticketFilters.funnel_type || 'sequential');
  }, [ticketFilters, parseStepsFromTicketFilters]);

  // ====== Options để hiển thị label event trong Steps Row ======
  const eventOptions = useMemo(() => {
    const events = (filters?.event_metric || []).map(item => ({
      value: item.event_id,
      label: item.event_name,
    }));
    const custom_events = (filters?.custom_metric || []).map(item => ({
      value: item.metric_id,
      label: item.metric_name,
    }));
    return events.concat(custom_events);
  }, [filters]);

  const labelOfEvent = useCallback(
    (id) => eventOptions.find(o => o.value === id)?.label || (id || '—'),
    [eventOptions]
  );

  // ====== Save funnel filters ======
  const closeDrawer = useCallback((revertDraft = false) => {
    if (revertDraft) {
      // Revert local edits to the original filters
      const initialSteps = parseStepsFromTicketFilters(ticketFilters);
      setSteps(initialSteps);
      setNewFunnelType(null);
      setFunnelType(ticketFilters.funnel_type || 'sequential');
      // Ensure child editor clears any pending local state
      stepEditorRef.current?.reset?.();
    }
    setDrawerOpen(false);
    onDrawerClose?.();
  }, [onDrawerClose, parseStepsFromTicketFilters, ticketFilters]);

  const handleOpenDrawer = useCallback(() => {
    setDrawerOpen(true);
  }, []);

  const handleStepsChange = useCallback((next) => setSteps(next), []);

  const apply = useCallback(() => {
    const s = stepEditorRef.current?.getSteps?.() ?? steps;

    const eventParams = s.flatMap((st, i) =>
      (st.params || []).map(ep => `${i + 1}:${ep.paramName}:${ep.condition}:${ep.value}`)
    );

    callbackUpdate?.({
      event: s.map(st => st.eventName).join(','),
      event_param: eventParams.join(';'),
      funnel_type: newFunnelType || funnelType || 'sequential',
    });
    // Notify parent and close drawer for better UX
    onSaved?.();
    closeDrawer();
  }, [steps, callbackUpdate, newFunnelType, funnelType, onSaved, closeDrawer]);

  // ESC để đóng drawer + listener mở từ trang ngoài
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeDrawer(true); };
    const open = () => setDrawerOpen(true);

    if (drawerOpen) window.addEventListener('keydown', onKey);
    window.addEventListener('open-funnel-step-editor', open);

    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-funnel-step-editor', open);
    };
  }, [drawerOpen, closeDrawer]);

  // Focus the drawer for accessibility when it opens
  useEffect(() => {
    if (drawerOpen && drawerRef.current) {
      drawerRef.current.focus();
    }
  }, [drawerOpen]);

  // ====== UI: Steps Row (nằm ngay trên chart) ======
  const StepsRow = useMemo(() => (
    <div className="w-full">
      <div className="flex w-full items-stretch rounded-lg overflow-x-auto border border-gray-200 bg-white">
        {steps.length === 0 ? (
          <div className="w-full text-center py-4 text-sm text-gray-500">
            No steps configured.
            <div className="mt-2">
              <Button
                label="Add first step"
                icon="pi pi-plus"
                className="p-button-sm"
                onClick={handleOpenDrawer}
              />
            </div>
          </div>
        ) : (
          steps.map((st, idx) => (
            <div
              key={`step-cell-${idx}`}
              className="flex-1 min-w-[180px] p-3 border-r last:border-r-0 border-gray-100"
              title={labelOfEvent(st.eventName)}
            >
              <div className="text-[11px] uppercase tracking-wide text-gray-400">Step {idx + 1}</div>
              <div className="text-sm font-medium text-gray-800 truncate">{labelOfEvent(st.eventName)}</div>
              {st.params?.length > 0 && (
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-gray-500">
                  <i className="pi pi-sliders-h text-gray-400"></i>
                  <span>
                    {st.params.length} parameter{st.params.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  ), [steps, labelOfEvent, handleOpenDrawer]);

  // ====== Sidebar Editor (bên phải) ======
  const Drawer = useMemo(() => (
    <>
      {/* backdrop có thể tắt qua withBackdrop */}
      <div
        className={`${withBackdrop ? 'fixed inset-0 z-[99] bg-black/30' : 'hidden'} transition-opacity duration-100 ${drawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => closeDrawer(true)}
      />
      <aside
        ref={drawerRef}
        id="funnel-step-editor-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="funnel-step-editor-title"
        tabIndex={-1}
        className={`fixed right-0 top-0 h-svh max-h-svh w-[720px] max-w-[92vw] z-[100] bg-white border-l border-gray-200 shadow-lg transition-transform duration-150 ease-linear ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="sticky top-0 px-4 py-3 bg-white border-b border-gray-200">
          <h2 id="funnel-step-editor-title" className="text-xl font-semibold text-gray-900">Funnel step selector</h2>
        </div>

        {/* Body */}
        <div className="px-4 pt-4 pb-20 overflow-y-auto h-[calc(100svh-120px)]">
          <SteppedEventParamSelector
            steps_={steps}
            projectId={ticketDetail?.project?.id}
            ref={stepEditorRef}
            onStepsChange={handleStepsChange}
          />
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 px-4 py-3 bg-white border-t border-gray-200 flex items-center justify-end gap-2">
          <Button label="Close" outlined onClick={() => closeDrawer(true)} />
          <Button label="Save" icon="pi pi-check" onClick={apply} />
        </div>
      </aside>
    </>
  ), [withBackdrop, drawerOpen, closeDrawer, steps, ticketDetail?.project?.id, handleStepsChange, apply]);

  // ====== Render tổng ======
  return (
    <div className="w-full">
      {Drawer}

      {!headless && (
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">Funnel</h3>
            <div
              className="inline-flex rounded-full border border-gray-200 bg-white p-[2px]"
              role="group"
              aria-label="Funnel type"
            >
              {(() => {
                const currentType = newFunnelType || funnelType;
                const handleSetSequential = () => {
                  if (currentType !== 'sequential') {
                    setNewFunnelType('sequential');
                    callbackUpdate?.({ funnel_type: 'sequential' });
                  }
                };
                const handleSetNonSequential = () => {
                  if (currentType !== 'non_sequential') {
                    setNewFunnelType('non_sequential');
                    callbackUpdate?.({ funnel_type: 'non_sequential' });
                  }
                };
                return (
                  <>
                    <button
                      type="button"
                      className={`px-3 py-1.5 text-xs rounded-full ${currentType === 'sequential' ? 'bg-indigo-600 text-white shadow' : 'text-gray-700 hover:bg-gray-50'}`}
                      onClick={handleSetSequential}
                      aria-pressed={currentType === 'sequential'}
                    >
                      Sequential
                    </button>
                    <button
                      type="button"
                      className={`px-3 py-1.5 text-xs rounded-full ${currentType === 'non_sequential' ? 'bg-indigo-600 text-white shadow' : 'text-gray-700 hover:bg-gray-50'}`}
                      onClick={handleSetNonSequential}
                      aria-pressed={currentType === 'non_sequential'}
                    >
                      Non‑sequential
                    </button>
                  </>
                );
              })()}
            </div>
            <span className="sr-only">
              Current funnel type: {(funnelTypeOptions.find(x => x.value === (newFunnelType || funnelType))?.label) || 'Sequential'}
            </span>
          </div>
          <Button
            label="Step editor"
            icon="pi pi-pencil"
            tooltip="Configure funnel steps"
            className="px-3 py-2 bg-gradient-to-r from-indigo-600 to-cyan-500 text-white border-0 hover:opacity-90 focus:ring-2 focus:ring-indigo-400 rounded-lg"
            onClick={handleOpenDrawer}
            aria-haspopup="dialog"
            aria-controls="funnel-step-editor-drawer"
          />
        </div>
      )}

      {/* HÀNG NGANG CÁC STEP (luôn ở ngay trên chart) */}
      {!headless && StepsRow}

      {/* KHU VỰC CHART (tuỳ bạn render) */}
      <div className="w-full">
        {typeof renderChart === 'function' ? renderChart(steps) : children}
      </div>
    </div>
  );
};

export default FunnelFilterPanel;
