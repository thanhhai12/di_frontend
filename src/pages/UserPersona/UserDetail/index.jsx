
import UserPersonaDetail from "../../../components/UserPersona/UserPersonaDetail";

function UserPersonaDetailPage() {

    return (
        <div className="flex h-screen">
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-6">
                {/* Main content */}
                {/* Page header */}
                <div className="sm:flex sm:justify-between sm:items-center mb-2">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            User Persona
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <UserPersonaDetail />

            </div>
        </div>
    );
}

export default UserPersonaDetailPage;