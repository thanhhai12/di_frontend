import ReactGA from 'react-ga4';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TRACKING_ID = 'your-ga4-measurement-id'; // Replace with your GA4 ID
ReactGA.initialize(TRACKING_ID);

function GATracker() {
  const location = useLocation();

  useEffect(() => {
    // Get user info from localStorage
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    // Send pageview event with user info as parameters
    ReactGA.send({
      hitType: 'pageview',
      page: location.pathname + location.search,
      ...userInfo, // Spread user info as custom params
    });
  }, [location]);

  return null;
}

export default GATracker;