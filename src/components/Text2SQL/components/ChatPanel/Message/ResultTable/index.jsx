/**
 * ResultTable component
 */
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

export default function ResultTable({ data = [] }) {
  if (!data || data.length === 0) return <div>No results</div>;
  const columns = Object.keys(data[0]);
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <DataTable
        value={data}
        size="small"
        scrollable
        scrollHeight="400px"
        stripedRows
      >
        {columns.map((col) => (
          <Column
            key={col}
            field={col}
            header={col}
            className="min-w-[120px]"
          />
        ))}
      </DataTable>
    </div>
  );
}
