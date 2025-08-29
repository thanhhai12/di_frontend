import GroupManagement from '../../../components/Admin/components/GroupManagement';
import { Outlet } from 'react-router-dom';
import { useLocation, useNavigate } from 'react-router-dom';

function UserGroupPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isDetailView = pathname.includes('/admin/people/groups/');

  return (
    <div className="flex">

      {/* Content area */}
      <div className="relative flex flex-col flex-1">

        {/*  Site header */}

        <main className="grow">
          <div className={`px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto ${isDetailView ? 'hidden' : ''}`}>

            {/* Dashboard actions */}
            <div className="sm:flex sm:justify-between sm:items-center mb-8">

              {/* Left: Title */}
              <div className="flex gap-2 bg-gray-200 p-2 rounded-xl">
                <button
                  className={`px-4 py-2 rounded text-gray-800 font-semibold cursor-pointer`}
                  onClick={() => navigate('/admin')}
                >
                  User list
                </button>
                <button
                  className={`px-4 py-2 rounded bg-blue-600 text-white font-semibold`}
                >
                  Group
                </button>
              </div>
            </div>
            <div>
            </div>


            {/* Cards */}
            <div>
              <GroupManagement />
            </div>

          </div>

          <Outlet />
        </main>



      </div>
    </div>
  );
}

export default UserGroupPage;