import { useSelector } from "react-redux";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { useState, useEffect, useMemo, Fragment } from 'react';
import './user-timeline.css';
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import InsetSpinner from "../../InsetSpinner";
import { useSearchParams } from 'react-router-dom';

function UserPersonaDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // const user = useSelector((state) => state.userPersonaPage.userPersonaUser);
  const [user, setUser] = useState(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const [loading, setLoading] = useState(false);
  const [fetchingUserDetail, setFetchingUserDetail] = useState(false);
  const [userTimelineData, setUserTimelineData] = useState(null);
  const [, setError] = useState(null);

  // UI state
  const [expandedEvents, setExpandedEvents] = useState([]);
  const [sort, setSort] = useState("Ascending");
  const [includedEvents, setIncludedEvents] = useState([]);
  const [highlightedEvents, setHighlightedEvents] = useState([]);
  const [collapsedSession, setCollapsedSession] = useState([]);
  const [collapsedDate, setCollapsedDate] = useState([]);

  // Toggle helpers
  const toggleExpand = (stateSetter, id) =>
    stateSetter(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);

  // Unique event list for filter/highlight
  const eventList = useMemo(() => {
    if (!userTimelineData) return [];
    return [...new Set(userTimelineData.map(item => item.event_name))].sort();
  }, [userTimelineData]);

  // Group timeline data by first_date and session, with date_diff as info
  const userTimelineDataByFirstDate = useMemo(() => {
    if (!userTimelineData) return {};
    const grouped = {};
    userTimelineData.forEach(item => {
      const { event_date_local_tz: firstDate, session_number: session, date_diff: dateDiff } = item;
      item.event_timestamp = new Date(item.event_timestamp);
      grouped[firstDate] ??= { dateDiff, sessions: {} };
      grouped[firstDate].sessions[session] ??= [];
      grouped[firstDate].sessions[session].push(item);
    });

    // Sort sessions by session number (as number)
    Object.values(grouped).forEach(dateObj => {
      // Sort session keys
      const sessionEntries = Object.entries(dateObj.sessions);
      const sortedSessionEntries = sessionEntries.sort(([a], [b]) =>
        sort === "Ascending"
          ? Number(a) - Number(b)
          : Number(b) - Number(a)
      );
      // Sort events in each session by timestamp
      sortedSessionEntries.forEach(([sessionKey, arr]) => {
        arr.sort((a, b) =>
          sort === "Ascending"
            ? a.event_timestamp - b.event_timestamp
            : b.event_timestamp - a.event_timestamp
        );
      });
      // Reassign sessions with sorted keys
      dateObj.sessions = Object.fromEntries(sortedSessionEntries);
    });

    // Sort first dates
    const sortedDates = Object.keys(grouped).sort((a, b) =>
      sort === "Ascending" ? new Date(a) - new Date(b) : new Date(b) - new Date(a)
    );
    return sortedDates.reduce((acc, k) => ({ ...acc, [k]: grouped[k] }), {});
  }, [userTimelineData, sort]);

  const [gameId, setGameId] = useState(null)
  useEffect(() => {
    if (gameId == null && selectedGame != null) {
      setGameId(selectedGame.id);
    }
  }, [selectedGame]);

  // Fetch timeline data
  useEffect(() => {
    const fetchUserDetail = async () => {
      if (!gameId) return;
      setFetchingUserDetail(true);
      try {
        const payload = {
          project: gameId,
          user_pseudo_id: searchParams.get('user_pseudo_id'),
          install_date: searchParams.get('install_date'),
        };
        const base_url = window.env.API_URL;
        const token = localStorage.getItem("userToken");
        const response = await fetch(`${base_url}/api/user-persona/user-detail`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.data);
        } else {
          setError(await response.json());
        }
      } catch (error) {
        setError('Error fetching timeline');
      } finally {
        setFetchingUserDetail(false);
      }
    };
    const fetchUserTimeline = async () => {
      if (!gameId) return;
      setLoading(true);
      try {
        const payload = {
          project: gameId,
          user_pseudo_id: searchParams.get('user_pseudo_id'),
          install_date: searchParams.get('install_date'),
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
    fetchUserDetail()
    fetchUserTimeline();
  }, [gameId]);

  // User info display
  // Helper to format seconds to hh:mm:ss
  const formatSeconds = (seconds) => {
    if (seconds == null || isNaN(seconds)) return seconds;
    const sec = Math.floor(Number(seconds));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  };

  const displayUserValues = {
    "Overview": [
      { label: "Install date UTC0", value: user?.install_date_utc_0 },
      { label: "Last active date UTC0", value: user?.latest_active_date_utc_0 },
      { label: "Date diff UTC0", value: user?.date_diff_utc_0 },
      { label: "Current app version", value: user?.current_app_version },
      { label: "Country", value: user?.current_country },
      { label: "Platform", value: user?.platform },
      { label: "Total active days since install", value: user?.total_active_days_since_install_utc_0 },
      { label: "Session count", value: user?.session_count },
      { label: "Uninstall status", value: user?.uninstall_status },
      { label: "Total engagement time", value: formatSeconds(user?.total_engagement_time / 1000) + " s" },
    ],
    "Impressions and revenue": [
      { label: "Reward ads count", value: user?.reward_ad_impression_count },
      { label: "Inter ads count", value: user?.inter_ad_impression_count },
      { label: "Total ad revenue", value: user?.total_ad_revenue },
      { label: "Total IAP revenue", value: user?.iap_revenue },
    ],
    "User profile": [
      { label: "Country", value: user?.current_country },
      { label: "Local install date", value: user?.local_install_date },
      { label: "Latest active date (local)", value: user?.local_latest_active_date },
      { label: "Device name", value: user?.device_name },
      { label: "Platform", value: user?.platform },
      { label: "Device OS", value: user?.device_os_version },
      { label: "Device category", value: user?.device_category },
      { label: "Version on install", value: user?.version_on_install },
      { label: "Current version", value: user?.current_version },
    ],
    "UA source": [
      { label: "Channel", value: user?.iw_channel_name },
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

  // State for expand/collapse all
  const [isAllCollapsed, setIsAllCollapsed] = useState(false); // Default is expand all

  // Effect to sync collapse/expand all
  useEffect(() => {
    if (userTimelineDataByFirstDate) {
      if (isAllCollapsed) {
        // Collapse all
        setCollapsedDate(Object.keys(userTimelineDataByFirstDate));
        const allSessionKeys = [];
        Object.entries(userTimelineDataByFirstDate).forEach(([firstDate, { sessions }]) => {
          Object.keys(sessions).forEach(session => {
            allSessionKeys.push(firstDate + session);
          });
        });
        setCollapsedSession(allSessionKeys);
      } else {
        // Expand all
        setCollapsedDate([]);
        setCollapsedSession([]);
      }
    }
  }, [isAllCollapsed, userTimelineDataByFirstDate]);

  // Helper to mask user_pseudo_id: show first 4, then '****', then last 4
  const maskUserPseudoId = (id) => {
    if (!id || id.length <= 8) return id;
    return `${id.slice(0, 4)}****${id.slice(-4)}`;
  };

  return (
    <div className="flex justify-center items-start w-full gap-x-4 px-4 py-6 min-h-screen">
      {/* User Info Card */}
      <div className="relative rounded-2xl bg-white p-4 w-[320px] shadow-md sticky top-8 self-start">
        <InsetSpinner loading={fetchingUserDetail} />
        <div className="flex flex-col items-center mb-6 relative">
          <div className="w-[64px] h-[64px] bg-gray-200 rounded-full mb-2 flex items-center justify-center text-2xl text-gray-400">
            <i className="pi pi-user" />
          </div>
          <div className="relative w-full flex justify-center items-center">
            <div className="font-semibold text-lg text-slate-700 break-all text-center">
              {maskUserPseudoId(user?.user_pseudo_id)}
            </div>
            {/* Float buttons to the right, vertically centered */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {/* Info button with tooltip */}
              <span className="relative group">
                <Button
                  icon="pi pi-info-circle"
                  className="p-button-text p-button-sm"
                  style={{ padding: 0, minWidth: 0, width: 22, height: 22 }}
                  tooltip="user_pseudo_id"
                  tooltipOptions={{ position: 'top' }}
                />
              </span>
              {/* Copy button */}
              <Button
                icon="pi pi-copy"
                className="p-button-text p-button-sm"
                style={{ padding: 0, minWidth: 0, width: 22, height: 22 }}
                onClick={() => {
                  if (user?.user_pseudo_id) {
                    navigator.clipboard.writeText(user.user_pseudo_id);
                  }
                }}
                tooltip="Copy user_pseudo_id"
                tooltipOptions={{ position: 'top' }}
              />
            </div>
          </div>
        </div>
        <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
          {Object.entries(displayUserValues).map(([key, values]) => (
            <AccordionTab key={key} header={<span className="font-semibold text-slate-600">{key}</span>}>
              <div className="divide-y divide-gray-100 text-sm">
                {values.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2 gap-x-3">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium text-right text-slate-700 break-all">
                      {item.label === "user_pseudo_id"
                        ? maskUserPseudoId(item.value)
                        : item.value}
                    </span>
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
          onClick={() => navigate(`/${selectedGame.app_id}/user-persona`)}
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
              virtualScrollerOptions={{ itemSize: 43 }}
            />
            <MultiSelect
              placeholder="Highlight events"
              options={includedEvents.length > 0 ? includedEvents : eventList}
              value={highlightedEvents}
              onChange={e => setHighlightedEvents(e.value)}
              maxSelectedLabels={2}
              className="min-w-[180px]"
              display="chip"
              filter
              showClear
              virtualScrollerOptions={{ itemSize: 43 }}
            />
            {/* Collapse/Expand All toggle button */}
            <div className="flex items-center gap-2">
              {isAllCollapsed ? (
                <Button
                  label="Expand all"
                  icon="pi pi-plus"
                  className="p-button-sm p-button-text"
                  onClick={() => setIsAllCollapsed(false)}
                />
              ) : (
                <Button
                  label="Collapse all"
                  icon="pi pi-minus"
                  className="p-button-sm p-button-text"
                  onClick={() => setIsAllCollapsed(true)}
                />
              )}
            </div>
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
            {!loading && (!userTimelineDataByFirstDate || Object.keys(userTimelineDataByFirstDate).length === 0) && "No timeline data found."}
          </div>
          <div className="space-y-2">
            {Object.entries(userTimelineDataByFirstDate).map(([firstDate, { dateDiff, sessions }], dateIdx) => (
              <Fragment key={firstDate}>
                {/* Date diff info above first_date */}
                <div className="flex items-center gap-2 mb-0" style={{ marginLeft: 0 }}>
                  <span className="w-[110px] text-right text-xs text-gray-500">Date diff:</span>
                  <span className="font-semibold text-xs text-gray-500">{dateDiff}</span>
                </div>
                {/* Level 1: First Date */}
                <div className="flex items-center gap-2 mb-2" style={{ marginLeft: 0 }}>
                  <span className="font-bold text-grey-700 w-[140px] text-right">{firstDate}</span>
                  <button
                    className={`pi ${collapsedDate.includes(firstDate) ? "pi-plus" : "pi-minus"} ring-1 ring-blue-200 rounded-full p-1 ml-2 hover:bg-blue-100 transition`}
                    onClick={() => toggleExpand(setCollapsedDate, firstDate)}
                    aria-label="Toggle date"
                  />
                </div>
                {!collapsedDate.includes(firstDate) && Object.entries(sessions).map(([session, values]) => (
                  <Fragment key={session}>
                    {/* Level 2: Session */}
                    <div className="flex items-center gap-2 mb-2" style={{ marginLeft: '30px', minHeight: '32px' }}>
                      {/* Session label, fixed width so toggle doesn't move */}
                      <span className="w-[120px] font-semibold text-right text-gray-500">Session:</span>
                      <span className="font-semibold text-grey-600 w-[10px] text-left">{session}</span>
                      <div style={{ width: 32, display: 'flex', justifyContent: 'center' }}>
                        <button
                          className={`pi ${collapsedSession.includes(firstDate + session) ? "pi-plus" : "pi-minus"} ring-1 ring-blue-200 rounded-full p-1 hover:bg-blue-100 transition`}
                          onClick={() => toggleExpand(setCollapsedSession, firstDate + session)}
                          aria-label="Toggle session"
                        />
                      </div>
                      <span className="ml-1 text-xs text-gray-400">{includedEvents.length > 0 ? values.filter(v => includedEvents.includes(v.event_name)).length : values.length} events</span>
                    </div>
                    {!collapsedSession.includes(firstDate + session) && (
                      <div className="relative">
                        <div className="space-y-2" style={{ marginLeft: '62px' }}>
                          {values
                            .filter(item => includedEvents.length === 0 || includedEvents.includes(item.event_name))
                            .map((item, idx, arr) => (
                              <div key={(item.event_name + item.local_time)} className="relative z-10">
                                <div
                                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition cursor-pointer group
                                  ${highlightedEvents.includes(item.event_name) ? "bg-blue-50 ring-2 ring-blue-200" : "hover:bg-blue-50"}
                                `}
                                  onClick={() => toggleExpand(setExpandedEvents, item.local_time)}
                                >
                                  <span className="w-[90px] text-right text-gray-500 text-sm">{item.local_time.split(".")[0]}</span>
                                  <span className="flex justify-center w-[32px] relative">
                                    {/* Dot */}
                                    <span className="w-3 h-3 rounded-full bg-blue-400 block z-10" />
                                    {/* Vertical line segment above dot */}
                                    {idx !== 0 && (
                                      <span
                                        className="absolute left-1/2 -translate-x-1/2 top-[-16px] w-0.5 h-4 bg-blue-200 z-0"
                                      />
                                    )}
                                    {/* Vertical line segment below dot */}
                                    {idx !== arr.length - 1 && (
                                      <span
                                        className="absolute left-1/2 -translate-x-1/2 top-[12px] w-0.5 h-5 bg-blue-200 z-0"
                                      />
                                    )}
                                  </span>
                                  <span className="flex-1 font-medium text-slate-700 flex items-center gap-2">
                                    {item.event_name}
                                    <i className={`pi ${expandedEvents.includes(item.local_time) ? 'pi-chevron-up' : 'pi-chevron-down'} text-gray-400`} />
                                  </span>
                                </div>
                                {expandedEvents.includes(item.local_time) && (
                                  <div className="relative ml-[150px] mt-1 mb-2 bg-gray-50 rounded p-2 text-xs text-gray-600">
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
                      </div>
                    )}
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