import { InputNumber } from 'primereact/inputnumber';
import { useState, useEffect } from 'react';

function TimelineSelector({ saveKey }) {
  const saveTimeline = JSON.parse(localStorage.getItem(saveKey));

  const [minuteGroupBy, setMinuteGroupBy] = useState(saveTimeline?.minuteGroupBy || 1)
  const [timeLimit, setTimeLimit] = useState(saveTimeline?.timeLimit || 3600)

  const saveLocal = (key, value) => {
    localStorage.setItem(saveKey, JSON.stringify({
      ...saveTimeline,
      [key]: value
    }))
  }

  return (
    <div className='flex mb-6'>
      <div className='mr-4'>
        <div>
          Minutes to group
        </div>
        <InputNumber
          placeholder='Minutes'
          value={minuteGroupBy}
          onChange={e => { setMinuteGroupBy(e.value); saveLocal("minuteGroupBy", e.value) }}
        />
      </div>
      <div>
        <div>
          Time limit
        </div>
        <InputNumber
          placeholder='Seconds'
          value={timeLimit}
          onChange={e => { setTimeLimit(e.value); saveLocal("timeLimit", e.value) }}
        />
      </div>
    </div>
  )
}

export default TimelineSelector