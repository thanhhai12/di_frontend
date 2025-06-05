import UserPathFilterBoard from "./UserPathFilterBoard"
import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';

function UserPathSelector({ isSecondary, onRemove }) {
  const [openFilterBoard, setOpenFilterBoard] = useState(false)
  const saveFilterKeyPrimary = {
    filterValue: "savedPrimaryCohortFilterVal",
    filterId: "savedPrimaryCohortFilterId"
  }
  const saveFilterKeyComparative = {
    filterValue: "savedSecondaryCohortFilterVal",
    filterId: "savedSecondaryCohortFilterId"
  }
  const saveFilterKey = isSecondary ? saveFilterKeyComparative : saveFilterKeyPrimary
  const savedFilterValues = JSON.parse(localStorage.getItem(saveFilterKey.filterValue))

  return (
    <div className=''>
      <div className='bg-white hover:bg-gray-50 transition-colors duration-200 
        shadow-sm hover:shadow-md rounded-xl p-6 
        border border-gray-200 dark:border-gray-700 dark:bg-gray-800
        flex flex-col gap-4 w-[680px]'
      >
        <div className='flex items-center justify-between h-[60px]'>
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
            localKey={saveFilterKey}
          /> : (
            <>
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm">
                {savedFilterValues && Object.entries(savedFilterValues).map(([key, value]) => (
                  <div key={key} className="col-span-1">
                    <div className="flex flex-col space-y-1">
                      <span className="text-gray-500 dark:text-gray-400 font-medium capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="font-medium">
                        {Array.isArray(value)
                          ? value.join(', ') || 'None'
                          : value?.toString() || 'None'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                label="Edit Filters"
                onClick={() => setOpenFilterBoard(true)}
              />
            </>
          )

        }
      </div>
    </div>
  )
}


export default UserPathSelector