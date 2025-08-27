import { useSelector } from "react-redux"
import SingleFilterSelector from "./SingleFilterSelector"
import { useMemo } from "react"
import { Card } from "primereact/card"
import { Divider } from "primereact/divider"
import { Button } from "primereact/button"

function ComparativeFilterSelector({ticketDetail, ticketNewData, callbackUpdate}) {
  const ticketFilters = ticketDetail.filters || {}
  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const additionalCohort = useMemo(() => {
    if (ticketNewData.comparative_filter === undefined) {
      return ticketFilters.comparative_filter
    } else {
      if (ticketNewData.comparative_filter) return true
      else if (ticketNewData.comparative_filter == "") return false
    }
  }, [ticketFilters, ticketNewData])

  const addComparativeCohort = () => {
    callbackUpdate({
      comparative_filter: ticketNewData.primary_filter || ticketFilters.primary_filter || "{}"
    })
  }
  const removeComparativeCohort = () => {
    callbackUpdate({
      comparative_filter: ""
    })
  }

  return (

    <Card className="relative">
      {/* <InsetSpinner loading={fetchingTicket} /> */}
      <div className="flex w-full gap-4">
        <div className="w-1/2">
          <div className="flex items-center gap-2 mb-3">
            <i className="pi pi-users text-blue-500"></i>
            <h2 className="text-xl font-semibold text-gray-800">Primary</h2>
          </div>
          <SingleFilterSelector
            filters={filters}
            fetchingFilters={fetchingFilters}

            filterkey="primary_filter"
            ticketDetail={ticketFilters}
            ticketNewData={ticketNewData}
            callbackUpdate={callbackUpdate}
          />
        </div>

        <Divider layout="vertical" />

        <div className="w-1/2">
          <div className="flex items-center gap-2 mb-3 relative">
            <i className="pi pi-chart-line text-red-500"></i>
            <h2 className="text-xl font-semibold text-gray-800">Comparative</h2>
            {additionalCohort && (
              <div style={{ position: 'relative', width: 0, height: 0 }}>
                <Button
                  icon="pi pi-times"
                  className="p-button-rounded p-button-text p-button-danger"
                  style={{
                    position: 'absolute',
                    right: '-40px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                  }}
                  onClick={removeComparativeCohort}
                  tooltip="Remove Comparative path"
                  tooltipOptions={{ position: 'top' }}
                />
              </div>
            )}
          </div>
          {additionalCohort ? (
            <SingleFilterSelector
              filters={filters}
              fetchingFilters={fetchingFilters}

              filterkey="comparative_filter"
              isSecondary={true}
              ticketDetail={ticketFilters}
              ticketNewData={ticketNewData}
              callbackUpdate={callbackUpdate}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full mb-7">
              <i className="pi pi-plus-circle text-4xl text-gray-400 mb-3"></i>
              <Button
                label="Add Comparative Cohort"
                icon="pi pi-plus"
                onClick={addComparativeCohort}
                className="p-button-outlined"
              />
              <p className="text-gray-500 mt-2 text-sm">Compare with another cohort to analyze differences</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

export default ComparativeFilterSelector