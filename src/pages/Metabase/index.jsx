import { useLocation, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import MetabaseDashboardList from '../../components/Metabase';

function MetabaseDashboardPage() {

    useEffect(() => {
        document.title = "Metabase dashboard";
    }, []);

  return (
    <div className='p-5'>
      <div className='flex justify-center mt-4'>
        <MetabaseDashboardList />
        <Outlet />
      </div>
    </div>
  );
}

export default MetabaseDashboardPage;