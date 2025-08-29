import VariantsStatTable from "@/components/Common/Charts/VariantsStatTable";

/**
 * StatTable component - A wrapper around the common VariantsStatTable component
 * This maintains backward compatibility while using the reusable common component
 * @param {Object} props - All props are passed through to VariantsStatTable
 */
function StatTable(props) {
  // Pass all props through to the common VariantsStatTable component
  return <VariantsStatTable {...props} />;
}

export default StatTable;
