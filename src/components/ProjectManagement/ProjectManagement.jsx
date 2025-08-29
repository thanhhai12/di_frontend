import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectApp } from "../../action/AppSelect";
import { useNavigate, useSearchParams } from "react-router-dom";
import InsetSpinner from "../InsetSpinner";
import { ProjectPlatformsProvider, useProjectPlatforms } from "../../context/ProjectPlatformsContext";
import { ProjectListTable, ProjectCreateForm, ProjectUpdateForm, ProjectDetail } from "./components/Project";

const saveKeys = {
  recentProject: "recentProjectId"
}

const updateRecentProjects = (projectId) => {
  let recent = [];
  try {
    recent = JSON.parse(localStorage.getItem(saveKeys.recentProject)) || [];
  } catch { }
  // Remove if exists, then unshift to front
  recent = recent.filter(id => id !== projectId);
  recent.unshift(projectId);
  // Keep only latest 10
  if (recent.length > 10) recent = recent.slice(0, 10);
  localStorage.setItem(saveKeys.recentProject, JSON.stringify(recent));
};

function GameList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const dispatch = useDispatch();

  const { projectPlatforms, loading, error } = useProjectPlatforms();
  const [searchText, setSearchText] = React.useState("");
  const [platformFilter, setPlatformFilter] = React.useState("all"); // "all", "android", "ios"

  const selectAGame = (game) => {
    dispatch(selectApp(game));
    navigate(redirect || `/${game.app_id}/exploration`);
    localStorage.setItem("selectedGame", JSON.stringify(game));
    updateRecentProjects(game.id);
  };

  let sortedProjectPlatforms = projectPlatforms;
  try {
    const recent = JSON.parse(localStorage.getItem(saveKeys.recentProject)) || [];
    sortedProjectPlatforms = [...projectPlatforms].sort((a, b) => {
      const aIdx = recent.indexOf(a.id);
      const bIdx = recent.indexOf(b.id);
      if (aIdx === -1 && bIdx === -1) return 0;
      if (aIdx === -1) return 1;
      if (bIdx === -1) return -1;
      return aIdx - bIdx;
    });
  } catch { }

  // Filter by searchText and platform
  const filteredProjectPlatforms = sortedProjectPlatforms.filter((projectPlatform) => {
    const name = projectPlatform.app_full_name || "";
    const matchesSearch = name.toLowerCase().includes(searchText.toLowerCase());
    
    if (platformFilter === "all") return matchesSearch;
    if (platformFilter === "android") return matchesSearch && projectPlatform.platform?.toLowerCase() === "android";
    if (platformFilter === "ios") return matchesSearch && projectPlatform.platform?.toLowerCase() === "ios";
    
    return matchesSearch;
  });


  if (loading) {
    return (
      <div className="relative flex justify-center items-center h-64">
        <InsetSpinner loading={loading} />
      </div>
    );
  }
  if (error) {
    return (
      <div className="relative flex justify-center items-center h-64">
        <span className="text-red-500 text-lg">{error}</span>
      </div>
    );
  }

  const getPlatformIcon = (platform) => {
    if (platform?.toLowerCase() === "android") {
      return (
        <span title="Android" className="inline-block align-middle mr-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M17.523 15.341c-.48 0-.865-.387-.865-.864s.385-.864.865-.864.865.387.865.864-.385.864-.865.864zm-11.046 0c-.48 0-.865-.387-.865-.864s.385-.864.865-.864.865.387.865.864-.385.864-.865.864zm11.405-6.02L19.914 6.5c.134-.237.043-.543-.196-.676-.238-.133-.544-.042-.677.196l-2.044 2.863C15.902 8.388 14.498 8.15 13 8.15s-2.902.238-3.997.733L6.958 6.02c-.133-.238-.44-.329-.677-.196-.239.133-.33.44-.196.676l2.032 2.821C6.505 10.146 5.5 11.7 5.5 13.5v5.5c0 .55.45 1 1 1h11c.55 0 1-.45 1-1v-5.5c0-1.8-1.005-3.354-2.617-4.179z" fill="#3DDC84"/>
          </svg>
        </span>
      );
    }
    if (platform?.toLowerCase() === "ios") {
      return (
        <span title="iOS" className="inline-block align-middle mr-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="#007AFF"/>
          </svg>
        </span>
      );
    }
    return null;
  };

  const getStoreLink = (platform, bundleId) => {
    if (!bundleId) return null;
    if (platform?.toLowerCase() === "android") {
      return `https://play.google.com/store/apps/details?id=${bundleId}`;
    }
    if (platform?.toLowerCase() === "ios") {
      return `https://apps.apple.com/app/id${bundleId}`;
    }
    return null;
  };

  const getFirebaseLink = (appProjectId) =>
    appProjectId ? `https://console.firebase.google.com/project/${appProjectId}/overview` : null;

  const getGaLink = (appPropertyId) =>
    appPropertyId ? `https://analytics.google.com/analytics/web/#/p${appPropertyId}` : null;

  const metabaseLink = "https://analytics-metabase.inwave.vn/";


  return (
    <div className="min-h-screen bg-slate-50 ">
      {/* <InsetSpinner loading={loading} /> */}

      <div className="max-w-5/6 mx-auto px-2 py-4">
        {/* Statistics Overview */}
        <div className="mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div 
              className={`bg-white rounded-xl shadow-sm border p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                platformFilter === "all" ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-100"
              }`}
              onClick={() => setPlatformFilter("all")}
            >
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-full">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">All Projects</p>
                  <p className="text-2xl font-bold text-gray-900">{projectPlatforms.length}</p>
                </div>
              </div>
            </div>
            
            <div 
              className={`bg-white rounded-xl shadow-sm border p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                platformFilter === "android" ? "border-green-500 ring-2 ring-green-200" : "border-gray-100"
              }`}
              onClick={() => setPlatformFilter("android")}
            >
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-full">
                  <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24">
                    <path d="M17.523 15.341c-.48 0-.865-.387-.865-.864s.385-.864.865-.864.865.387.865.864-.385.864-.865.864zm-11.046 0c-.48 0-.865-.387-.865-.864s.385-.864.865-.864.865.387.865.864-.385.864-.865.864zm11.405-6.02L19.914 6.5c.134-.237.043-.543-.196-.676-.238-.133-.544-.042-.677.196l-2.044 2.863C15.902 8.388 14.498 8.15 13 8.15s-2.902.238-3.997.733L6.958 6.02c-.133-.238-.44-.329-.677-.196-.239.133-.33.44-.196.676l2.032 2.821C6.505 10.146 5.5 11.7 5.5 13.5v5.5c0 .55.45 1 1 1h11c.55 0 1-.45 1-1v-5.5c0-1.8-1.005-3.354-2.617-4.179z" fill="#3DDC84"/>
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Android Apps</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projectPlatforms.filter(p => p.platform?.toLowerCase() === 'android').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div 
              className={`bg-white rounded-xl shadow-sm border p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                platformFilter === "ios" ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-100"
              }`}
              onClick={() => setPlatformFilter("ios")}
            >
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-full">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="#007AFF"/>
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">iOS Apps</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projectPlatforms.filter(p => p.platform?.toLowerCase() === 'ios').length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  id="search"
                  type="text"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Search by project name..."
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                />
                {searchText && (
                  <button
                    onClick={() => setSearchText("")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex flex-col justify-end gap-2">
              <div className="text-sm text-gray-500 bg-gray-50 px-3 py-3 rounded-lg">
                {filteredProjectPlatforms.length} of {projectPlatforms.length} projects
              </div>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjectPlatforms.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-500 mb-6">
              {searchText ? `No projects match your search "${searchText}"` : "Get started by creating your first project"}
            </p>
            {searchText && (
              <button
                onClick={() => setSearchText("")}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredProjectPlatforms.map((projectPlatform) => {
          const isSelected = selectedGame?.app_full_name === projectPlatform.app_full_name;
          const { platform, app_bundle_id: bundleId, project, app_id, app_full_name } = projectPlatform;
          const appProjectId = project?.app_project_id;
          const appPropertyId = project?.app_property_id;
          const storeLink = getStoreLink(platform, bundleId);
          const firebaseLink = getFirebaseLink(appProjectId);
          const gaLink = getGaLink(appPropertyId);

          return (
            <div
              key={projectPlatform.id}
              className={`
                group relative bg-white rounded-2xl shadow-lg border transition-all duration-300
                hover:shadow-2xl hover:-translate-y-1 cursor-pointer
                ${isSelected ? "ring-4 ring-blue-500 border-blue-400" : "border-gray-200"}
              `}
              onClick={() => selectAGame(projectPlatform)}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              onKeyPress={(e) => (e.key === "Enter" || e.key === " ") && selectAGame(projectPlatform)}
            >
              {/* Avatar */}
              <div className="flex justify-center -mt-8">
                <div
                  className={`
                  w-15 h-15 rounded-full border-4
                  ${isSelected ? "border-blue-400" : "border-gray-200"}
                  bg-white shadow-md overflow-hidden transition-all duration-300
                  group-hover:scale-105
                `}
                >
                  <img
                    src={project?.icon_url || "/default-avatar.png"}
                    alt={app_full_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              {/* Card Content */}
              <div className="p-4 flex flex-col items-center">
                <h2 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 text-center transition-colors flex items-center justify-left w-full">
                  <span className="flex items-center max-w-full">
                    {getPlatformIcon(platform)}
                    <span
                      className="truncate max-w-[180px] block text-sm"
                      title={app_full_name}
                      style={{
                        display: "inline-block",
                        verticalAlign: "middle",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: 250,
                      }}
                    >
                      {app_full_name}
                    </span>
                  </span>
                </h2>
                {/* Card Info */}
                <div className="text-xs text-gray-700 w-full mt-2">
                  <div className="mb-1">
                    <span className="font-semibold">Project ID:</span> {appProjectId || "N/A"}
                  </div>
                  <div className="mb-1">
                    <span className="font-semibold">Platform:</span> {platform || "N/A"}
                  </div>
                  <div className="mb-1">
                    <span className="font-semibold">App ID:</span> {app_id || "N/A"}
                  </div>
                  <div className="mb-1">
                    <span className="font-semibold">App Property ID:</span> {appPropertyId || "N/A"}
                  </div>
                  {storeLink && (
                    <div className="mb-1">
                      <span className="font-semibold">Store:</span>{" "}
                      <a
                        href={storeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-blue-500 hover:underline text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {platform?.toLowerCase() === "android" ? "Open Google Play" : "Open Apple Store"}
                      </a>
                    </div>
                  )}
                  {firebaseLink && (
                    <div className="mb-1">
                      <span className="font-semibold">Firebase:</span>{" "}
                      <a
                        href={firebaseLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-orange-500 hover:underline text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Open Firebase
                      </a>
                    </div>
                  )}
                  {gaLink && (
                    <div className="mb-1">
                      <span className="font-semibold">Google Analytics:</span>{" "}
                      <a
                        href={gaLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-green-600 hover:underline text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Open GA
                      </a>
                    </div>
                  )}
                  <div className="mb-1">
                    <span className="font-semibold">Metabase:</span>{" "}
                    <a
                      href={metabaseLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-purple-600 hover:underline text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open Metabase
                    </a>
                  </div>
                </div>
              </div>
              {/* Interactive Ripple/Highlight */}
              <span className="absolute inset-0 rounded-2xl group-active:bg-blue-100 opacity-0 transition-opacity pointer-events-none" />
            </div>
          );
        })}
        </div>
        )}
      </div>
    </div>
  );
}

export default GameList;

export { ProjectListTable, ProjectCreateForm, ProjectUpdateForm, ProjectDetail, GameList, ProjectPlatformsProvider };
