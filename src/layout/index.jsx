import Header from './Header';
import Tabs from './Tabs';
import { Outlet, useLocation } from 'react-router-dom';

function GeneralLayout() {
  const location = useLocation();
  // Hide Tabs on /project-list
  const hideTabs = location.pathname === '/project-list';
  return (
    <>
      <Header />
      <div className='h-[70px]'></div>
      {!hideTabs && <Tabs />}
      <Outlet />
    </>
  )
}

export default GeneralLayout