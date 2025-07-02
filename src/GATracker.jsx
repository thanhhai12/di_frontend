import ReactGA from 'react-ga4';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from "react-redux";

const TRACKING_ID = window.env.GA4_TRACKING_ID;
const ENVIRONMENT = window.env.ENVIRONMENT;

function GATracker() {
  const location = useLocation();
  const userProfile = useSelector((state) => state.user.userProfile);

  useEffect(() => {
    // Send pageview event with user info as parameters
    // console.log("GA4 log");
    if (userProfile) {
      const up = {
        ...userProfile,
        environment: ENVIRONMENT
      }
      ReactGA.set(up)
      ReactGA.set({ user_properties: up })
      ReactGA.send({
        hitType: 'pageview',
        page: location.pathname + location.search,
        environment: ENVIRONMENT,
        ...up
      });

      window.gtag('get', TRACKING_ID, 'client_id', async (clientId) => {
        const ga4secret = "cUEiPd7GQNeaag8Nb_TPuw"
        let url_builder = `https://www.google-analytics.com/mp/collect?measurement_id=${TRACKING_ID}&api_secret=${ga4secret}`;
        const data = {
          client_id: clientId,
          user_properties: up
        }
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          mode: 'no-cors',
          body: JSON.stringify(data),
        });
        if (response.ok) {
          const result = await response.json();
          // console.log("ok");
        } else {
          // console.log("not ok")
        }
      })

    }
  }, [location.pathname]);

  useEffect(() => {
    if (userProfile) {
      const up = {
        ...userProfile,
        environment: ENVIRONMENT
      }
      ReactGA.initialize([
        {
          trackingId: TRACKING_ID,
          gaOptions: { send_page_view: false },
          gtagOptions: {
            user_properties: up
          },
        },
      ]);
    }
  }, [userProfile]);

  return null;
}

export default GATracker;