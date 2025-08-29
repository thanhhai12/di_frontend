/**
 * Service Factory - Follows DIP: Depend on abstractions, not concretions
 * This factory creates services with dependency injection
 */
import ApiClient from './apiClient';
import ProjectServiceExtended from './ProjectServiceExtended';

class ServiceFactory {
  constructor() {
    this.apiClient = new ApiClient();
    this.services = new Map();
  }

  // Register service classes
  registerService(name, ServiceClass) {
    this.services.set(name, ServiceClass);
  }

  // Create service instance with injected dependencies
  createService(name, dependencies = {}) {
    const ServiceClass = this.services.get(name);
    if (!ServiceClass) {
      throw new Error(`Service "${name}" not found`);
    }

    // Inject API client and other dependencies
    return new ServiceClass(this.apiClient, dependencies);
  }

  // Get or create singleton service
  getService(name) {
    const cacheKey = `${name}_instance`;
    if (!this[cacheKey]) {
      this[cacheKey] = this.createService(name);
    }
    return this[cacheKey];
  }
}

// Create global factory instance
const serviceFactory = new ServiceFactory();

// Register available services
serviceFactory.registerService('project', ProjectServiceExtended);

// You can register more services here
// serviceFactory.registerService('user', UserService);
// serviceFactory.registerService('analytics', AnalyticsService);

export default serviceFactory;

/**
 * Hook to access services with dependency injection
 * Follows DIP: Components depend on service abstraction, not implementation
 */
export const useService = (serviceName) => {
  return serviceFactory.getService(serviceName);
};
