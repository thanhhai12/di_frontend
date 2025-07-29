import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import InsetSpinner from "../../../InsetSpinner";

function PvalueViewer({ pValueData, loading = false }) {  
  const formattedRawChartData = (pValueData || [])
    .filter(item => item && typeof item === 'object') // Filter out invalid items
    .map(item => {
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
          variant: item.variant || 'Unknown',
          treatment_mean: 'N/A',
          baseline_mean: 'N/A',
          diff: 'N/A',
          t_stat: 'N/A',
          p_value: 'N/A',
          ci_95_pct: ['N/A', 'N/A'],
          ci_99_pct: ['N/A', 'N/A'],
          is_significant: false,
        }
      }
    })

  return (
    <div className="w-full overflow-x-auto relative">
      <DataTable
        value={formattedRawChartData}
        size="small"
        className='w-full min-w-full'
        scrollable
        scrollHeight="400px"
      >
        <Column field="variant" header="Variant" sortable style={{ minWidth: '80px' }} />
        <Column field="treatment_mean" header="Treatment Mean" sortable style={{ minWidth: '120px' }} />
        <Column field="baseline_mean" header="Baseline Mean" sortable style={{ minWidth: '120px' }} />
        <Column field="diff" header="Diff" sortable style={{ minWidth: '100px' }} />
        <Column field="t_stat" header="T Stat" sortable style={{ minWidth: '100px' }} />
        <Column field="p_value" header="P Value" sortable style={{ minWidth: '100px' }} />
        <Column field="ci_95_pct" header="CI 95%" style={{ minWidth: '120px' }} />
        <Column field="ci_99_pct" header="CI 99%" style={{ minWidth: '120px' }} />
        <Column
          field="is_significant"
          header="Significant"
          sortable
          style={{ minWidth: '100px' }}
        />
      </DataTable>
      <InsetSpinner loading={loading} />
    </div>
  )
}

PvalueViewer.defaultProps = {
  pValueData: [],
  loading: false,
};

export default PvalueViewer