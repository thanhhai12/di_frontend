# Project Management Module

A comprehensive React module for managing projects and platforms, organized following modern React best practices.

## 📁 Structure

```
ProjectManagement/
├── index.js                    # Main exports
├── ProjectManagement.jsx       # Main component
├── constants.js               # Shared constants
├── api/                       # API layer
│   ├── index.js              # API exports
│   ├── apiUtils.js           # Shared API utilities
│   ├── platformApi.js        # Platform API methods
│   └── projectApi.js         # Project API methods
├── hooks/                     # Custom hooks
│   ├── index.js              # Hook exports
│   ├── usePlatform.js        # Platform operations hook
│   └── useProject.js         # Project operations hook
├── utils/                     # Utility functions
│   └── index.js              # Shared utilities (validation, formatting, etc.)
├── components/               # UI components
│   ├── index.js             # Component exports
│   ├── Platform/            # Platform components
│   │   ├── index.js         # Platform exports
│   │   ├── PlatformManager.jsx    # Main platform management
│   │   ├── PlatformForm.jsx       # Create/edit form
│   │   ├── PlatformList.jsx       # Display component
│   │   ├── PlatformBadge.jsx      # Badge component
│   │   ├── PlatformCard.jsx       # Card component
│   │   └── [Legacy components]    # Backward compatibility
│   ├── Project/             # Project components
│   │   ├── index.js         # Project exports
│   │   ├── ProjectCreate.jsx
│   │   ├── ProjectDetail.jsx
│   │   ├── ProjectList.jsx
│   │   └── ProjectUpdate.jsx
│   └── PlatformIntegration/ # Integration components
│       ├── index.js         # Integration exports
│       ├── IntegrationBadge.jsx
│       ├── IntegrationConfig.jsx
│       ├── IntegrationOverview.jsx
│       └── IntegrationStatusCard.jsx
└── README.md               # This file
```

## 🚀 Quick Start

### Simple Platform Management
```jsx
import { PlatformManager } from './ProjectManagement';

<PlatformManager 
  projectId={projectId}
  platforms={platforms}
  editable={true}
  onPlatformChange={handleChange}
/>
```

### Custom Hook Usage
```jsx
import { usePlatform } from './ProjectManagement';

const { createPlatform, loading, error } = usePlatform();
```

### Individual Components
```jsx
import { PlatformBadge, ProjectList } from './ProjectManagement';

<PlatformBadge platform="ANDROID" size="small" />
<ProjectList projects={projects} />
```

## 📦 Exports

### Components
- **Platform**: `PlatformManager`, `PlatformForm`, `PlatformList`, `PlatformBadge`, `PlatformCard`
- **Project**: `ProjectCreate`, `ProjectDetail`, `ProjectList`, `ProjectUpdate`
- **Integration**: `IntegrationBadge`, `IntegrationConfig`, `IntegrationOverview`, `IntegrationStatusCard`

### Hooks
- `usePlatform` - Platform CRUD operations
- `useProject` - Project CRUD operations

### API
- `platformApi` - Platform API methods
- `projectApi` - Project API methods
- `API_BASE_URL`, `getAuthHeaders`, `handleApiResponse` - Utilities

### Utils
- Validation functions (`validatePlatformForm`, `validateProjectForm`)
- Formatting functions (`formatFieldName`, `formatDate`)
- Platform utilities (`getPlatformColor`, `getPlatformIcon`)
- General utilities (`debounce`, `handleApiError`)

### Constants
- Platform types and options
- Validation rules
- Integration status
- Form modes and view modes

## 🎯 Key Features

### 1. **Unified Architecture**
- Single entry point for all functionality
- Consistent patterns across all components
- Shared utilities and constants

### 2. **Modern React Patterns**
- Custom hooks for state management
- Component composition
- Proper separation of concerns

### 3. **Developer Experience**
- TypeScript-ready with comprehensive PropTypes
- Consistent error handling
- Extensive documentation

### 4. **Flexibility**
- Use individual components or complete solutions
- Configurable view modes (table, cards, badges)
- Extensible architecture

### 5. **Backward Compatibility**
- Legacy components still available
- Gradual migration path
- No breaking changes

## 🔧 Migration Guide

### From Old Structure
```jsx
// Old way
import PlatformBadge from './Platform/PlatformBadge';
import PlatformCreate from './Platform/PlatformCreate';

// New way
import { PlatformBadge, PlatformManager } from './ProjectManagement';
```

### Benefits of Migration
- **Reduced Bundle Size**: Eliminate duplicate code
- **Better Performance**: Optimized state management
- **Improved UX**: Consistent error handling and loading states
- **Easier Maintenance**: Single source of truth

## 📋 Usage Examples

### Complete Platform Management
```jsx
import { PlatformManager } from './ProjectManagement';

const MyComponent = () => {
  return (
    <PlatformManager 
      projectId={123}
      platforms={platforms}
      viewMode="table"
      editable={true}
      showAddButton={true}
      onPlatformChange={(platforms) => console.log('Updated:', platforms)}
    />
  );
};
```

### Custom Implementation
```jsx
import { usePlatform, PlatformForm, PlatformList } from './ProjectManagement';

const CustomPlatformComponent = () => {
  const { createPlatform, loading, error } = usePlatform();
  
  return (
    <div>
      <PlatformList platforms={platforms} viewMode="cards" />
      <PlatformForm 
        mode="create"
        projectId={projectId}
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
};
```

### Using Constants and Utils
```jsx
import { 
  PLATFORM_TYPES, 
  validatePlatformForm, 
  formatFieldName 
} from './ProjectManagement';

const errors = validatePlatformForm(formData);
const displayName = formatFieldName('app_bundle_id'); // "App Bundle Id"
```

## 🧪 Testing

The new structure is designed to be easily testable:

```jsx
import { render, screen } from '@testing-library/react';
import { PlatformManager } from './ProjectManagement';

test('renders platform manager', () => {
  render(
    <PlatformManager 
      projectId={1} 
      platforms={mockPlatforms} 
    />
  );
  expect(screen.getByText('Platforms')).toBeInTheDocument();
});
```

## 🔄 Future Enhancements

- TypeScript conversion
- Additional view modes
- Enhanced filtering and search
- Bulk operations
- Export/import functionality

## 📞 Support

For questions or issues with this module, please refer to the component documentation or create an issue in the project repository.
