import { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import AbTestNewTicket from '../AbTestNewTicket';
import ConfirmDeletion from '../../ConfirmDeletion';
import ErrorMessage from '../../ErrorMessage';
import AbTestChart from './AbTestChart';
import { Dropdown } from 'primereact/dropdown';
// import { selectTicket, clearTicket } from '../../../action/TicketSelect';
// import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import InsetSpinner from '../../InsetSpinner';

const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

function AbTestTicketDetail() {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL
  const dispatch = useDispatch();

  const [ticketInfo, setTicketInfo] = useState({});
  const prevGameIdRef = useRef();
  const [fetchingTicketInfo, setFetchingTicketInfo] = useState(false);
  const [chartRefreshCount, setChartRefreshCount] = useState(0)
  const [editingTicket, setEditingTicket] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const handleDelete = async () => {
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
    url_builder += `/${id}`
    const token = localStorage.getItem('userToken');
    const response = await fetch(url_builder, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
      },
    });
    if (response.ok) {
      console.log('Item deleted!');
      setShowConfirmDelete(false);
      navigate(`/${ticketInfo.project.app_id}/ab-test-advanced-analysis/`);
    } else {
      const errorData = await response.json()
      setError(errorData);
    }

  };

  const fetchTicketInfo = async () => {
    try {
      setFetchingTicketInfo(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      url_builder += `/${id}`
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, { headers: { 'Authorization': `Token ${token}` } });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData);
        setFetchingTicketInfo(false);
        return;
      }
      const data = await response.json();
      setTicketInfo(data);
      // dispatch(selectTicket(data))

      // dispatch(selectExperiment(data.experiment))
      // dispatch(selectApp(data.project))
      const gameId = data.project?.id
      if (gameId != prevGameIdRef.current) {
        prevGameIdRef.current = gameId;
      }
      setFetchingTicketInfo(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  useEffect(() => {
    fetchTicketInfo();
    return () => {
      // dispatch(selectTicket(null))
    };
  }, [id]);

  const handleOnEditTicket = ({ status }) => {
    setEditingTicket(false)
    if (status == "EDITED") {
      fetchTicketInfo()
      setChartRefreshCount(chartRefreshCount + 1)
    }
  }
  const shorten = (metric) => {
    if (!metric) {
      return ""
    }
    const metricName = metric.split(',')
    const take = metricName.slice(0, 3)
    const finalString = take.join(', ') + (metricName.length > 3 ? ',...' : '')
    return finalString
  }
  const displayEvents = (value) => {
    if (!value) return ""
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name }));
    const options = events.concat(custom_events)
    const metricName = value.split(',')
    const take = metricName.slice(0, 3)
    const finalString = take.map(item => {
      const found = options.find(opt => opt.value === item);
      return found ? found.label : item;
    }).join(', ') + (metricName.length > 3 ? ',...' : '');
    return finalString;
  }

  const displayInvalidUsers = (value) => {
    if (!value) return ""
    const invalidUserOptions = [
      { value: "user_contain_first_open", label: "No `first_open` event" },
      { value: "user_multi_ab_experiment", label: "Multiple AB Experiments" },
      { value: "user_multi_variant", label: "Multiple Variants" },
      { value: "user_success_config", label: "Load config failed" },
      { value: "non_multi_user_id", label: "Multi User ID" },
      { value: "valid_country_user", label: "Invalid Country Users" },
    ];
    const filterNames = value.split(',')
    const take = filterNames.slice(0, 3)
    const finalString = take.map(item => {
      const found = invalidUserOptions.find(opt => opt.value === item);
      return found ? found.label : item;
    }).join(', ') + (filterNames.length > 3 ? ',...' : '');
    return finalString;
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 p-4">
      <div className="w-full space-y-6">
        {/* Header Card */}
        <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 transition-all hover:shadow-md">
          <InsetSpinner loading={fetchingTicketInfo} />
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <i className="pi pi-ticket text-2xl text-blue-500 animate-pulse" />
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {ticketInfo.name || 'Ticket Details'}
              </h1>
              {ticketInfo.status && (
                <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1
                  ${ticketInfo.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-700'}`}>
                  <i className={`pi ${ticketInfo.status === 'active' ? 'pi-check-circle' : 'pi-clock'}`} />
                  {ticketInfo.status}
                </span>
              )}
            </div>
            <div className="flex gap-3">
              <Button icon="pi pi-arrow-left" label="Back"
                className="p-button-text hover:scale-105 transition-transform"
                tooltip="Back to List"
                tooltipOptions={{ position: 'bottom' }}
                onClick={() => navigate(`/${ticketInfo.project.app_id}/ab-test-advanced-analysis`)} />
              <Button
                icon="pi pi-filter"
                label="Filter"
                className="p-button-outlined hover:scale-105 transition-transform"
                tooltip="Edit Ticket"
                tooltipOptions={{ position: 'bottom' }}
                onClick={() => setEditingTicket(true)} />
              <Button icon="pi pi-trash" label="Delete"
                className="p-button-danger hover:scale-105 transition-transform"
                tooltip="Delete Ticket"
                tooltipOptions={{ position: 'bottom' }}
                onClick={() => setShowConfirmDelete(true)} />
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Filter Panel */}
            <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-5 hover:shadow-lg transition-all">
              <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white flex items-center gap-2">
                <i className="pi pi-sliders-h text-blue-400 animate-bounce" /> Test Configuration
              </h2>
              {[
                { label: "Date Range", value: `${ticketInfo.start_date} to ${ticketInfo.end_date}`, icon: "pi-calendar-plus" },
                { label: "Experiment", value: ticketInfo.experiment, icon: "pi-filter" },
                { label: "Variants", value: ticketInfo.variant, icon: "pi-filter" },
                { label: "Date diff", value: ticketInfo.date_diff, icon: "pi-filter" },
                { label: "Session", value: ticketInfo.session, icon: "pi-filter" },
                { label: "Countries", value: shorten(ticketInfo.country), icon: "pi-globe" },
                { label: "Version", value: ticketInfo.version, icon: "pi-tag" },
                { label: "Channel", value: shorten(ticketInfo.channel), icon: "pi-filter" },
                { label: "Campaign", value: shorten(ticketInfo.campaign), icon: "pi-filter" },
                { label: "Adgroup", value: shorten(ticketInfo.adgroup), icon: "pi-filter" },
                { label: "Creative", value: shorten(ticketInfo.creative), icon: "pi-filter" },
                { label: "Include event", value: displayEvents(ticketInfo.include_segment), icon: "pi-filter" },
                { label: "Exclude event", value: displayEvents(ticketInfo.exclude_segment), icon: "pi-filter" },
                { label: "Segment date diff", value: ticketInfo.segment_date_diff, icon: "pi-filter" },
                { label: "Exclude invalid users", value: displayInvalidUsers(ticketInfo.exclude_invalid_users), icon: "pi-user-minus" },
                { label: "Baseline", value: ticketInfo.baseline || "0", icon: "pi-compass" },
                { label: "Significance", value: `${ticketInfo.significant_interval}%`, icon: "pi-chart-pie" }
              ].filter(item => item.value).map(item => (
                <div key={item.label} className="mb-2 last:mb-0 flex items-center gap-3">
                  <i className={`pi ${item.icon} text-blue-400`} />
                  <div>
                    <dt className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.label}</dt>
                    <dd className="text-sm text-slate-900 dark:text-white">{item.value}</dd>
                  </div>
                </div>
              ))}
            </div>

            {/* Metrics Panel */}
            <div className="lg:col-span-2 bg-slate-100 dark:bg-slate-700 rounded-lg p-5">
              <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white flex items-center gap-2">
                <i className="pi pi-chart-bar text-blue-400" /> Metrics Configuration
              </h2>

              <div className="space-y-6">
                {/* Default Metrics */}
                <section>
                  <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <i className="pi pi-database text-green-400" /> Default Metrics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: "Activity Metrics", value: ticketInfo.date_metrics, icon: "pi-calendar" },
                      { label: "Cohort Metrics", value: ticketInfo.cohort_metrics, icon: "pi-users" }
                    ].filter(item => item.value).map(item => (
                      <div key={item.label} className="bg-white dark:bg-slate-600 rounded-lg p-4 flex items-start gap-3">
                        <i className={`pi ${item.icon} text-xl text-blue-400 mt-1`} />
                        <div>
                          <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">{item.label}</h4>
                          <p className="text-sm text-slate-700 dark:text-slate-200">{shorten(item.value)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Event Metrics */}
                <section>
                  <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <i className="pi pi-bolt text-yellow-400" /> Event Metrics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: "Conversion Rate", value: ticketInfo.conversion_metrics, icon: "pi-arrow-right-arrow-left" },
                      { label: "Average Actions", value: ticketInfo.avg_action_metrics, icon: "pi-chart-line" }
                    ].filter(item => item.value).map(item => (
                      <div key={item.label} className="bg-white dark:bg-slate-600 rounded-lg p-4 flex items-start gap-3">
                        <i className={`pi ${item.icon} text-xl text-blue-400 mt-1`} />
                        <div>
                          <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">{item.label}</h4>
                          <p className="text-sm text-slate-700 dark:text-slate-200">{shorten(item.value)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Custom Metrics */}
                {ticketInfo.custom_metrics && (
                  <section>
                    <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                      <i className="pi pi-cog text-purple-400" /> Custom Metrics
                    </h3>
                    <div className="bg-white dark:bg-slate-600 rounded-lg p-4 flex items-start gap-3">
                      <i className="pi pi-cog text-xl text-purple-400 mt-1" />
                      <div>
                        <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">Custom Metrics</h4>
                        <p className="text-sm text-slate-700 dark:text-slate-200">{shorten(ticketInfo.custom_metrics)}</p>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Chart Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <i className="pi pi-chart-line text-blue-400 text-2xl" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Results Analysis</h2>
            </div>
            <Button icon="pi pi-refresh" label="Refresh"
              className="p-button-outlined"
              tooltip="Refresh Chart"
              tooltipOptions={{ position: 'bottom' }}
              onClick={() => setChartRefreshCount(chartRefreshCount + 1)} />
          </div>

          <div className="flex flex-wrap gap-4 mb-6">
            {[
              { color: "bg-slate-300", label: "INSIGNIFICANT", icon: "pi-pause-circle" },
              { color: "bg-red-300", label: "Negative Impact", icon: "pi-arrow-down" },
              { color: "bg-green-300", label: "Positive Impact", icon: "pi-arrow-up" }
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-4 h-4 ${item.color} rounded mr-1`} />
                <i className={`pi ${item.icon} ${item.color === 'bg-red-300' ? 'text-red-500' : item.color === 'bg-green-300' ? 'text-green-500' : 'text-slate-500'}`} />
                <span className="text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
              </div>
            ))}
          </div>

          {ticketInfo.id && <AbTestChart ticketInfo={ticketInfo} refreshCount={chartRefreshCount} />}
        </div>

        {/* Modals */}
        {editingTicket &&
          <AbTestNewTicket
            currentTicket={ticketInfo}
            onClose={handleOnEditTicket}
            filters={filters}
            fetchingFilters={fetchingFilters}
          />
        }
        <ConfirmDeletion
          visible={showConfirmDelete}
          onHide={() => setShowConfirmDelete(false)}
          onConfirm={handleDelete}
          message="Are you sure you want to delete this ticket? This action cannot be undone."
        />
        {error && (
          <ErrorMessage
            message={error}
            onClose={() => setError(null)}
            duration={10000}
          />
        )}
      </div>
    </div>
  );
}

export default AbTestTicketDetail;
