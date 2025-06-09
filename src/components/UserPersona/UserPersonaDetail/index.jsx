import { useSelector, useDispatch } from "react-redux";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { useState, useEffect, useMemo } from 'react';
import './user-timeline.css'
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
  const [expandedEvents, setExpandedEvents] = useState([]);
  const [sort, setSort] = useState("Ascending");
  const [includedEvents, setIncludedEvents] = useState([]);
  const [highlightedEvents, setHighlightedEvents] = useState([]);
  const [collapsedSession, setCollapsedSession] = useState([])
  const [collapsedDateDiff, setCollapsedDateDiff] = useState([])
  const [collapsedDate, setCollapsedDate] = useState([])

  const toggleEventExpand = (timestamp) => {
    setExpandedEvents(prev => {
      const exists = prev.includes(timestamp);
      if (exists) {
        return prev.filter(t => t !== timestamp);
      } else {
        return [...prev, timestamp];
      }
    });
  }
  const toggleSessionExpand = (id) => {
    setCollapsedSession(prev => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter(t => t !== id);
      } else {
        return [...prev, id];
      }
    });
  }
  const toggleDateDiffExpand = (id) => {
    setCollapsedDateDiff(prev => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter(t => t !== id);
      } else {
        return [...prev, id];
      }
    });
  }
  const toggleDateExpand = (id) => {
    setCollapsedDate(prev => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter(t => t !== id);
      } else {
        return [...prev, id];
      }
    });
  }

  const eventList = useMemo(() => {
    if (!userTimelineData) return [];

    // Get unique event names using Set
    const uniqueEvents = [...new Set(
      userTimelineData.map(item => item.event_name)
    )];

    // Sort alphabetically
    return uniqueEvents.sort();
  }, [userTimelineData]);

  const userTimelineDataByEventDate = useMemo(() => {
    const userTimelineDataByEventDateUnsorted = (userTimelineData || []).reduce((o, item) => {
      const date = item.event_date_local_tz;
      const dateDiff = item.date_diff;
      const sessionNumber = item.session_number;
      item.event_timestamp = new Date(item.event_timestamp)
      if (!o[date]) {
        o[date] = {}
      }
      if (!o[date][dateDiff]) {
        o[date][dateDiff] = {}
      }
      if (!o[date][dateDiff][sessionNumber]) {
        o[date][dateDiff][sessionNumber] = [item]
      } else {
        o[date][dateDiff][sessionNumber] = o[date][dateDiff][sessionNumber].concat(item);
        o[date][dateDiff][sessionNumber] = o[date][dateDiff][sessionNumber].sort((a, b) => {
          if (sort === "Ascending") {
            return a.event_timestamp - b.event_timestamp;
          }
          return b.event_timestamp - a.event_timestamp;
        });
      }
      return o;
    }, {});
    const sortedKeys = Object.keys(userTimelineDataByEventDateUnsorted).sort((a, b) => {
      if (sort === "Ascending") {
        return new Date(a) - new Date(b);
      }
      return new Date(b) - new Date(a);
    })
    const userTimelineDataByEventDate = sortedKeys.reduce((o, k) => {
      o[k] = userTimelineDataByEventDateUnsorted[k];
      return o;
    }, {});
    return userTimelineDataByEventDate
  }, [userTimelineData, sort]);

  const getFilters = () => {
    const data = {
      project: selectedGame.id,
      user_pseudo_id: user.user_pseudo_id,
      install_date: user.install_date_utc_0,
      event_name: null
    }
    return data
  }

  useEffect(() => {
    const fetchUserTimeline = async () => {
      try {
        if (!selectedGame || !user) return
        setLoading(true)
        const payload = getFilters();
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/user-persona/user-timeline`
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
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
          console.log({ sql: data.sql });

        } else {
          const errorData = await response.json();
          setError(errorData);
        }
        setLoading(false)
      } catch (error) {
        console.error('Error:', error);
      }
    };

    fetchUserTimeline()
  }, [selectedGame, user]);



  const displayUserValues = {
    "Overview": [
      {
        label: "Install date UTC0",
        value: user?.install_date_utc_0
      },
      {
        label: "Last active date UTC0",
        value: user?.latest_active_date_utc_0
      },
      {
        label: "Date diff UTC0",
        value: user?.max_date_diff_utc_0
      },
      {
        label: "Current app version",
        value: user?.app_version
      },
      {
        label: "Country",
        value: user?.country
      },
      {
        label: "Platform",
        value: user?.platform
      },
      {
        label: "Total active days since install",
        value: user?.total_active_days_since_install
      },
      {
        label: "Session count",
        value: user?.session_count
      },
      {
        label: "Uninstall status",
        value: user?.uninstall_status
      },
      {
        label: "Total engagement time",
        value: user?.engagement_time
      },
    ],
    "Impressions and revenue": [
      {
        label: "Reward ads count",
        value: user?.reward_ad_impression_count
      },
      {
        label: "Inter ads count",
        value: user?.inter_ad_impression_count
      },
      {
        label: "Total ad revenue",
        value: user?.total_ad_revenue
      },
      {
        label: "Total IAP revenue",
        value: user?.iap_revenue
      },
    ],
    "User profile": [
      {
        label: "Country",
        value: user?.country
      },
      {
        label: "Local install date",
        value: user?.install_local_date
      },
      {
        label: "Latest active date (local)",
        value: user?.latest_active_local_date
      },
      {
        label: "Device name",
        value: user?.device_name
      },
      {
        label: "Platform",
        value: user?.platform
      },
      {
        label: "Device OS",
        value: user?.device_os_version
      },
      {
        label: "Device category",
        value: user?.device_category
      },
      {
        label: "Version on install",
        value: user?.install_app_version
      },
      {
        label: "Current version",
        value: user?.app_version
      },
    ],
    "UA source": [
      {
        label: "Channel",
        value: user?.channel_id
      },
      {
        label: "Campaign",
        value: user?.campaign_network
      },
      {
        label: "Adgroup",
        value: user?.adgroup_network
      },
      {
        label: "Creative",
        value: user?.creative_network
      },
    ],
    "IDs": [
      {
        label: "user_pseudo_id",
        value: user?.user_pseudo_id
      },
      {
        label: "idfv",
        value: user?.idfv
      },
      {
        label: "appsflyer_id",
        value: user?.appsflyer_id
      },
      {
        label: "idfa",
        value: user?.idfa
      },
      {
        label: "advertising_id",
        value: user?.advertising_id
      },
    ]
  }
  return (
    <div className="flex justify-center items-start w-full gap-x-6">
      <div className="rounded-xl bg-white p-1 w-[300px] overflow-hidden shadow">
        <div className="flex items-center gap-x-3 mb-6 mt-5">
          <div className="min-w-[50px] min-h-[50px] bg-gray-200 rounded-full ml-3"></div>
          <div>
            {user?.user_pseudo_id}
          </div>
        </div>
        <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
          {
            Object.entries(displayUserValues).map(([key, values]) => (
              <AccordionTab key={key} header={key}>
                <div className="divide-y divide-gray-200 text-sm overflow-hidden">
                  {
                    values.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-2 py-2 gap-x-3">
                        <div className="flex items-center text-gray-500">
                          {item.label}
                        </div>
                        <div className="flex items-center font-medium">
                          {item.value}
                        </div>
                      </div>
                    ))
                  }
                </div>
              </AccordionTab>
            ))
          }
        </Accordion>
      </div>
      <div>
        <div className="flex justify-end mb-2">
          <Button label="Back" onClick={() => navigate("/user-persona")} />
        </div>
        <div className="relative p-3 bg-white rounded-xl shadow w-[800px]">
          <InsetSpinner loading={loading} />
          <div className="flex gap-x-4 mb-2 p-2 bg-gray-100 rounded-xl">
            <MultiSelect
              placeholder="Filter"
              options={eventList}
              value={includedEvents}
              onChange={e => setIncludedEvents(e.value)}
              maxSelectedLabels={1}
              className="w-[200px]"
            />
            <MultiSelect
              placeholder="Highlight"
              options={eventList}
              value={highlightedEvents}
              onChange={e => setHighlightedEvents(e.value)}
              maxSelectedLabels={1}
              className="w-[200px]"
            />
          </div>
          <div className="mb-4 flex justify-end items-center">
            Sort:
            <Dropdown
              className="ml-3"
              options={["Ascending", "Descending"]}
              onChange={e => setSort(e.value)}
              value={sort}
            />
          </div>
          <div className="flex justify-center">
            {(!loading && Object.keys(userTimelineDataByEventDate).length == 0) ? "No data" : null}
          </div>
          {Object.entries(userTimelineDataByEventDate).map(([date, userTimelineDataByDateDiff]) => (
            <>
              <div className="flex mb-1">
                <div className="font-bold w-[150px] flex justify-end">{date}</div>
                <div className={`pi ${collapsedDate.includes(`${date}`) ? "pi-plus" : "pi-minus"}
                  ring-2 rounded-full p-1 ml-7 hover:bg-blue-200`}
                  onClick={() => toggleDateExpand(`${date}`)}
                ></div>
              </div>
              {!collapsedDate.includes(`${date}`) && Object.entries(userTimelineDataByDateDiff).map(([dateDiff, userTimelineDataBySessionNum]) => (
                <>
                  <div className="flex mb-1">
                    <div className="w-[150px] flex justify-end">
                      Date diff:
                      <div className="font-bold ml-2">{dateDiff}</div>
                    </div>
                    <div className={`pi ${collapsedDateDiff.includes(`${date}${dateDiff}`) ? "pi-plus" : "pi-minus"}
                      ring-2 rounded-full p-1 ml-7 hover:bg-blue-200`}
                      onClick={() => toggleDateDiffExpand(`${date}${dateDiff}`)}
                    ></div>
                  </div>
                  {!collapsedDateDiff.includes(`${date}${dateDiff}`) && Object.entries(userTimelineDataBySessionNum).map(([session, values]) => (
                    <>
                      <div className="flex mb-1">
                        <div className="w-[150px] flex justify-end">
                          Session:
                          <div className="font-bold ml-2">{session}</div>
                        </div>
                        <div
                          className={`pi ${collapsedSession.includes(`${date}${dateDiff}${session}`) ? "pi-plus" : "pi-minus"}
                          ring-2 rounded-full p-1 ml-7 hover:bg-blue-200`}
                          onClick={() => toggleSessionExpand(`${date}${dateDiff}${session}`)}
                        ></div>
                        <div className="ml-7 text-sm">{values.length} events</div>
                      </div>
                      {!collapsedSession.includes(`${date}${dateDiff}${session}`) && values.map(item => (
                        (includedEvents.includes(item.event_name) || includedEvents.length == 0) && (
                          <div>
                            <div
                              className={`flex my-3 hover:bg-blue-100 rounded-xl ${highlightedEvents.includes(item.event_name) ? "bg-blue-100" : null}`}
                              onClick={() => toggleEventExpand(item.local_time)}
                            >
                              <div className="w-[150px] flex justify-end">{item.event_timestamp.toLocaleTimeString()}</div>
                              <div className="w-[80px] flex justify-center">
                                <div className="w-[12px] h-[12px] rounded-full bg-blue-400 z-2 mt-2"></div>
                              </div>
                              <div className="relative cursor-pointer">
                                <div className="font-medium flex items-center gap-x-3 user-timeline-separator">
                                  {item.event_name}
                                  <i className={`pi ${expandedEvents.includes(item.local_time) ? 'pi-chevron-up' : 'pi-chevron-down'} text-gray-400`}></i>
                                </div>
                                <div className="text-gray-500">
                                  {expandedEvents.includes(item.local_time) && item.event_params.map(eventParam => (
                                    <div className="user-timeline-separator">
                                      {eventParam.key}: {eventParam.value}
                                    </div>
                                  ))
                                  }
                                </div>
                              </div>
                            </div>

                          </div>
                        )
                      ))}
                    </>
                  ))}
                </>
              ))}
            </>))}
        </div>
      </div>
    </div>
  )
}

export default UserPersonaDetail