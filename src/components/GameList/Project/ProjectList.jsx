import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectCreate from '../Project/ProjectCreate';
import ProjectUpdate from '../Project/ProjectUpdate';
import PlatformBadge from '../Platform/PlatformBadge';
import InfoCard from '../../Common/InfoCard';
import ConfirmDeletion from '../../ConfirmDeletion';

const groupByProject = (platforms) => {
  if (!Array.isArray(platforms)) {
    return [];
  }
  
  const grouped = {};
  platforms.forEach((item) => {
    if (!item.project) return;
    
    const projectId = item.project.id;
    if (!grouped[projectId]) {
      grouped[projectId] = {
        project: item.project,
        platforms: [],
      };
    }
    grouped[projectId].platforms.push(item);
  });
  return Object.values(grouped);
};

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProject, setExpandedProject] = useState(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: 'app_project_id',
    direction: 'asc'
  });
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
      const response = await fetch(`${base_url}/api/game-list/project-platforms/`, {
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
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }

      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/projects/${projectToDelete.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete project');
      }

      // Refresh the projects list
      fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      // You might want to show an error message to the user here
    } finally {
      setShowDeleteConfirm(false);
      setProjectToDelete(null);
    }
  };

  const groupedProjects = groupByProject(projects);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedProjects = () => {
    const sortedProjects = [...groupedProjects].sort((a, b) => {
      const aValue = a.project[sortConfig.key];
      const bValue = b.project[sortConfig.key];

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

    return sortedProjects;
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
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">Manage our projects and configurations</p>
          </div>
          <div className="flex gap-2">
            {/* Expand/Collapse All Button */}
            <button
              onClick={handleExpandAll}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-100"
              type="button"
            >
              <svg 
                className={`w-5 h-5 mr-2 transform transition-transform duration-200 ${allExpanded ? 'rotate-180' : ''}`}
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
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              fetchProjects();
            }}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmDeletion
          visible={showDeleteConfirm}
          onHide={() => {
            setShowDeleteConfirm(false);
            setProjectToDelete(null);
          }}
          onConfirm={handleDeleteConfirm}
          title="Delete Project"
          message={`Are you sure you want to delete the project "${projectToDelete?.app_project_id}"? This action cannot be undone.`}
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
              {getSortedProjects().map(({ project, platforms }) => (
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
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        className="inline-flex items-center text-indigo-600 hover:text-indigo-900 font-medium"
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
                          {platforms.map((platform) => (
                            <PlatformBadge 
                              key={platform.id} 
                              platform={platform.platform} 
                              size="small" 
                            />
                          ))}
                        </div>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {project.firebase_link && (
                          <a
                            href={project.firebase_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-gray-500"
                            title="Open Firebase Console"
                          >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M3.89 15.672L6.255.461A.542.542 0 017.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 00-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 001.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 00-.96 0L3.53 17.984z"/>
                            </svg>
                          </a>
                        )}
                        <button
                          onClick={() => handleUpdateProject(project)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Edit Project"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(project)}
                          className="text-red-600 hover:text-red-900"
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
                        <PlatformDetails platforms={platforms} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {groupedProjects.length === 0 && (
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