/**
 * Project Management API
 * Central export point for all Project Management API functions
 */

// Export all API utilities
export { 
  API_BASE_URL, 
  getAuthHeaders, 
  handleApiResponse 
} from './apiUtils';

// Export the project API object and its methods
export { projectApi } from './projectApi';

// Export the platform API object and its methods
export { platformApi } from './platformApi';

// Note: DAG API moved to separate feature
// export { dagMngmtApi as dagApi } from '../../DagManagement/apis/dagMngmtApi';
