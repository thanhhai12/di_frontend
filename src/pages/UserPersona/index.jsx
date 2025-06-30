
import UserUserPrsonaUserListPath from '../../components/UserPersona';
import { useLocation, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';

function UserPersonaPage() {
    const { pathname } = useLocation();
    const isDetailView = pathname.includes('/user-persona/');

    useEffect(() => {
        document.title = "User Persona";
    }, []);

    return (
        <div className="flex h-screen">
            {/* Content area */}
            <div className={`relative flex flex-col flex-1 p-6 ${isDetailView ? 'hidden' : ''}`}>
                {/* Main content */}
                {/* Page header */}
                {/* <div className="sm:flex sm:justify-between sm:items-center mb-2">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            User Persona
                        </h1>
                    </div>
                </div> */}

                {/* Content */}
                <UserUserPrsonaUserListPath />

            </div>
            <Outlet />
        </div>
    );
}

export default UserPersonaPage;