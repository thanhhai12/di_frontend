import SingleFilterSelector from "../../../../Common/ComparativeFilterSelector/SingleFilterSelector";


export default function PrimaryFiltersPanel({
  generalFilters,
  onUpdate,
  filters,
  fetchingFilters,
}) {
  const ticketDetailProxy = { general_filter: generalFilters };

  return (
    // chiều cao tối thiểu của card bên Primary; chỉnh con số nếu muốn
    <div className="min-h-[140px]">
      <SingleFilterSelector
        ticketDetail={ticketDetailProxy}
        ticketNewData={{}}
        filterkey="general_filter"
        isSecondary={false}
        callbackUpdate={onUpdate}
        filters={filters}
        fetchingFilters={fetchingFilters}
        keyDateFilterType="activity"
        showUserValidations={false}
      />
    </div>
  );
}
