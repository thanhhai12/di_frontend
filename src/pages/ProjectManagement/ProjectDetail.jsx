import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PlatformBadge = ({ platform }) => {
  const platformStyles = {
    ANDROID: 'bg-green-100 text-green-800 border-green-200',
    IOS: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${platformStyles[platform]}`}>
      {platform === 'ANDROID' ? (
        <svg className="w-4 h-4 mr-1.5" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="100" height="100" viewBox="0 0 48 48">
          <path fill="#7cb342" d="M12 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM40 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM22 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM30 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40z"></path><path fill="#7cb342" d="M14 18v15c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V18H14zM24 8c-6 0-9.7 3.6-10 8h20C33.7 11.6 30 8 24 8zM20 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C21 13.1 20.6 13.6 20 13.6zM28 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C29 13.1 28.6 13.6 28 13.6z"></path><path fill="#7cb342" d="M28.3 10.5c-.2 0-.4-.1-.6-.2-.5-.3-.6-.9-.3-1.4l1.7-2.5c.3-.5.9-.6 1.4-.3.5.3.6.9.3 1.4l-1.7 2.5C29 10.3 28.7 10.5 28.3 10.5zM19.3 10.1c-.3 0-.7-.2-.8-.5l-1.3-2.1c-.3-.5-.2-1.1.3-1.4.5-.3 1.1-.2 1.4.3l1.3 2.1c.3.5.2 1.1-.3 1.4C19.7 10 19.5 10.1 19.3 10.1z"></path>
        </svg>
      ) : (
        <svg className="w-4 h-4 mr-1.5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.89 6.41-.65 1.29-1.52 2.58-2.92 3.05zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
      )}
      {platform}
    </span>
  );
};

const InfoCard = ({ title, children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 ${className}`}>
    <h3 className="text-sm font-medium text-gray-500 mb-3">{title}</h3>
    {children}
  </div>
);

const PlatformConfigTable = ({ platforms }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full divide-y divide-gray-200 text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Platform</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">App Name</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">App ID</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Bundle ID</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Firebase App ID</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Adjust App Token</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-100">
        {platforms.map((p) => (
          <tr key={`${p.id}-${p.platform}`}>
            <td className="px-4 py-2"><PlatformBadge platform={p.platform} /></td>
            <td className="px-4 py-2">{p.app_name}</td>
            <td className="px-4 py-2">{p.app_id}</td>
            <td className="px-4 py-2">{p.app_bundle_id || '-'}</td>
            <td className="px-4 py-2">{p.firebase_app_id || '-'}</td>
            <td className="px-4 py-2">{p.adjust_app_token || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userProfile = useSelector((state) => state.user.userProfile);

  useEffect(() => {
    if (!userProfile) {
      navigate('/login');
      return;
    }
    fetchProjectDetails();
    // eslint-disable-next-line
  }, [id, userProfile, navigate]);

  const fetchProjectDetails = async () => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }

      const base_url = window.env.API_URL;
      // Fetch project info
      const response = await fetch(`${base_url}/api/game-list/${id}/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProject(data);

      // Fetch platform-specific configs for this project only
      const platRes = await fetch(`${base_url}/api/game-list/project-platforms/?project=${id}`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      console.log('Platform Response Status:', platRes.status);
      if (platRes.ok) {
        let platData = await platRes.json();
        console.log('Platform Data:', platData);
        // Handle paginated response
        if (platData && platData.results) {
          setPlatforms(platData.results);
        } else if (!Array.isArray(platData)) {
          console.log('Platform data is not in expected format, using empty array');
          setPlatforms([]);
        } else {
          setPlatforms(platData);
        }
      } else {
        console.log('Platform request failed:', await platRes.text());
        setPlatforms([]);
      }

      setLoading(false);
    } catch (error) {
      setError(error.message || 'Failed to fetch project details. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
              <p className="text-gray-600 text-sm">Loading project details...</p>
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
              <h3 className="text-lg font-semibold">Error Loading Project</h3>
            </div>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchProjectDetails}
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

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Project Not Found</h3>
              <p className="mt-2 text-sm text-gray-500">The project you're looking for doesn't exist or you don't have permission to view it.</p>
              <button
                onClick={() => navigate('/projects')}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/projects')}
                className="inline-flex items-center text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Project Details</h1>
            </div>
            {userProfile?.role === 'admin' && (
              <button
                onClick={() => navigate(`/projects/${id}/edit`)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Project
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Basic Info */}
          <div className="lg:col-span-2 space-y-6">
            <InfoCard title="Basic Information">
              <div className="flex items-start space-x-4">
                {project.icon_url && (
                  <img
                    className="h-20 w-20 rounded-lg object-cover border border-gray-200"
                    src={project.icon_url}
                    alt={project.app_name}
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">{project.app_project_id}</h2>
                  </div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-500">Property ID: {project.app_property_id}</h2>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{project.description}</p>
                </div>
              </div>
            </InfoCard>

            {/* Platform-specific Configurations */}
            <InfoCard title="Platform Configurations">
              {platforms.length === 0 ? (
                <div className="text-gray-500 text-sm">No platform configurations found for this project.</div>
              ) : (
                <PlatformConfigTable platforms={platforms} />
              )}
            </InfoCard>

            {project.dag_config && (
              <InfoCard title="DAG Configuration">
                <div className="space-y-4">
                  {Object.entries(project.dag_config).map(([key, value]) => (
                    <div key={key} className="border-b border-gray-100 last:border-b-0 pb-4 last:pb-0">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">{key}</h4>
                      <div className="bg-gray-50 rounded-lg p-3">
                        {typeof value === 'object' ? (
                          <pre className="text-sm text-gray-900 overflow-x-auto">
                            {JSON.stringify(value, null, 2)}
                          </pre>
                        ) : (
                          <p className="text-sm text-gray-900">{value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </InfoCard>
            )}
          </div>

          {/* Right Column - Metadata */}
          <div className="space-y-6">
            <InfoCard title="Table IDs">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">All Table Event</h4>
                  <p className="mt-1 text-sm text-gray-900">{project.all_table_event_tid || '-'}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Event</h4>
                  <p className="mt-1 text-sm text-gray-900">{project.ab_event_tid || '-'}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Date Metric</h4>
                  <p className="mt-1 text-sm text-gray-900">{project.ab_date_metric_tid || '-'}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Cohort Metric</h4>
                  <p className="mt-1 text-sm text-gray-900">{project.ab_cohort_metric_tid || '-'}</p>
                </div>
              </div>
            </InfoCard>

            <InfoCard title="Timestamps">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</h4>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(project.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</h4>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(project.updated_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </InfoCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;