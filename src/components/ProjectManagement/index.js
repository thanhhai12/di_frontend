/**
 * Project Management Module
 * Central export point for all Project Management functionality
 */

// Main component
export { default as ProjectManagement } from './ProjectManagement';

// Individual exports from ProjectManagement.jsx
export { ProjectListTable, ProjectCreateForm, ProjectUpdateForm, ProjectDetail, GameList, ProjectPlatformsProvider } from './ProjectManagement';

// Components
export * from './components';

// Hooks
export * from './hooks';

// API
export * from './api';

// Utils
export * from './utils';

// Constants
export * from './constants';

// Platform Icons (JSX components)
export * from './platformIcons';
