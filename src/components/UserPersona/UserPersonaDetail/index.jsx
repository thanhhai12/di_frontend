import { useSelector, useDispatch } from "react-redux";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { useState, useEffect } from 'react';


function UserPersonaDetail() {
  const user = useSelector((state) => state.userPersonaPage.userPersonaUser);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [loading, setLoading] = useState(false);
  const [userTimelineData, setUserTimelineData] = useState(null);
  const [error, setError] = useState(null);

  const getFilters = () => {
    const data = {
      project: selectedGame.id,
      user_pseudo_id: user.user_pseudo_id,
      install_date: "2025-06-01" || user.install_date_utc_0,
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
        label: "Install date UTC-0",
        value: user?.install_date_utc_0
      },
      {
        label: "Last active date UTC-0",
        value: user?.latest_active_date_utc_0
      },
      {
        label: "Date diff UTC-0",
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
    <div className="flex justify-center w-full">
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
    </div>
  )
}

export default UserPersonaDetail