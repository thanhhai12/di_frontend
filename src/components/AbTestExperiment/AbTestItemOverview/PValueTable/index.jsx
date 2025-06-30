import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

function PvalueViewer({ pValueData }) {
  const formattedRawChartData = (pValueData).map(item => {
    try {
      return {
        variant: item.variant,
        treatment_mean: item.treatment_mean?.toFixed(4),
        baseline_mean: item.baseline_mean?.toFixed(4),
        diff: item.diff?.toFixed(4),
        t_stat: item.t_stat?.toFixed(4),
        p_value: item.p_value?.toFixed(4),
        ci_95_pct: [item.ci_95_pct[0]?.toFixed(4), item.ci_95_pct[1]?.toFixed(4)],
        ci_99_pct: [item.ci_99_pct[0]?.toFixed(4), item.ci_99_pct[1]?.toFixed(4)],
        is_significant: item.is_significant,
      }
    } catch (error) {
      return {
      }
    }
  })

  return (
    <div className="flex rounded-xl max-w-screen overflow-x-auto justify-center bg-white mt-5">
      <DataTable
        value={formattedRawChartData}
        size="small"
        className='w-full'
      >
        <Column field="variant" header="Variant" sortable />
        <Column field="treatment_mean" header="Treatment Mean" sortable />
        <Column field="baseline_mean" header="Baseline Mean" sortable />
        <Column field="diff" header="Diff" sortable />
        <Column field="t_stat" header="T Stat" sortable />
        <Column field="p_value" header="P Value" sortable />
        <Column field="ci_95_pct" header="CI 95%" />
        <Column field="ci_99_pct" header="CI 99%" />
        <Column
          field="is_significant"
          header="Significant"
          sortable
        />
      </DataTable>
    </div>
  )
}

export default PvalueViewer