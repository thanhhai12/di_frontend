# AbTestExperiment Hooks

This directory contains custom React hooks for managing A/B Test experiments.

## Available Hooks

### `useExperiments(appId)`
Fetches all experiments for a given app ID.

```jsx
import { useExperiments } from '../hooks';

function ExperimentList({ appId }) {
  const { experiments, loading, error, retryFetch } = useExperiments(appId);

  if (loading) return <div>Loading experiments...</div>;
  if (error) return <div>Error: {error} <button onClick={retryFetch}>Retry</button></div>;

  return (
    <div>
      {experiments.map(exp => (
        <div key={exp.id}>{exp.name}</div>
      ))}
    </div>
  );
}
```

### `useExperiment(experimentId)`
Fetches a single experiment by its numeric ID.

```jsx
import { useExperiment } from '../hooks';

function ExperimentDetail({ experimentId }) {
  const { experiment, loading, error, retryFetch } = useExperiment(experimentId);

  if (loading) return <div>Loading experiment...</div>;
  if (error) return <div>Error: {error} <button onClick={retryFetch}>Retry</button></div>;
  if (!experiment) return <div>No experiment found</div>;

  return (
    <div>
      <h1>{experiment.name}</h1>
      <p>{experiment.description}</p>
    </div>
  );
}
```

### `useExperimentByKey(experimentKey)`
Fetches a single experiment by its experiment key (string identifier).

```jsx
import { useExperimentByKey } from '../hooks';

function ExperimentDetail({ experimentKey }) {
  const { experiment, loading, error, retryFetch } = useExperimentByKey(experimentKey);

  if (loading) return <div>Loading experiment...</div>;
  if (error) return <div>Error: {error} <button onClick={retryFetch}>Retry</button></div>;
  if (!experiment) return <div>No experiment found</div>;

  return (
    <div>
      <h1>{experiment.name}</h1>
      <p>{experiment.description}</p>
    </div>
  );
}
```

## Features

- **Automatic Request Cancellation**: Pending requests are automatically cancelled when the component unmounts or when parameters change
- **Error Handling**: Comprehensive error handling with retry functionality
- **Loading States**: Built-in loading state management
- **Memory Leak Prevention**: Proper cleanup of async operations
- **Optimized Re-renders**: Uses `useCallback` to prevent unnecessary re-renders

## Migration Guide

If you're currently manually fetching experiment data in components, you can migrate to these hooks:

### Before (Manual Fetching)
```jsx
const [experiment, setExperiment] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  async function fetchExperiment() {
    setLoading(true);
    try {
      const data = await getExperimentByKey(experimentKey);
      setExperiment(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  fetchExperiment();
}, [experimentKey]);
```

### After (Using Hook)
```jsx
const { experiment, loading, error, retryFetch } = useExperimentByKey(experimentKey);
```

## Best Practices

1. **Always handle loading and error states** in your components
2. **Use the retry functionality** when errors occur
3. **Pass the correct parameter type** (appId for useExperiments, experimentId for useExperiment, experimentKey for useExperimentByKey)
4. **Don't call the fetch functions manually** unless you need to refresh data 