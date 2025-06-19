import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectCreate from '../Project/ProjectCreate';
import ProjectUpdate from '../Project/ProjectUpdate';
import PlatformBadge from '../Platform/PlatformBadge';
import PlatformDetail from '../Platform/PlatformDetail';
import InfoCard from '../../Common/InfoCard';
import ConfirmDialog from '../../Common/ConfirmDialog';
import { projectListApi } from '../Shared/api';
import PlatformCreate from '../Platform/PlatformCreate';
import { useProjectPlatforms } from '../../../context/ProjectPlatformsContext';

const PlatformDetails = ({ platforms }) => {
  // If there are no platforms or all platforms are null, show a message
  if (!platforms || platforms.length === 0 || platforms.every(p => p.platform === null)) {
    return (
      <InfoCard
        title="No platforms configured"
        icon={
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        }
        className="bg-yellow-50 border-yellow-200"
      >
        <p className="text-sm text-yellow-700">
          This project has no platforms configured. Click the "Add Platform" button to configure a platform.
        </p>
      </InfoCard>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">App Full Name</th>
              <th className="px-4 py-3">App ID</th>
              <th className="px-4 py-3">Bundle ID</th>
              <th className="px-4 py-3">Firebase App ID</th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((platform) => (
              platform.platform && (
                <tr key={platform.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <PlatformBadge platform={platform.platform} size="small" />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{platform.app_full_name}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.app_id}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.app_bundle_id || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.firebase_app_id || '-'}</td>
                </tr>
              )
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const { projectPlatforms: platforms, loading: platformsLoading, error: platformsError } = useProjectPlatforms();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProject, setExpandedProject] = useState(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [showPlatformCreate, setShowPlatformCreate] = useState(false);
  const [selectedProjectForPlatform, setSelectedProjectForPlatform] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: 'app_project_id',
    direction: 'asc'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [successMessage, setSuccessMessage] = useState(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userProfile) {
      navigate('/login');
      return;
    }
    fetchData();
    // eslint-disable-next-line
  }, [userProfile, navigate]);

  // Clear success message after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const projectsData = await projectListApi.projects.getAll();
      setProjects(projectsData);
      // platforms are now provided by context
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get platforms for a project
  const getProjectPlatforms = (projectId) => {
    return platforms.filter(platform => platform.project.id === projectId);
  };

  const handleCreateProject = () => setShowCreateForm(true);
  const handleCloseCreateForm = () => setShowCreateForm(false);
  const handleUpdateProject = (project) => {
    setSelectedProject(project);
    setShowUpdateForm(true);
  };
  const handleCloseUpdateForm = () => {
    setShowUpdateForm(false);
    setSelectedProject(null);
  };

  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!projectToDelete) return;

    try {
      await projectListApi.projects.delete(projectToDelete.id);
      setSuccessMessage(`Project "${projectToDelete.app_project_id}" has been successfully deleted.`);
      fetchData(); // Refresh the data
    } catch (error) {
      console.error('Error deleting project:', error);
      setError(error.message);
    } finally {
      setShowDeleteConfirm(false);
      setProjectToDelete(null);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedProjects = () => {
    let filteredProjects = [...projects];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredProjects = filteredProjects.filter(project => 
        project.app_project_id.toLowerCase().includes(query) ||
        project.app_property_id.toLowerCase().includes(query) ||
        (project.description && project.description.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    return filteredProjects.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (sortConfig.key === 'created_at' || sortConfig.key === 'updated_at') {
        return sortConfig.direction === 'asc' 
          ? new Date(aValue) - new Date(bValue)
          : new Date(bValue) - new Date(aValue);
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) {
      return (
        <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return (
      <svg 
        className={`w-4 h-4 ml-1 ${sortConfig.direction === 'asc' ? 'text-indigo-600' : 'text-indigo-600 rotate-180'}`} 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  };

  // Helper to determine if a project is expanded
  const isProjectExpanded = (projectId) => allExpanded || expandedProject === projectId;

  // Toggle all
  const handleExpandAll = () => {
    setAllExpanded((prev) => !prev);
    setExpandedProject(null); // Reset single expand if toggling all
  };

  const handleAddPlatform = (project) => {
    setSelectedProjectForPlatform(project);
    setShowPlatformCreate(true);
  };

  const handleClosePlatformCreate = () => {
    setShowPlatformCreate(false);
    setSelectedProjectForPlatform(null);
  };

  const handlePlatformCreateSuccess = () => {
    handleClosePlatformCreate();
    fetchData();
    setSuccessMessage(`Platform for project "${selectedProjectForPlatform?.app_project_id}" has been successfully created.`);
  };

  if (loading || platformsLoading) {
    return <div className="p-8 text-center text-gray-500">Loading projects...</div>;
  }
  if (error || platformsError) {
    return <div className="p-8 text-center text-red-500">Error: {error || platformsError}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">Manage our projects and configurations</p>
            {successMessage && (
              <div className="mt-2 flex items-center px-3 py-1 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md animate-fade-in">
                <svg className="w-4 h-4 text-green-500 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm text-green-700 dark:text-green-300">{successMessage}</span>
              </div>
            )}
          </div>          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
              />
            </div>
            
            {/* Integration Status Button */}
            <Link
              to="/projects/integration-status"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
              title="View Integration Status"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Integration Status
            </Link>
            
            {/* Expand/Collapse All Button */}
            <button
              onClick={handleExpandAll}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600"
              type="button"
            >
              <svg 
                className={`w-4 h-4 mr-2 transform transition-transform duration-200 ${allExpanded ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
            
            {/* New Project Button */}
            <button
              onClick={handleCreateProject}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              New Project
            </button>
          </div>
        </div>

        {/* Project Create Form */}
        {showCreateForm && <ProjectCreate onClose={handleCloseCreateForm} />}

        {/* Project Update Form */}
        {showUpdateForm && selectedProject && (
          <ProjectUpdate 
            project={selectedProject} 
            onClose={handleCloseUpdateForm} 
            onSuccess={() => {
              handleCloseUpdateForm();
              fetchData();
            }}
          />
        )}

        {/* Platform Create Form */}
        {showPlatformCreate && selectedProjectForPlatform && (
          <PlatformCreate
            projectId={selectedProjectForPlatform.id}
            onClose={handleClosePlatformCreate}
            onSuccess={() => {
              handleClosePlatformCreate();
              fetchData();
              setSuccessMessage(`Platform for project "${selectedProjectForPlatform.app_project_id}" has been successfully created.`);
            }}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          visible={showDeleteConfirm}
          onHide={() => {
            setShowDeleteConfirm(false);
            setProjectToDelete(null);
          }}
          onConfirm={handleDeleteConfirm}
          title="Delete Project"
          message={`Are you sure you want to delete the project "${projectToDelete?.app_project_id}"? This action cannot be undone.`}
          type="danger"
          confirmLabel="Delete"
        />

        {/* Organized Table */}
        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('app_project_id')}
                >
                  <div className="flex items-center">
                    Project ID
                    <SortIcon columnKey="app_project_id" />
                  </div>
                </th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('app_property_id')}
                >
                  <div className="flex items-center">
                    Property ID
                    <SortIcon columnKey="app_property_id" />
                  </div>
                </th>
                <th className="px-6 py-3 whitespace-nowrap w-64">Description</th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('created_at')}
                >
                  <div className="flex items-center">
                    Created At
                    <SortIcon columnKey="created_at" />
                  </div>
                </th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('updated_at')}
                >
                  <div className="flex items-center">
                    Updated At
                    <SortIcon columnKey="updated_at" />
                  </div>
                </th>
                <th className="px-6 py-3 whitespace-nowrap">Platforms</th>
                <th className="px-6 py-3 whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {getSortedProjects().map((project) => (
                <React.Fragment key={project.id}>
                  <tr className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                      <Link 
                        to={`/projects/${project.id}`}
                        className="flex items-center space-x-2 hover:text-indigo-600 transition-colors"
                      >
                        {project.icon_url && (
                          <img
                            className="h-8 w-8 rounded-full object-cover"
                            src={project.icon_url}
                            alt={project.app_project_id}
                          />
                        )}
                        <span>{project.app_project_id}</span>
                      </Link>
                    </td>
                    <td className="px-6 py-4">{project.app_property_id}</td>
                    <td className="px-6 py-4">
                      <div className="max-w-md">
                        <p className="text-gray-600 line-clamp-2">
                          {project.description?.length > 100 
                            ? `${project.description.substring(0, 100)}...` 
                            : project.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(project.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(project.updated_at).toLocaleDateString()}
                    </td>                    <td className="px-6 py-4">
                      <button
                        type="button"
                        className="inline-flex items-center text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/20 font-medium rounded-md px-2 py-1 transition-colors duration-200"
                        onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                        disabled={allExpanded}
                      >
                        <svg 
                          className={`w-4 h-4 mr-1.5 transition-transform ${isProjectExpanded(project.id) ? 'rotate-90' : ''}`} 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                        <div className="flex items-center space-x-2">
                          {getProjectPlatforms(project.id).length > 0 ? (
                            getProjectPlatforms(project.id).map((platform) => (
                              <PlatformBadge 
                                key={platform.id} 
                                platform={platform.platform} 
                                size="small" 
                              />
                            ))
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400 text-sm">No platforms</span>
                          )}
                        </div>
                      </button>
                    </td>                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {project.firebase_link && (
                          <a
                            href={project.firebase_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-orange-500 hover:bg-orange-50 dark:text-gray-500 dark:hover:text-orange-400 dark:hover:bg-orange-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                            title="Open Firebase Console"
                          >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M3.89 15.672L6.255.461A.542.542 0 017.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 00-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 001.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 00-.96 0L3.53 17.984z"/>
                            </svg>
                          </a>
                        )}
                        <button
                          onClick={() => handleUpdateProject(project)}
                          className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                          title="Edit Project"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(project)}
                          className="text-red-600 hover:text-red-900 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                          title="Delete Project"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isProjectExpanded(project.id) && (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 bg-gray-50">
                        <PlatformDetail 
                          platforms={getProjectPlatforms(project.id)} 
                          editable={true}
                          onAdd={() => handleAddPlatform(project)}
                          onUpdate={() => fetchData()}
                          onDelete={(platform) => {
                            setProjectToDelete(platform);
                            setShowDeleteConfirm(true);
                          }}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {projects.length === 0 && (
            <InfoCard
              title="No Projects Found"
              icon={
                <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              }
              className="bg-gray-50 border-gray-200"
            >
              <p className="text-sm text-gray-500">
                There are no projects available. Click the "New Project" button to create one.
              </p>
            </InfoCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectList;