import { useNavigate } from 'react-router-dom';
import AdminUserList from "../../components/Admin/UserList";

function AdminPage() {
  const navigate = useNavigate();

  return (
    <div className="flex">

      {/* Content area */}
      <div className="relative flex flex-col flex-1">

        {/*  Site header */}

        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">

            {/* Dashboard actions */}
            <div className="sm:flex sm:justify-between sm:items-center mb-8">

              {/* Left: Title */}
              <div className="flex gap-2 bg-gray-200 p-2 rounded-xl">
                <button
                  className={`px-4 py-2 rounded bg-blue-600 text-white font-semibold`}
                >
                  User list
                </button>
                <button
                  className={`px-4 py-2 rounded text-gray-800 font-semibold cursor-pointer`}
                  onClick={() => navigate('/admin/people/groups')}
                >
                  Group
                </button>
              </div>
            </div>
            <div>
            </div>


            {/* Cards */}
            <div>
              <AdminUserList />
            </div>

          </div>
        </main>



      </div>
    </div>
  );
}

export default AdminPage;