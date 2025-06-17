import Header from './Header';
import Tabs from './Tabs';
import { Outlet, useParams } from 'react-router-dom';

function GeneralLayout() {
  return (
    <>
      <Header />
      <div className='h-[70px]'></div>
      <Tabs />
      <Outlet />
    </>
  )
}

export default GeneralLayout