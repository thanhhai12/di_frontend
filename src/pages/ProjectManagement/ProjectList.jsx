import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/project-list/');
      const data = await response.json();
      setProjects(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <div className="sm:flex sm:justify-between sm:items-center mb-8">
        <div className="mb-4 sm:mb-0">
          <h1 className="text-2xl md:text-3xl text-slate-800 font-bold">Projects</h1>
        </div>
        <div className="grid grid-flow-col sm:auto-cols-max justify-start sm:justify-end gap-2">
          <Link
            to="/project/create"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="w-4 h-4 fill-current opacity-50 shrink-0" viewBox="0 0 16 16">
              <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" />
            </svg>
            <span className="ml-2">Create New Project</span>
          </Link>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="table-auto w-full">
            <thead className="text-xs font-semibold uppercase text-slate-500 bg-slate-50">
              <tr>
                <th className="p-2 whitespace-nowrap">
                  <div className="font-semibold text-left">App Name</div>
                </th>
                <th className="p-2 whitespace-nowrap">
                  <div className="font-semibold text-left">Platform</div>
                </th>
                <th className="p-2 whitespace-nowrap">
                  <div className="font-semibold text-left">App ID</div>
                </th>
                <th className="p-2 whitespace-nowrap">
                  <div className="font-semibold text-left">Created At</div>
                </th>
                <th className="p-2 whitespace-nowrap">
                  <div className="font-semibold text-left">Actions</div>
                </th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-200">
              {projects.map((project) => (
                <tr key={project.id}>
                  <td className="p-2 whitespace-nowrap">
                    <div className="flex items-center">
                      {project.icon_url && (
                        <img
                          className="w-8 h-8 rounded-full mr-2"
                          src={project.icon_url}
                          alt={project.app_name}
                        />
                      )}
                      <div className="font-medium text-slate-800">{project.app_name}</div>
                    </div>
                  </td>
                  <td className="p-2 whitespace-nowrap">
                    <div className="text-left">{project.platform}</div>
                  </td>
                  <td className="p-2 whitespace-nowrap">
                    <div className="text-left">{project.app_id}</div>
                  </td>
                  <td className="p-2 whitespace-nowrap">
                    <div className="text-left">
                      {new Date(project.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-2 whitespace-nowrap">
                    <div className="flex space-x-2">
                      <Link
                        to={`/project/${project.id}`}
                        className="text-indigo-500 hover:text-indigo-600"
                      >
                        View
                      </Link>
                      <Link
                        to={`/project/${project.id}/edit`}
                        className="text-indigo-500 hover:text-indigo-600"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProjectList; 