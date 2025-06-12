import { useSelector } from "react-redux";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { useState, useEffect, useMemo, Fragment } from 'react';
import './user-timeline.css';
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import InsetSpinner from "../../InsetSpinner";

function UserPersonaDetail() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.userPersonaPage.userPersonaUser);
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const [loading, setLoading] = useState(false);
  const [userTimelineData, setUserTimelineData] = useState(null);
  const [error, setError] = useState(null);

  // UI state
  const [expandedEvents, setExpandedEvents] = useState([]);
  const [sort, setSort] = useState("Ascending");
  const [includedEvents, setIncludedEvents] = useState([]);
  const [highlightedEvents, setHighlightedEvents] = useState([]);
  const [collapsedSession, setCollapsedSession] = useState([]);
  const [collapsedDateDiff, setCollapsedDateDiff] = useState([]);
  const [collapsedDate, setCollapsedDate] = useState([]);

  // Toggle helpers
  const toggleExpand = (stateSetter, id) =>
    stateSetter(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);

  // Unique event list for filter/highlight
  const eventList = useMemo(() => {
    if (!userTimelineData) return [];
    return [...new Set(userTimelineData.map(item => item.event_name))].sort();
  }, [userTimelineData]);

  // Group timeline data by date, dateDiff, session
  const userTimelineDataByEventDate = useMemo(() => {
    if (!userTimelineData) return {};
    const grouped = {};
    userTimelineData.forEach(item => {
      const { event_date_local_tz: date, date_diff: dateDiff, session_number: session } = item;
      item.event_timestamp = new Date(item.event_timestamp);
      grouped[date] ??= {};
      grouped[date][dateDiff] ??= {};
      grouped[date][dateDiff][session] ??= [];
      grouped[date][dateDiff][session].push(item);
    });
    // Sort sessions by timestamp
    Object.values(grouped).forEach(dateObj =>
      Object.values(dateObj).forEach(sessionObj =>
        Object.values(sessionObj).forEach(arr =>
          arr.sort((a, b) =>
            sort === "Ascending"
              ? a.event_timestamp - b.event_timestamp
              : b.event_timestamp - a.event_timestamp
          )
        )
      )
    );
    // Sort dates
    const sortedDates = Object.keys(grouped).sort((a, b) =>
      sort === "Ascending" ? new Date(a) - new Date(b) : new Date(b) - new Date(a)
    );
    return sortedDates.reduce((acc, k) => ({ ...acc, [k]: grouped[k] }), {});
  }, [userTimelineData, sort]);

  // Fetch timeline data
  useEffect(() => {
    const fetchUserTimeline = async () => {
      if (!selectedGame || !user) return;
      setLoading(true);
      try {
        const payload = {
          project: selectedGame.id,
          user_pseudo_id: user.user_pseudo_id,
          install_date: user.install_date_utc_0,
          event_name: null
        };
        const base_url = window.env.API_URL;
        const token = localStorage.getItem("userToken");
        const response = await fetch(`${base_url}/api/user-persona/user-timeline`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          const data = await response.json();
          setUserTimelineData(data.data);
        } else {
          setError(await response.json());
        }
      } catch (error) {
        setError('Error fetching timeline');
      } finally {
        setLoading(false);
      }
    };
    fetchUserTimeline();
  }, [selectedGame, user]);

  // User info display
  const displayUserValues = {
    "Overview": [
      { label: "Install date UTC0", value: user?.install_date_utc_0 },
      { label: "Last active date UTC0", value: user?.latest_active_date_utc_0 },
      { label: "Date diff UTC0", value: user?.max_date_diff_utc_0 },
      { label: "Current app version", value: user?.app_version },
      { label: "Country", value: user?.country },
      { label: "Platform", value: user?.platform },
      { label: "Total active days since install", value: user?.total_active_days_since_install },
      { label: "Session count", value: user?.session_count },
      { label: "Uninstall status", value: user?.uninstall_status },
      { label: "Total engagement time", value: user?.engagement_time },
    ],
    "Impressions and revenue": [
      { label: "Reward ads count", value: user?.reward_ad_impression_count },
      { label: "Inter ads count", value: user?.inter_ad_impression_count },
      { label: "Total ad revenue", value: user?.total_ad_revenue },
      { label: "Total IAP revenue", value: user?.iap_revenue },
    ],
    "User profile": [
      { label: "Country", value: user?.country },
      { label: "Local install date", value: user?.install_local_date },
      { label: "Latest active date (local)", value: user?.latest_active_local_date },
      { label: "Device name", value: user?.device_name },
      { label: "Platform", value: user?.platform },
      { label: "Device OS", value: user?.device_os_version },
      { label: "Device category", value: user?.device_category },
      { label: "Version on install", value: user?.install_app_version },
      { label: "Current version", value: user?.app_version },
    ],
    "UA source": [
      { label: "Channel", value: user?.channel_id },
      { label: "Campaign", value: user?.campaign_network },
      { label: "Adgroup", value: user?.adgroup_network },
      { label: "Creative", value: user?.creative_network },
    ],
    "IDs": [
      { label: "user_pseudo_id", value: user?.user_pseudo_id },
      { label: "idfv", value: user?.idfv },
      { label: "appsflyer_id", value: user?.appsflyer_id },
      { label: "idfa", value: user?.idfa },
      { label: "advertising_id", value: user?.advertising_id },
    ]
  };

  return (
    <div className="flex justify-center items-start w-full gap-x-8 px-4 py-6 bg-slate-50 min-h-screen">
      {/* User Info Card */}
      <div className="rounded-2xl bg-white p-4 w-[320px] shadow-md sticky top-8 self-start">
        <div className="flex flex-col items-center mb-6">
          <div className="w-[64px] h-[64px] bg-gray-200 rounded-full mb-2 flex items-center justify-center text-2xl text-gray-400">
            <i className="pi pi-user" />
          </div>
          <div className="font-semibold text-lg text-slate-700 break-all text-center">{user?.user_pseudo_id}</div>
        </div>
        <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
          {Object.entries(displayUserValues).map(([key, values]) => (
            <AccordionTab key={key} header={<span className="font-semibold text-slate-600">{key}</span>}>
              <div className="divide-y divide-gray-100 text-sm">
                {values.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2 gap-x-3">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium text-right text-slate-700 break-all">{item.value}</span>
                  </div>
                ))}
              </div>
            </AccordionTab>
          ))}
        </Accordion>
        <Button
          label="Back to List"
          icon="pi pi-arrow-left"
          className="w-full mt-6 p-button-text"
          onClick={() => navigate("/user-persona")}
        />
      </div>

      {/* Timeline & Controls */}
      <div className="flex-1 max-w-5xl">
        <div className="bg-white rounded-2xl shadow-md p-6 relative">
          <InsetSpinner loading={loading} />
          <div className="flex flex-wrap gap-4 mb-4 items-center">
            <MultiSelect
              placeholder="Filter events"
              options={eventList}
              value={includedEvents}
              onChange={e => setIncludedEvents(e.value)}
              maxSelectedLabels={2}
              className="min-w-[180px]"
              display="chip"
              filter
              showClear
            />
            <MultiSelect
              placeholder="Highlight events"
              options={eventList}
              value={highlightedEvents}
              onChange={e => setHighlightedEvents(e.value)}
              maxSelectedLabels={2}
              className="min-w-[180px]"
              display="chip"
              filter
              showClear
            />
            <div className="flex items-center ml-auto">
              <span className="mr-2 text-gray-500">Sort:</span>
              <Dropdown
                options={["Ascending", "Descending"]}
                onChange={e => setSort(e.value)}
                value={sort}
                className="min-w-[120px]"
              />
            </div>
          </div>
          <div className="flex justify-center text-gray-400 text-sm mb-2">
            {!loading && (!userTimelineDataByEventDate || Object.keys(userTimelineDataByEventDate).length === 0) && "No timeline data found."}
          </div>
          <div className="space-y-2">
            {Object.entries(userTimelineDataByEventDate).map(([date, userTimelineDataByDateDiff], dateIdx) => (
              <Fragment key={date}>
                {/* Level 1: Date */}
                <div className="flex items-center gap-2 mb-2" style={{ marginLeft: `${dateIdx * 32}px` }}>
                  <span className="font-bold text-blue-700 w-[140px] text-right">{date}</span>
                  <button
                    className={`pi ${collapsedDate.includes(date) ? "pi-plus" : "pi-minus"} ring-1 ring-blue-200 rounded-full p-1 ml-2 hover:bg-blue-100 transition`}
                    onClick={() => toggleExpand(setCollapsedDate, date)}
                    aria-label="Toggle date"
                  />
                </div>
                {!collapsedDate.includes(date) && Object.entries(userTimelineDataByDateDiff).map(([dateDiff, userTimelineDataBySessionNum], dateDiffIdx) => (
                  <Fragment key={dateDiff}>
                    {/* Level 2: Date diff */}
                    <div className="flex items-center gap-2 mb-2" style={{ marginLeft: `${dateIdx * 32 + 32}px` }}>
                      <span className="w-[120px] text-right text-gray-500">Date diff:</span>
                      <span className="font-semibold text-blue-600">{dateDiff}</span>
                      <button
                        className={`pi ${collapsedDateDiff.includes(date + dateDiff) ? "pi-plus" : "pi-minus"} ring-1 ring-blue-200 rounded-full p-1 ml-2 hover:bg-blue-100 transition`}
                        onClick={() => toggleExpand(setCollapsedDateDiff, date + dateDiff)}
                        aria-label="Toggle date diff"
                      />
                    </div>
                    {!collapsedDateDiff.includes(date + dateDiff) && Object.entries(userTimelineDataBySessionNum).map(([session, values]) => (
                      <Fragment key={session}>
                        {/* Level 3: Session */}
                        <div className="flex items-center gap-2 mb-2" style={{ marginLeft: `${dateIdx * 32 + 64}px` }}>
                          <span className="w-[100px] text-right text-gray-500">Session:</span>
                          <span className="font-semibold text-blue-600">{session}</span>
                          <button
                            className={`pi ${collapsedSession.includes(date + dateDiff + session) ? "pi-plus" : "pi-minus"} ring-1 ring-blue-200 rounded-full p-1 ml-2 hover:bg-blue-100 transition`}
                            onClick={() => toggleExpand(setCollapsedSession, date + dateDiff + session)}
                            aria-label="Toggle session"
                          />
                          <span className="ml-4 text-xs text-gray-400">{values.length} events</span>
                        </div>
                        {!collapsedSession.includes(date + dateDiff + session) && (
                          <div className="space-y-2" style={{ marginLeft: `${dateIdx * 32 + 96}px` }}>
                            {values
                              .filter(item => includedEvents.length === 0 || includedEvents.includes(item.event_name))
                              .map(item => (
                                <div key={item.local_time}>
                                  <div
                                    className={`flex items-center gap-3 px-3 py-2 rounded-xl transition cursor-pointer group
                                    ${highlightedEvents.includes(item.event_name) ? "bg-blue-50 ring-2 ring-blue-200" : "hover:bg-blue-50"}
                                  `}
                                    onClick={() => toggleExpand(setExpandedEvents, item.local_time)}
                                  >
                                    <span className="w-[90px] text-right text-gray-500">{item.event_timestamp.toLocaleTimeString()}</span>
                                    <span className="flex justify-center w-[32px]">
                                      <span className="w-3 h-3 rounded-full bg-blue-400 block" />
                                    </span>
                                    <span className="flex-1 font-medium text-slate-700 flex items-center gap-2">
                                      {item.event_name}
                                      <i className={`pi ${expandedEvents.includes(item.local_time) ? 'pi-chevron-up' : 'pi-chevron-down'} text-gray-400`} />
                                    </span>
                                  </div>
                                  {expandedEvents.includes(item.local_time) && (
                                    <div className="ml-[120px] mt-1 mb-2 bg-gray-50 rounded p-2 text-xs text-gray-600">
                                      {item.event_params.map((eventParam, idx) => (
                                        <div className="user-timeline-separator" key={idx}>
                                          <span className="font-semibold">{eventParam.key}:</span> {eventParam.value}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        )}
                      </Fragment>
                    ))}
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserPersonaDetail;