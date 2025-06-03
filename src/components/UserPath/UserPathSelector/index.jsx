import UserPathFilterBoard from "./UserPathFilterBoard"
import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';

function UserPathSelector({ isSecondary, onRemove }) {

  const [openFilterBoard, setOpenFilterBoard] = useState(false)

  return (
    <div className=''>
      <div className='bg-white hover:bg-gray-50 transition-colors duration-200 
        shadow-sm hover:shadow-md rounded-xl p-6 
        border border-gray-200 dark:border-gray-700 dark:bg-gray-800
        flex flex-col gap-4 min-w-[300px]'
      >
        <div className='flex items-center justify-between min-w-[300px] h-[80px]'>
          <h3 className='text-lg font-semibold text-gray-800 dark:text-gray-200'>
            {isSecondary ? (
              <span className='flex items-center gap-2'>
                <i className='pi pi-chart-line text-purple-500'></i>
                Comparative Cohort
              </span>
            ) : (
              <span className='flex items-center gap-2'>
                <i className='pi pi-chart-bar text-blue-500'></i>
                Primary Cohort
              </span>
            )}
          </h3>
          {isSecondary && (
            <Button
              onClick={onRemove}
              tooltip="Remove cohort"
              tooltipOptions={{ position: 'left' }}
              label="╳"
              outlined
              severity="danger"
            />
          )}
        </div>

        {openFilterBoard ?
          <UserPathFilterBoard
            onClose={() => setOpenFilterBoard(false)}
            localKey={isSecondary ?
              {
                filterValue: "savedSecondaryCohortFilterVal",
                filterId: "savedSecondaryCohortFilterId"
              } :
              {
                filterValue: "savedPrimaryCohortFilterVal",
                filterId: "savedPrimaryCohortFilterId"
              }
            }
          /> : (
            <Button
              label="Edit Filters"
              onClick={() => setOpenFilterBoard(true)}
            />
          )

        }
      </div>
    </div>
  )
}


export default UserPathSelector