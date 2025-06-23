import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { platformApi } from '../components/ProjectManagement/api';

const ProjectPlatformsContext = createContext();

function useProjectPlatforms() {
    const context = useContext(ProjectPlatformsContext);
    if (context === undefined) {
        throw new Error('useProjectPlatforms must be used within a ProjectPlatformsProvider');
    }
    return context;
}

export { useProjectPlatforms };

export const ProjectPlatformsProvider = ({ children }) => {
    const [projectPlatforms, setProjectPlatforms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const mountedRef = useRef(true);
    const abortControllerRef = useRef(null);

    const maxRetries = 3;

    const fetchProjectPlatforms = useCallback(async () => {
        // Abort previous request if it exists
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // Create new abort controller
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        if (!mountedRef.current) return;

        setLoading(true);
        setError(null);

        try {
            const data = await platformApi.getAll({ signal });

            // Only update state if component is still mounted
            if (mountedRef.current && !signal.aborted) {
                setProjectPlatforms(data);
                setRetryCount(0); // Reset retry count on success
            }
        } catch (err) {
            // Only handle error if component is still mounted and request wasn't aborted
            if (mountedRef.current && !signal.aborted) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Failed to fetch project platforms');
                }
            }
        } finally {
            // Only update loading state if component is still mounted
            if (mountedRef.current && !signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    const retry = useCallback(() => {
        if (retryCount < maxRetries) {
            setRetryCount(prev => prev + 1);
            fetchProjectPlatforms();
        }
    }, [retryCount, maxRetries, fetchProjectPlatforms]);

    useEffect(() => {
        mountedRef.current = true;
        fetchProjectPlatforms();

        // Cleanup function
        return () => {
            mountedRef.current = false;
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchProjectPlatforms]);

    const contextValue = {
        projectPlatforms,
        loading,
        error,
        refetch: fetchProjectPlatforms,
        retry,
        retryCount,
        maxRetries,
        canRetry: retryCount < maxRetries
    }; return (
        <ProjectPlatformsContext.Provider value={contextValue}>
            {children}
        </ProjectPlatformsContext.Provider>
    );
};

// PropTypes for type safety
ProjectPlatformsProvider.propTypes = {
    children: PropTypes.node.isRequired,
};
