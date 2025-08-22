import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import SteppedEventParamSelector from '../../../Common/SteppedEventParamSelector';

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
  withBackdrop = true,
  // optional: bạn có thể truyền renderChart để render chart ngay dưới Steps Row
  renderChart,
  // hoặc truyền children để hiển thị chart (children sẽ ở dưới Steps Row)
  children,
}) => {
  const stepEditorRef = useRef(null);
  const ticketFilters = ticketDetail?.filters || {};

  // ====== State ======
  const [drawerOpen, setDrawerOpen] = useState(!!drawerOpenProp);
  const [steps, setSteps] = useState([]);
  const [funnelType, setFunnelType] = useState('sequential');

// --- MAIN COMPONENT ---
const FunnelFilterPanel = ({ ticketDetail, callbackUpdate, filters }) => {
  const stepEditorRef = useRef(null)
  const ticketFilters = useMemo(() => ticketDetail?.filters || {}, [ticketDetail?.filters])

  useEffect(() => {
    const steps = []
    try {
      for (const event of (ticketFilters.event || "").split(',').filter(x => x != "")) {
        steps.push({
          "eventName": event,
          "params": []
        })
      }
      for (const ep of (ticketFilters.event_param || "").split(';').filter(x => x != "")) {
        const [index1, epName, epCond, epVal] = ep.split(":")
        steps[index1 - 1].params.push({
          "paramName": epName,
          "condition": epCond,
          "value": epVal
        })
      }
    }
    catch (error) {
      // setError(error);
      console.error("Error setting steps:", error);
    }

    setSteps(steps)
    setFunnelType(ticketFilters.funnel_type)
  }, [ticketFilters]);

  const [isEditingSteps, setIsEditingSteps] = useState(false)

  const [steps, setSteps] = useState([
    // {
    //   "eventName": "FTUE_game_start_R4",
    //   "params": [
    //     {
    //       "paramName": "ga_session_id",
    //       "condition": "em",
    //       "value": "11"
    //     },
    //   ]
    // },
  ]);
  const [funnelType, setFunnelType] = useState(null);
  const [newFunnelType, setNewFunnelType] = useState(null);

  // đồng bộ prop drawerOpen (nếu dùng từ ngoài)
  useEffect(() => {
    if (typeof drawerOpenProp === 'boolean') setDrawerOpen(drawerOpenProp);
  }, [drawerOpenProp]);

  // ====== Parse filters -> steps ban đầu ======
  useEffect(() => {
    const s = [];
    try {
      // parse list event
      for (const event of (ticketFilters.event || '').split(',').filter(Boolean)) {
        s.push({ eventName: event, params: [] });
      }
      // parse event params
      for (const ep of (ticketFilters.event_param || '').split(';').filter(Boolean)) {
        const [index1, epName, epCond, epVal] = ep.split(':');
        const i = (parseInt(index1, 10) || 1) - 1;
        if (!s[i]) s[i] = { eventName: '', params: [] };
        s[i].params.push({ paramName: epName, condition: epCond, value: epVal });
      }
    } catch (e) {
      console.error('Parse steps error:', e);
    }
    setSteps(s);
    setFunnelType(ticketFilters.funnel_type || 'sequential');
  }, [ticketFilters]);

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
  const apply = () => {
    const s = stepEditorRef.current?.getSteps?.() ?? steps;

    const eventParams = [];
    for (let i = 0; i < s.length; i++) {
      for (const ep of (s[i].params || [])) {
        eventParams.push(`${i + 1}:${ep.paramName}:${ep.condition}:${ep.value}`);
      }
    }

    callbackUpdate?.({
      event: s.map(st => st.eventName).join(','),
      event_param: eventParams.join(';'),
      funnel_type: newFunnelType || funnelType || 'sequential',
    });
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    onDrawerClose?.();
  };

  // ESC để đóng drawer
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeDrawer(); };
    if (drawerOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // ====== UI: Steps Row (nằm ngay trên chart) ======
  const StepsRow = (
    <div className="w-full bg-white">
      <div className="flex w-full border-b border-gray-200 rounded-t-lg overflow-hidden">
        {steps.length === 0 ? (
          <div className="w-full text-center py-3 text-sm text-gray-500">
            No steps — click “Step editor” to configure.
          </div>
        ) : (
          steps.map((st, idx) => (
            <div
              key={`step-cell-${idx}`}
              className="flex-1 min-w-[120px] px-3 py-2 text-center border-r last:border-r-0 border-gray-100"
              title={labelOfEvent(st.eventName)}
            >
              <div className="text-[11px] text-gray-500">Step {idx + 1}</div>
              <div className="text-sm font-medium text-gray-800 truncate">{labelOfEvent(st.eventName)}</div>
              {st.params?.length > 0 && (
                <div className="text-[11px] text-gray-400">+{st.params.length} parameter</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );

  // ====== Sidebar Editor (bên phải, không popup/overlay) ======
  const Drawer = (
    <>
      {/* backdrop có thể tắt qua withBackdrop */}
      <div
        className={`${withBackdrop ? 'fixed inset-0 z-[99] bg-black/40' : 'hidden'} transition-opacity duration-200 ${drawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeDrawer}
      />
      <aside
        className={`fixed right-0 top-0 h-svh max-h-svh w-[960px] max-w-[96vw] z-[100] bg-white border-l border-gray-200 shadow-2xl transition-transform duration-300 ease-out ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header: chỉ tiêu đề và Funnel type (KHÔNG có Close/Apply ở đây) */}
        <div className="sticky top-0 px-6 py-4 bg-white/95 backdrop-blur border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Funnel step selector</h2>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm text-gray-700">Funnel type</span>
            <Dropdown
              value={newFunnelType || funnelType}
              options={funnelTypeOptions}
              onChange={(e) => setNewFunnelType(e.value)}
              placeholder="Funnel type"
              className="w-56"
            />
          </div>
        </div>

        {/* Body */}
        <div className="px-6 pt-6 pb-20 overflow-y-auto h-[calc(100svh-120px)]">
          <SteppedEventParamSelector
            steps_={steps}
            projectId={ticketDetail?.project?.id}
            ref={stepEditorRef}
            onStepsChange={(next) => setSteps(next)}
          />
        </div>

        {/* Footer: 1 bộ nút duy nhất */}
        <div className="sticky bottom-0 px-6 py-3 bg-white/95 backdrop-blur border-t border-gray-200 flex items-center justify-end gap-2">
          <Button label="Close" outlined onClick={closeDrawer} />
          <Button label="Apply" icon="pi pi-check" onClick={apply} />
        </div>
      </aside>
    </>
  );

  // ====== Render tổng ======
  return (
    <div className="w-full">
      {Drawer}

      {/* Header thanh công cụ chính (ngoài chart) */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-gray-900">Funnel</h3>
          <span className="text-sm text-gray-600">
            {(funnelTypeOptions.find(x => x.value === (newFunnelType || funnelType))?.label) || 'Sequential'} funnel
          </span>
        </div>
        <Button
          label="Step editor"
          icon="pi pi-pencil"
          outlined
          onClick={() => setDrawerOpen(true)}
        />
      </div>

      {/* HÀNG NGANG CÁC STEP (luôn ở ngay trên chart) */}
      {StepsRow}

      {/* KHU VỰC CHART (tuỳ bạn render) */}
      <div className="w-full">
        {typeof renderChart === 'function' ? renderChart(steps) : children}
      </div>
    </div>
  );
};

export default FunnelFilterPanel;
