import { InputNumber } from 'primereact/inputnumber';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TimelineFilterPanel({ ticketDetail, ticketNewData, callbackUpdate }) {
  const ticketFilters = ticketDetail.filters || {}
  const [minuteGroupBy, setMinuteGroupBy] = useState(1)
  const [timeLimit, setTimeLimit] = useState(1)

  useEffect(() => {
    setMinuteGroupBy(ticketFilters.minute_group_by || 1)
    setTimeLimit(ticketFilters.time_limit / 3600 || 1)
  }, [ticketFilters])

  return (
    <div className='flex items-center'>
      <div className='mr-16 flex items-center'>
        <span className="text-gray-700 text-sm whitespace-nowrap ml-6">Step(m):</span>
        <InputNumber
          min={1}
          max={10}
          value={minuteGroupBy}
          onChange={e => { setMinuteGroupBy(e.value); callbackUpdate({ minute_group_by: e.value }) }}
          showButtons
          buttonLayout="horizontal"
          incrementButtonIcon="pi pi-chevron-up"
          decrementButtonIcon="pi pi-chevron-down"
          style={{ width: 48, background: 'none', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 13, padding: 0 }}
          inputStyle={{ textAlign: 'center', background: 'none', border: 'none', fontSize: 15, padding: 0, width: 30 }}
          incrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
          decrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
          className="custom-inputnumber-no-bg"
        />
      </div>
      <span className='mr-0'>|</span>
      <div className='mr-16 flex items-center'>
        <span className="text-gray-700 text-sm whitespace-nowrap ml-6">Period(h):</span>
        <InputNumber
          min={1}
          max={10}
          value={timeLimit}
          onChange={e => { setTimeLimit(e.value); callbackUpdate({ time_limit: e.value * 3600 }) }}
          showButtons
          buttonLayout="horizontal"
          incrementButtonIcon="pi pi-chevron-up"
          decrementButtonIcon="pi pi-chevron-down"
          style={{ width: 48, background: 'none', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 13, padding: 0 }}
          inputStyle={{ textAlign: 'center', background: 'none', border: 'none', fontSize: 15, padding: 0, width: 30 }}
          incrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
          decrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
          className="custom-inputnumber-no-bg"
        />
      </div>
      <span className='mr-0'>|</span>
    </div>
  )
}

export default TimelineFilterPanel