import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectCreate from './ProjectCreate';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProject, setExpandedProject] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const userProfile = useSelector((state) => state.user.userProfile);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('Current user profile:', userProfile);
    if (!userProfile) {
      console.log('No user profile found, redirecting to login');
      navigate('/login');
      return;
    }
    fetchProjects();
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
        console.error('API Error:', errorData);
        throw new Error(errorData.detail || 'Failed to fetch projects');
      }

      const data = await response.json();
      setProjects(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError(error.message);
      setLoading(false);
    }
  };

  const handleCreateProject = () => {
    setShowCreateForm(true);
  };

  const handleCloseCreateForm = () => {
    setShowCreateForm(false);
  };

  const toggleDagConfig = (projectId) => {
    setExpandedProject(expandedProject === projectId ? null : projectId);
  };

  const getProjectUrl = (project) => {
    return `/projects/${project.id}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
              <p className="text-gray-600 text-sm">Loading projects...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
            <div className="flex items-center space-x-3 text-red-600 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="text-lg font-semibold">Error Loading Projects</h3>
            </div>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchProjects}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">Manage our projects and configurations</p>
          </div>
          <button
            onClick={handleCreateProject}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            New Project
          </button>
        </div>

        {showCreateForm && (
          <ProjectCreate onClose={handleCloseCreateForm} />
        )}

        {projects.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="max-w-sm mx-auto">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No projects found</h3>
              <p className="mt-2 text-sm text-gray-500">Get started by creating your first project.</p>
              {userProfile?.role === 'admin' && (
                <button
                  onClick={handleCreateProject}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
                >
                  Create Project
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Desktop View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      App Property ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bundle ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Platform
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created At
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {projects.map((project) => (
                    <React.Fragment key={project.id}>
                      <tr className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {project.icon_url && (
                              <img
                                className="h-10 w-10 rounded-full object-cover"
                                src={project.icon_url}
                                alt={project.app_name}
                              />
                            )}
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{project.app_project_id}</div>
                              <div className="text-sm text-gray-500">{project.app_name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{project.app_property_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{project.app_bundle_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${project.platform === 'ios' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                            }`}>
                            {project.platform}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {project.created_at ? new Date(project.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            }) : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-3">
                            {userProfile?.role === 'admin' && (
                              <button
                                onClick={() => toggleDagConfig(project.id)}
                                className="text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                              >
                                {expandedProject === project.id ? 'Hide DAG' : 'Show DAG'}
                              </button>
                            )}
                            <Link
                              to={getProjectUrl(project)}
                              className="text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                            >
                              View
                            </Link>
                            {userProfile?.role === 'admin' && (
                              <Link
                                to={`${getProjectUrl(project)}/edit`}
                                className="text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                              >
                                Edit
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedProject === project.id && project.dag_config && (
                        <tr>
                          <td colSpan="6" className="px-6 py-4 bg-gray-50">
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <h4 className="text-sm font-medium text-gray-900 mb-3">DAG Configuration</h4>
                              <div className="space-y-3">
                                {Object.entries(project.dag_config).map(([key, value]) => (
                                  <div key={key} className="border-b border-gray-100 last:border-b-0 pb-3 last:pb-0">
                                    <dt className="text-sm font-medium text-gray-500 mb-1">{key}</dt>
                                    <dd className="text-sm text-gray-900">
                                      {typeof value === 'object' ? (
                                        <pre className="bg-gray-50 p-2 rounded-md overflow-x-auto">
                                          {JSON.stringify(value, null, 2)}
                                        </pre>
                                      ) : (
                                        value
                                      )}
                                    </dd>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden">
              {projects.map((project) => (
                <div key={project.id} className="p-4 border-b border-gray-200 last:border-b-0">
                  <div className="flex items-center space-x-4 mb-3">
                    {project.icon_url && (
                      <img
                        className="h-12 w-12 rounded-full object-cover"
                        src={project.icon_url}
                        alt={project.app_name}
                      />
                    )}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">{project.app_project_id}</h3>
                      <p className="text-sm text-gray-500">{project.app_name}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">App Property ID:</span>
                      <p className="text-gray-900">{project.app_property_id}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Bundle ID:</span>
                      <p className="text-gray-900">{project.app_bundle_id}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Platform:</span>
                      <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${project.platform === 'ios' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                        {project.platform}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Created:</span>
                      <p className="text-gray-900">
                        {project.created_at ? new Date(project.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : '-'}
                      </p>
                    </div>
                  </div>
                  {userProfile?.role === 'admin' && project.dag_config && (
                    <div className="mt-4">
                      <button
                        onClick={() => toggleDagConfig(project.id)}
                        className="text-sm text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                      >
                        {expandedProject === project.id ? 'Hide DAG Config' : 'Show DAG Config'}
                      </button>
                      {expandedProject === project.id && (
                        <div className="mt-3 bg-gray-50 rounded-lg p-3">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">DAG Configuration</h4>
                          <div className="space-y-3">
                            {Object.entries(project.dag_config).map(([key, value]) => (
                              <div key={key} className="border-b border-gray-100 last:border-b-0 pb-2 last:pb-0">
                                <dt className="text-sm font-medium text-gray-500 mb-1">{key}</dt>
                                <dd className="text-sm text-gray-900">
                                  {typeof value === 'object' ? (
                                    <pre className="bg-white p-2 rounded-md overflow-x-auto">
                                      {JSON.stringify(value, null, 2)}
                                    </pre>
                                  ) : (
                                    value
                                  )}
                                </dd>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="mt-4 flex justify-end space-x-3">
                    <Link
                      to={getProjectUrl(project)}
                      className="text-sm text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                    >
                      View
                    </Link>
                    {userProfile?.role === 'admin' && (
                      <Link
                        to={`${getProjectUrl(project)}/edit`}
                        className="text-sm text-indigo-600 hover:text-indigo-900 transition-colors duration-150"
                      >
                        Edit
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectList; 