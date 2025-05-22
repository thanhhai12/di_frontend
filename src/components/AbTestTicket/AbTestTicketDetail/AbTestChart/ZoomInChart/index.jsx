import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ErrorMessage from '../../../../ErrorMessage';
import { useEffect, useState, useRef } from 'react';
import './zoom-in-chart.css';
import Plot from 'react-plotly.js';
import { InputNumber } from 'primereact/inputnumber';


function ZoomInChart({ ticketInfo, rawChartData, metricType, metricId }) {
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [compareMetricByDate, setCompareMetricByDate] = useState(false);
  const [distributionInterval, setDistributionInterval] = useState(2)
  const [distributionChartDataRaw, setDistributionChartDataRaw] = useState(null)

  const formattedRawChartData = rawChartData?.variants.map(item => {
    return {
      variant: item.variant,
      treatment_mean: item.treatment_mean.toFixed(4),
      baseline_mean: item.baseline_mean.toFixed(4),
      diff: item.diff.toFixed(4),
      t_stat: item.t_stat?.toFixed(4),
      p_value: item.p_value.toFixed(4),
      ci_95_pct: item.ci_95_pct.map(i => i.toFixed(4)).join(", "),
      ci_99_pct: item.ci_99_pct.map(i => i.toFixed(4)).join(", "),
      is_significant: item.is_significant ? "Yes" : "No",
    }
  })

  const metricByDateChartDataByVariant = (chartData?.metric_by_date || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateChartData = {
    data:
      Object.keys(metricByDateChartDataByVariant).map((key) => {
        return {
          x: metricByDateChartDataByVariant[key].map(item => item.event_date),
          y: compareMetricByDate ?
            metricByDateChartDataByVariant[key].map((item, index) => {
              let value = null
              try {
                value = item.chart_value / metricByDateChartDataByVariant[ticketInfo.baseline || '0'][index].chart_value - 1
              } catch { }
              return value
            })
            : metricByDateChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      yaxis: {
        tickformat: compareMetricByDate ? '.0%' : null,
      },
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }

  const metricByDateDiffChartDataByVariant = (chartData?.metrics_by_date_diff || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateDiffChartData = {
    data:
      Object.keys(metricByDateDiffChartDataByVariant).map((key) => {
        return {
          x: metricByDateDiffChartDataByVariant[key].map(item => item.date_diff),
          y: metricByDateDiffChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }


  const metricByDateDiffCumsumChartDataByVariant = (chartData?.metrics_by_date_diff_cumsum || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateDiffCumsumChartData = {
    data:
      Object.keys(metricByDateDiffCumsumChartDataByVariant).map((key) => {
        return {
          x: metricByDateDiffCumsumChartDataByVariant[key].map(item => item.date_diff),
          y: metricByDateDiffCumsumChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }


  const distributionChartDataByVariant = (distributionChartDataRaw || chartData?.distribution || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const distributionChartData = {
    data:
      Object.keys(distributionChartDataByVariant).map((key) => {
        return {
          x: distributionChartDataByVariant[key].map(item => item.user_metric_value),
          y: distributionChartDataByVariant[key].map(item => item.distribution),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }
  const distributionAverage = Object.keys(distributionChartDataByVariant).map(key => {
    return {
      variant: key,
      mean: distributionChartDataByVariant[key][0].mean.toFixed(4),
      median: distributionChartDataByVariant[key][0].median.toFixed(4),
      mode: distributionChartDataByVariant[key][0].mode.toFixed(4),
    }
  })

  useEffect(() => {
    const fetchChartData = async () => {
      setChartData([])
      try {
        if (!ticketInfo || !metricType || !metricId) {
          return
        }
        setFetchingChartData(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report/metrics-zoom-in`
        url_builder += `?id=${ticketInfo.id}`
        url_builder += `&metric_type=${metricType}`
        url_builder += `&metric_id=${metricId}`
        // url_builder += `&refresh=true`

        const response = await fetch(url_builder);
        const data = await response.json();
        if (!response.ok) {
          setError(JSON.stringify(data));
          setFetchingChartData(false)
          return;
        } else {
          setChartData(data);
        }

        setFetchingChartData(false)
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();
  }, [ticketInfo, metricType, metricId]);


  const getDistributionChartDataRaw = async () => {
    if (fetchingChartData) return
    setDistributionChartDataRaw([]);
    setFetchingChartData(true)
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report/distribution-chart`
    url_builder += `?id=${ticketInfo.id}`
    url_builder += `&metric_type=${metricType}`
    url_builder += `&metric_id=${metricId}`
    url_builder += `&interval=${distributionInterval}`

    const response = await fetch(url_builder);
    const data = await response.json();
    if (!response.ok) {
      setError(JSON.stringify(data));
      setFetchingChartData(false)
      return;
    } else {
      setDistributionChartDataRaw(data.data);
    }
    setFetchingChartData(false)
  }


  return (
    <div className="zoom-in-chart">
      {fetchingChartData ? "Loading Chart Data..." : null}
      <div className='flex gap-x-0 gap-y-3 flex-wrap justify-between'>
        <div className='flex flex-col items-center '>
          <h4>Metric by date</h4>
          <div className='flex items-start'>
            <Plot
              data={metricByDateChartData.data}
              layout={metricByDateChartData.layout}
              className={`w-[690px] h-[250px]`}
              config={{ displaylogo: false }}
            />
            <div className='bg-gray-200 p-1 rounded-xl cursor-pointer'
              onClick={() => setCompareMetricByDate(!compareMetricByDate)}
            >
              <div className={`p-1 rounded-lg ${compareMetricByDate ? "" : "bg-white"}`}>
                Default
              </div>
              <div className={`p-1  rounded-lg ${compareMetricByDate ? "bg-white" : ""}`}>
                Compare
              </div>
            </div>
          </div>
        </div>
        <div className='flex flex-col items-center'>
          <h4>Metric by date diff</h4>
          <Plot
            data={metricByDateDiffChartData.data}
            layout={metricByDateDiffChartData.layout}
            className={`w-[500px] h-[250px]`}
            config={{ displaylogo: false }}
          />
        </div>
        <div className='flex flex-col items-center distribution-chart'>
          <h4>Metric distribution</h4>
          <div className='flex'>
            <Plot
              data={distributionChartData.data}
              layout={distributionChartData.layout}
              className={`w-[690px] h-[250px]`}
              config={{ displaylogo: false }}
            />
            <div className='flex flex-col'>
              Interval
              <InputNumber
                value={distributionInterval}
                onValueChange={(e) => setDistributionInterval(e.value)}
                inputStyle={{ width: '50px', padding: "6px" }}
              />
              <div className='bg-gray-100 p-1 rounded-lg cursor-pointer'
                onClick={getDistributionChartDataRaw}
              >
                Reload
              </div>
            </div>
          </div>
          <div className='ml-2'>
          </div>
        </div>
        <div className='flex flex-col items-center'>
          <h4>Metric by date diff cumsum</h4>
          <Plot
            data={metricByDateDiffCumsumChartData.data}
            layout={metricByDateDiffCumsumChartData.layout}
            className={`w-[500px] h-[250px]`}
            config={{ displaylogo: false }}
          />
        </div>
      </div>
      <div className='flex justify-between'>
        <div className='distribution-chart'>
          <DataTable value={distributionAverage} style={{ fontSize: "12px", padding: "0px" }} >
            <Column field="variant" header=""></Column>
            <Column field="mean" header="Mean"></Column>
            <Column field="median" header="Median"></Column>
          </DataTable>
        </div>
        <div className='chart-table'>
          <DataTable value={formattedRawChartData} style={{ fontSize: "14px", padding: "0px" }} >
            <Column field="variant" header="variant"></Column>
            <Column field="treatment_mean" header="treatment_mean"></Column>
            <Column field="baseline_mean" header="baseline_mean"></Column>
            <Column field="diff" header="diff"></Column>
            <Column field="t_stat" header="t_stat"></Column>
            <Column field="p_value" header="p_value"></Column>
            <Column field="ci_95_pct" header="ci_95_pct"></Column>
            <Column field="ci_99_pct" header="ci_99_pct"></Column>
            <Column field="is_significant" header="is_significant"></Column>
          </DataTable>
        </div>
      </div>
      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default ZoomInChart;