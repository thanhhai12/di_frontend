import React, { useEffect, useState } from 'react';
import 'react-date-range/dist/styles.css'; // main css file
import 'react-date-range/dist/theme/default.css'; // theme css file
import { DateRangePicker } from 'react-date-range';
import { addDays } from 'date-fns';
import { Button } from 'primereact/button';


const MyDateRangePicker = ({ startDate, endDate, onStartDateChange, onEndDateChange }) => {
  const [showCalender, setShowCalender] = useState(false)
  const [raisedButton, setRaisedButton] = useState(0)

  const onShortcutClick = (e) => {
    onStartDateChange(e.startDate)
    onEndDateChange(e.endDate)
    setRaisedButton(e.index)
    setShowCalender(false)
  }
  const onDateRangeClick = (e) => {
    setRaisedButton(0)
    setShowCalender(!showCalender)
  }
  const onDateRangePick = (e) => {
    onStartDateChange(e.selection.startDate)
    onEndDateChange(e.selection.endDate)
  }

  return (
    <div className="select-none flex flex-wrap gap-x-1 gap-y-1 mt-1 mb-1">
      <div onClick={onDateRangeClick}
        className={`p-2 rounded-lg cursor-pointer 
          ${raisedButton == 0 ? "bg-gray-300 ring-1" : "bg-gray-100"}`
        }
      >
        {startDate.toLocaleDateString('en-ca')} &emsp; {endDate.toLocaleDateString('en-ca')}
      </div>
      {
        [
          {
            label: "Last 7 days",
            index: 1,
            startDate: addDays(new Date(), -7),
            endDate: new Date(),
          },
          {
            label: "Last 14 days",
            index: 2,
            startDate: addDays(new Date(), -14),
            endDate: new Date(),
          },
          {
            label: "Last 30 days",
            index: 3,
            startDate: addDays(new Date(), -30),
            endDate: new Date(),
          },
          {
            label: "Last 60 days",
            index: 4,
            startDate: addDays(new Date(), -60),
            endDate: new Date(),
          },
          {
            label: "Last 90 days",
            index: 5,
            startDate: addDays(new Date(), -90),
            endDate: new Date(),
          },
        ].map((item) => (
          <div key={item.index} onClick={() => onShortcutClick(item)}
            className={`p-2 rounded-lg cursor-pointer 
              ${raisedButton == item.index ? "bg-gray-300 ring-1" : "bg-gray-100"}`
            }
          >
            {item.label}
          </div>
        ))
      }

      {
        showCalender ?
          <div className='absolute mt-10 z-999 flex flex-col items-end'>
            <DateRangePicker
              onChange={onDateRangePick}
              showSelectionPreview={true}
              moveRangeOnFirstSelection={false}
              months={2}
              ranges={[{
                startDate: startDate,
                endDate: endDate,
                key: 'selection'
              }]}
              direction="horizontal"
            />
            <Button severity="secondary" onClick={() => setShowCalender(false)}
              style={{ padding: "6px" }}
            >Close</Button>
          </div> : null
      }
    </div >
  );
};

export default MyDateRangePicker;