import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { projectListApi } from '../components/ProjectManagement/Shared/api';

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

    const fetchProjectPlatforms = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await projectListApi.platforms.getAll();
            setProjectPlatforms(data);
        } catch (err) {
            setError(err.message || 'Failed to fetch project platforms');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProjectPlatforms();
    }, [fetchProjectPlatforms]);

    return (
        <ProjectPlatformsContext.Provider value={{ projectPlatforms, loading, error, refetch: fetchProjectPlatforms }}>
            {children}
        </ProjectPlatformsContext.Provider>
    );
};
