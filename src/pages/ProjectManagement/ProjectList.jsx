import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectCreate from './ProjectCreate';

const groupByProject = (platforms) => {
  const grouped = {};
  platforms.forEach((item) => {
    const projectId = item.project?.id || item.app_project_id || item.id;
    if (!grouped[projectId]) {
      grouped[projectId] = {
        project: item.project || {
          id: item.app_project_id || item.id,
          app_project_id: item.app_project_id,
          app_property_id: item.app_property_id,
          created_at: item.created_at,
          updated_at: item.updated_at,
          description: item.description,
          icon_url: item.icon_url,
        },
        platforms: [],
      };
    }
    grouped[projectId].platforms.push(item);
  });
  return Object.values(grouped);
};

const PlatformDetails = ({ platforms }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
        <tr>
          <th className="px-6 py-3">Platform</th>
          <th className="px-6 py-3">App Name</th>
          <th className="px-6 py-3">App ID</th>
          <th className="px-6 py-3">Bundle ID</th>
          <th className="px-6 py-3">Firebase App ID</th>
        </tr>
      </thead>
      <tbody>
        {platforms.map((platform) => (
          <tr key={platform.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
            <td className="px-6 py-4">
              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${platform.platform === 'IOS' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                {platform.platform}
              </span>
            </td>
            <td className="px-6 py-4">{platform.app_name}</td>
            <td className="px-6 py-4">{platform.app_id}</td>
            <td className="px-6 py-4">{platform.app_bundle_id}</td>
            <td className="px-6 py-4">{platform.firebase_app_id}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProject, setExpandedProject] = useState(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const userProfile = useSelector((state) => state.user.userProfile);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userProfile) {
      navigate('/login');
      return;
    }
    fetchProjects();
    // eslint-disable-next-line
  }, [userProfile, navigate]);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/projects/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to fetch projects');
      }
      const data = await response.json();
      setProjects(data);
      setLoading(false);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleCreateProject = () => setShowCreateForm(true);
  const handleCloseCreateForm = () => setShowCreateForm(false);

  const groupedProjects = groupByProject(projects);

  // Helper to determine if a project is expanded
  const isProjectExpanded = (projectId) => allExpanded || expandedProject === projectId;

  // Toggle all
  const handleExpandAll = () => {
    setAllExpanded((prev) => !prev);
    setExpandedProject(null); // Reset single expand if toggling all
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading projects...</div>;
  }
  if (error) {
    return <div className="p-8 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">Manage our projects and configurations</p>
          </div>
          <div className="flex gap-2">
            {/* Expand/Collapse All Button */}
            <button
              onClick={handleExpandAll}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-100"
              type="button"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
            {/* New Project Button */}
            <button
              onClick={handleCreateProject}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              New Project
            </button>
          </div>
        </div>

        {/* Project Create Form (old style, preserved) */}
        {showCreateForm && <ProjectCreate onClose={handleCloseCreateForm} />}

        {/* Organized Table */}
        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
          <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Project ID</th>
                <th className="px-6 py-3">Property ID</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Created At</th>
                <th className="px-6 py-3">Updated At</th>
                <th className="px-6 py-3">Platforms</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {groupedProjects.map(({ project, platforms }) => (
                <React.Fragment key={project.id}>
                  <tr className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white flex items-center space-x-2">
                      {project.icon_url && (
                        <img
                          className="h-8 w-8 rounded-full object-cover mr-2"
                          src={project.icon_url}
                          alt={project.app_project_id}
                        />
                      )}
                      <span>{project.app_project_id}</span>
                    </td>
                    <td className="px-6 py-4">{project.app_property_id}</td>
                    <td className="px-6 py-4">{project.description}</td>
                    <td className="px-6 py-4">{new Date(project.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{new Date(project.updated_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        className="flex items-center text-blue-600 hover:underline font-medium"
                        aria-expanded={isProjectExpanded(project.id)}
                        aria-controls={`platform-details-${project.id}`}
                        onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                        disabled={allExpanded}
                      >
                        <svg className={`w-4 h-4 mr-2 transition-transform ${isProjectExpanded(project.id) ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                        {isProjectExpanded(project.id) ? 'Hide' : 'Show'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/projects/${project.id}`} className="text-indigo-600 hover:text-indigo-900">View</Link>
                    </td>
                  </tr>
                  {isProjectExpanded(project.id) && (
                    <tr id={`platform-details-${project.id}`}>
                      <td colSpan={5} className="bg-gray-50 dark:bg-gray-900">
                        <PlatformDetails platforms={platforms} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {groupedProjects.length === 0 && (
            <div className="p-8 text-center text-gray-500">No projects found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectList;