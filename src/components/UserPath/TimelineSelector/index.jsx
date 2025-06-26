import { InputNumber } from 'primereact/inputnumber';

function TimelineSelector() {

  return (
    <div className='flex mb-4'>
      <div className='mr-4'>
        <div>
          Minutes to group
        </div>
        <InputNumber
          placeholder='Minutes'
        />
      </div>
      <div>
        <div>
          Time limit
        </div>
        <InputNumber
          placeholder='Seconds'
        />
      </div>
    </div>
  )
}

export default TimelineSelector