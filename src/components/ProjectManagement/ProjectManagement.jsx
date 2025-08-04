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

  // Filter by searchText
  const filteredProjectPlatforms = sortedProjectPlatforms.filter((projectPlatform) => {
    const name = projectPlatform.app_full_name || "";
    return name.toLowerCase().includes(searchText.toLowerCase());
  });


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <InsetSpinner loading={loading} />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-red-500 text-lg">{error}</span>
      </div>
    );
  }

  const getPlatformIcon = (platform) => {
    if (platform?.toLowerCase() === "android") {
      return (
        <span title="Android" className="inline-block align-middle mr-1">
          <svg width="24" height="24" viewBox="0 0 512 512" fill="none">
            <circle cx="256" cy="256" r="208" fill="#8BC34A" />
            <g>
              <path
                d="M337.6 176.7l38.7-66.9c2.1-3.6.8-8.2-2.8-10.3-3.6-2.1-8.2-.8-10.3 2.8l-39.1 67.6c-21.1-8.2-44.3-12.8-68.1-12.8s-47 4.6-68.1 12.8l-39.1-67.6c-2.1-3.6-6.7-4.9-10.3-2.8-3.6 2.1-4.9 6.7-2.8 10.3l38.7 66.9C120.2 210.7 104 236.7 104 266.7V352c0 44.2 35.8 80 80 80h144c44.2 0 80-35.8 80-80v-85.3c0-30-16.2-56-41.3-70.7zM192 224c8.8 0 16 7.2 16 16s-7.2 16-16 16-16-7.2-16-16 7.2-16 16-16zm128 0c8.8 0 16 7.2 16 16s-7.2 16-16 16-16-7.2-16-16 7.2-16 16-16z"
                fill="#fff"
              />
            </g>
            <g>
              <circle cx="180" cy="140" r="10" fill="#fff" />
              <circle cx="332" cy="140" r="10" fill="#fff" />
            </g>
          </svg>
        </span>
      );
    }
    if (platform?.toLowerCase() === "ios") {
      return (
        <span title="iOS" className="inline-block align-middle mr-1">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#000">
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.22 6.41-.65 1.29-1.52 2.58-2.25 4.03zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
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
    <div className="relative p-2">
      <InsetSpinner loading={loading} />
      {/* Search box */}
      <div className="mb-10 flex justify-left">
        <input
          type="text"
          className="w-1/5 max-w-md px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Search project name..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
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
    </div>
  );
}

export default GameList;

export { ProjectListTable, ProjectCreateForm, ProjectUpdateForm, ProjectDetail, GameList, ProjectPlatformsProvider };
