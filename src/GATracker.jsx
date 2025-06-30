import ReactGA from 'react-ga4';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from "react-redux";

const TRACKING_ID = window.env.GA4_TRACKING_ID;
ReactGA.initialize(TRACKING_ID);
const ENVIRONMENT = window.env.ENVIRONMENT;

function GATracker() {
  const location = useLocation();
  const userProfile = useSelector((state) => state.user.userProfile);

  useEffect(() => {
    // Send pageview event with user info as parameters
    // console.log("GA4 log");
    if (userProfile) {
      const userPeroperties = {
        ...userProfile,
        environment: ENVIRONMENT,
      }
      ReactGA.set({ user_properties: userPeroperties });
    }
    ReactGA.send({
      hitType: 'pageview',
      page: location.pathname + location.search,
      environment: ENVIRONMENT,
    });
  }, [location]);

  return null;
}

export default GATracker;