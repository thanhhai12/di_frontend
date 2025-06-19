import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';

function AbTestOverviewFilterPanel({onClose}) {
  const savedFilterValues = JSON.parse(localStorage.getItem('savedOverviewFilterValues'))

  const sourceDataOptions = [
    { label: 'MMP source data', value: 'mmp' },
    { label: 'Ingame source data', value: 'ingame' },
  ]
  const currentSourceData = savedFilterValues?.sourceData
  const [sourceData, setSourceData] = useState(currentSourceData)

  const currentStartDate = savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);



  const filterData = () => {
    const ticket = {
      ...savedFilterValues,

      sourceData: sourceData,

      startDate: startDate,
      endDate: endDate,
    }
    console.log(ticket);

    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedFilterValues &&
        JSON.stringify(savedFilterValues[key]) != JSON.stringify(value)
      ) {
        change = true
      }
    })

    if (!change && savedFilterValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL"
      }
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK"
    }
  }
  const onRefresh = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    // console.log('data:', data);
    localStorage.setItem('savedOverviewFilterValues', JSON.stringify(data.ticket))
    const timestamp = Date.now()
    localStorage.setItem('overviewFilterValuesID', JSON.stringify(timestamp))
    onClose({ status: "SAVED" })
  }

  return (
    <div className="flex mr-3 w-full justify-between items-center">
      <div className="flex items-center">
        <h5 className='mr-3 font-semibold'>Date range</h5>
        <MyDateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>
      <div className="flex items-center ml-5 mr-5">
        <h5 className='mr-3 font-semibold'>Source</h5>
        <Dropdown
        className="w-[230px]"
          options={sourceDataOptions}
          value={sourceData}
          onChange={e => { setSourceData(e.value) }}
          placeholder="Select..."
        />
      </div>
      <div className="flex items-center ml-auto">
        <Button
          label="Refresh"
          outlined
          onClick={onRefresh}
        />
      </div>
    </div>
  )

}

export default AbTestOverviewFilterPanel