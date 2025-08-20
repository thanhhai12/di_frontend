/**
 * Base Service Class - Open for extension, closed for modification
 * Follows OCP: Can be extended for specific entities without modifying base
 */
class BaseService {
  constructor(apiClient, endpoint) {
    this.apiClient = apiClient;
    this.endpoint = endpoint;
  }

  // Standard CRUD operations
  async getAll(params = {}) {
    return await this.apiClient.get(this.endpoint, params);
  }

  async getById(id) {
    return await this.apiClient.get(`${this.endpoint}${id}/`);
  }

  async create(data) {
    return await this.apiClient.post(this.endpoint, data);
  }

  async update(id, data) {
    return await this.apiClient.patch(`${this.endpoint}${id}/`, data);
  }

  async delete(id) {
    return await this.apiClient.delete(`${this.endpoint}${id}/`);
  }

  // Extensible methods - can be overridden in child classes
  async search(query) {
    return await this.apiClient.get(`${this.endpoint}search/`, { q: query });
  }

  async bulkDelete(ids) {
    return await this.apiClient.post(`${this.endpoint}bulk-delete/`, { ids });
  }

  // Hook methods for custom logic - can be overridden
  beforeCreate(data) {
    return data;
  }

  afterCreate(data, response) {
    return response;
  }

  beforeUpdate(id, data) {
    return data;
  }

  afterUpdate(id, data, response) {
    return response;
  }

  beforeDelete(id) {
    // Override for custom validation
  }

  afterDelete(id) {
    // Override for cleanup logic
  }
}

export default BaseService;
