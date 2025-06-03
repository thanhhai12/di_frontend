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
    <div className="max-w-[550px] font-bold select-none flex flex-wrap gap-y-1 gap-x-4 mt-1 mb-1 p-1 bg-gray-200 rounded-xl items-center">
      {/* <div className='ml-2 font-normal'>
        Select last:
      </div>
      {
        [
          {
            label: "7 days",
            index: 1,
            startDate: addDays(new Date(), -7),
            endDate: new Date(),
          },
          {
            label: "14 days",
            index: 2,
            startDate: addDays(new Date(), -14),
            endDate: new Date(),
          },
          {
            label: "30 days",
            index: 3,
            startDate: addDays(new Date(), -30),
            endDate: new Date(),
          },
          {
            label: "90 days",
            index: 5,
            startDate: addDays(new Date(), -90),
            endDate: new Date(),
          },
        ].map((item) => (
          <div key={item.index} onClick={() => onShortcutClick(item)}
            className={`py-1 px-3 rounded-lg cursor-pointer 
              ${raisedButton == item.index ? "bg-white" : ""}`
            }
          >
            {item.label}
          </div>
        ))
      } */}

      <div onClick={onDateRangeClick}
        className={`flex flex-wrap py-1 px-3 rounded-lg cursor-pointer ml-1
          ${raisedButton == 0 ? "bg-white" : ""}`
        }
      >
        <span>{startDate.toLocaleDateString('en-ca')}</span>
        &emsp;
        <span>{endDate.toLocaleDateString('en-ca')}</span>
        <svg className='w-[15px] h-[20px] mt-1 ml-2'>
          <path d="M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61541 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3944 7.01744 10.398Z" fill="currentColor"></path>
        </svg>
      </div>

      {
        showCalender ?
          <div className=''>
            <div className='fixed top-0 left-0 right-0 bottom-0 z-[99]'
              onClick={() => setShowCalender(false)}
            ></div>
            <div className='absolute left-50 z-999 flex flex-col items-end rounded-lg ring-2 overflow-hidden'>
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
            </div>
          </div> : null
      }
    </div >
  );
};

export default MyDateRangePicker;