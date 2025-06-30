
import UserFlowTicketList from '../../components/UserFlow';
import { useLocation, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';

function UserFlowPage() {

    useEffect(() => {
        document.title = "User Flow";
    }, []);

  return (
    <div className='p-5'>
      {/* <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
        User Flow
      </h1> */}
      <div className='flex justify-center mt-4'>
        <UserFlowTicketList />
        <Outlet />
      </div>
    </div>
  );
}

export default UserFlowPage;