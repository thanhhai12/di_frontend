
import AdminUserList from "../../components/Admin/UserList";

function AdminPage() {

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
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">User List</h1>
              </div>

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