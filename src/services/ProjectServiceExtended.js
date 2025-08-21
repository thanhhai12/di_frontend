import BaseService from './BaseService';

/**
 * Project Service extending BaseService
 * Follows LSP: Can substitute BaseService without breaking functionality
 */
class ProjectService extends BaseService {
  constructor(apiClient) {
    super(apiClient, '/api/projects/');
  }

  // Override hook methods for custom project logic
  beforeCreate(projectData) {
    // Validate project data before creation
    if (!projectData.app_project_name) {
      throw new Error('Project name is required');
    }
    
    // Add timestamp if not provided
    if (!projectData.created_at) {
      projectData.created_at = new Date().toISOString();
    }

    return projectData;
  }

  afterCreate(projectData, response) {
    // Log successful creation
    if (process.env.NODE_ENV === 'development') {
      console.log(`Project "${response.app_project_name}" created successfully`);
    }
    return response;
  }

  beforeUpdate(id, projectData) {
    // Add last modified timestamp
    projectData.updated_at = new Date().toISOString();
    return projectData;
  }

  beforeDelete(id) {
    // Add any pre-deletion validation
    if (process.env.NODE_ENV === 'development') {
      console.log(`Preparing to delete project ${id}`);
    }
  }

  afterDelete(id) {
    // Clean up related data or cache
    if (process.env.NODE_ENV === 'development') {
      console.log(`Project ${id} deleted successfully`);
    }
  }

  // Project-specific methods
  async getProjectsByStatus(status) {
    return await this.apiClient.get(this.endpoint, { status });
  }

  async getProjectMetrics(id) {
    return await this.apiClient.get(`${this.endpoint}${id}/metrics/`);
  }

  async duplicateProject(id, newName) {
    return await this.apiClient.post(`${this.endpoint}${id}/duplicate/`, { 
      app_project_name: newName 
    });
  }
}

export default ProjectService;
