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
        id: userProfile.id,
        email: userProfile.email,
        username: userProfile.username,
        display_name: userProfile.display_name,
        environment: ENVIRONMENT
      }
      // ReactGA.set(up)
      // ReactGA.set({ user_properties: up })
      ReactGA.send({
        hitType: 'pageview',
        page: location.pathname + location.search,
        environment: ENVIRONMENT,
        // 'debug_mode': true,
      });
      // window.gtag('event', 'user_view', { 'debug_mode': true });

    }
  }, [location.pathname]);

  useEffect(() => {
    if (userProfile) {
      const up = {
        id: userProfile.id,
        email: userProfile.email,
        username: userProfile.username,
        display_name: userProfile.display_name,
        environment: ENVIRONMENT
      }
      ReactGA.initialize([
        {
          debug: true,
          trackingId: TRACKING_ID,
          gtagOptions: {
            user_properties: up // Must set Custom Definition on GA4
          },
        },
      ]);

      // window.gtag('config', TRACKING_ID, up);
      // window.gtag('config', TRACKING_ID, { 'debug_mode': true });
      // gtag debug true
      // window.gtag('set', 'user_properties', up);
      // window.gtag('set', 'environment', ENVIRONMENT);
    }
  }, [userProfile]);

  return null;
}

export default GATracker;