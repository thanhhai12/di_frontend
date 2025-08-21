/**
 * Project Service - Handles all project-related API operations
 * Follows SRP: Single responsibility for project operations
 */
class ProjectService {
  constructor(apiClient) {
    this.apiClient = apiClient;
    this.endpoint = '/api/projects/';
  }

  // Get all projects
  async getProjects() {
    return await this.apiClient.get(this.endpoint);
  }

  // Get single project
  async getProject(id) {
    return await this.apiClient.get(`${this.endpoint}${id}/`);
  }

  // Create new project
  async createProject(projectData) {
    return await this.apiClient.post(this.endpoint, projectData);
  }

  // Update existing project
  async updateProject(id, projectData) {
    return await this.apiClient.patch(`${this.endpoint}${id}/`, projectData);
  }

  // Delete project
  async deleteProject(id) {
    return await this.apiClient.delete(`${this.endpoint}${id}/`);
  }

  // Bulk operations
  async bulkDeleteProjects(ids) {
    return await this.apiClient.post(`${this.endpoint}bulk-delete/`, { ids });
  }

  // Search projects
  async searchProjects(query) {
    return await this.apiClient.get(`${this.endpoint}search/`, { q: query });
  }
}

export default ProjectService;
