/**
 * Comprehensive Cache Management Utility
 * Handles both server-side cache and client-side storage clearing
 */

const API_BASE_URL = window.env?.API_URL || '';

/**
 * Client-side cache and storage management
 */
export class ClientCacheManager {
    
    /**
     * Get all localStorage keys that should be preserved during cache clear
     */
    static getPreservedKeys() {
        return [
            'userToken',           // User authentication token
            'theme',              // User theme preference
            'sidebar-expanded'    // Sidebar state preference
        ];
    }

    /**
     * Get all localStorage keys that should be cleared during cache clear
     */
    static getCacheKeys() {
        const allKeys = Object.keys(localStorage);
        const preservedKeys = this.getPreservedKeys();
        return allKeys.filter(key => !preservedKeys.includes(key));
    }

    /**
     * Clear all cache-related localStorage items
     */
    static clearLocalStorageCache() {
        const cacheKeys = this.getCacheKeys();
        const clearedKeys = [];
        
        cacheKeys.forEach(key => {
            try {
                localStorage.removeItem(key);
                clearedKeys.push(key);
            } catch (error) {
                console.error(`Error removing localStorage key ${key}:`, error);
            }
        });
        
        return {
            success: true,
            clearedKeys,
            totalCleared: clearedKeys.length
        };
    }

    /**
     * Clear sessionStorage
     */
    static clearSessionStorage() {
        try {
            const keysCount = sessionStorage.length;
            sessionStorage.clear();
            return {
                success: true,
                message: `Cleared ${keysCount} sessionStorage items`
            };
        } catch (error) {
            console.error('Error clearing sessionStorage:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Clear browser cache (if supported)
     */
    static async clearBrowserCache() {
        if ('caches' in window) {
            try {
                const cacheNames = await caches.keys();
                const deletePromises = cacheNames.map(cacheName => caches.delete(cacheName));
                await Promise.all(deletePromises);
                
                return {
                    success: true,
                    clearedCaches: cacheNames,
                    totalCleared: cacheNames.length
                };
            } catch (error) {
                console.error('Error clearing browser cache:', error);
                return {
                    success: false,
                    error: error.message
                };
            }
        } else {
            return {
                success: false,
                error: 'Browser cache API not supported'
            };
        }
    }

    /**
     * Clear all client-side cache and storage
     */
    static async clearAllClientCache() {
        const results = {
            localStorage: this.clearLocalStorageCache(),
            sessionStorage: this.clearSessionStorage(),
            browserCache: await this.clearBrowserCache(),
            timestamp: new Date().toISOString()
        };

        return results;
    }

    /**
     * Get cache information
     */
    static getCacheInfo() {
        const localStorageKeys = Object.keys(localStorage);
        const sessionStorageKeys = Object.keys(sessionStorage);
        const cacheKeys = this.getCacheKeys();
        const preservedKeys = this.getPreservedKeys();

        return {
            localStorage: {
                total: localStorageKeys.length,
                cache: cacheKeys.length,
                preserved: preservedKeys.length,
                cacheKeys,
                preservedKeys
            },
            sessionStorage: {
                total: sessionStorageKeys.length,
                keys: sessionStorageKeys
            },
            supportsBrowserCache: 'caches' in window
        };
    }
}

/**
 * Server-side cache management
 */
export class ServerCacheManager {
    
    constructor() {
        this.apiBase = API_BASE_URL;
    }

    /**
     * Get authentication headers
     */
    getAuthHeaders() {
        const token = localStorage.getItem('userToken');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
        };
    }

    /**
     * Clear all server cache
     */
    async clearAllCache() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/clear-all/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error',
                    data
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear cache for specific modules
     */
    async clearSelectiveCache(modules) {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/clear-selective/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ modules })
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error',
                    data
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear cache for a specific module
     */
    async clearModuleCache(moduleName) {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/clear-module/${moduleName}/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error',
                    data
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Get cache information from server
     */
    async getCacheInfo() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/info/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data: data.cache_info
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear all server cache using simple endpoint
     */
    async clearAllCacheComprehensive() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/clear-all/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error',
                    data
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear cache for specific modules using selective endpoint
     */
    async clearSelectiveCacheComprehensive(modules) {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/clear-selective/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ modules })
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    data
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error',
                    data
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Get comprehensive cache information from server
     */
    async getComprehensiveCacheInfo() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/simple/info/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data: data.cache_info || data
            };
        } catch (error) {
            console.error('Error fetching comprehensive cache info:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Get detailed cache information with individual entries
     */
    async getDetailedCacheInfo() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/enhanced/info/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data: data.cache_info || data
            };
        } catch (error) {
            console.error('Error fetching detailed cache info:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Delete individual cache entries
     */
    async deleteIndividualCache(keys) {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/enhanced/delete/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ keys })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data
            };
        } catch (error) {
            console.error('Error deleting individual cache:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Get cache statistics
     */
    async getCacheStatistics() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/enhanced/statistics/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data: data.statistics || data
            };
        } catch (error) {
            console.error('Error fetching cache statistics:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Check cache health - removed comprehensive endpoint dependency
     */
    async checkCacheHealth() {
        try {
            // Use simple cache info as health check
            const response = await fetch(`${this.apiBase}/api/cache/simple/info/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    health: {
                        status: 'healthy',
                        cache_info: data.cache_info
                    }
                };
            } else {
                return {
                    success: false,
                    error: data.message || data.detail || 'Unknown error'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear only Django cache (server cache)
     */
    async clearDjangoCache() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/simple/clear/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ type: 'server' })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                details: data.details || ['Django cache cleared successfully']
            };
        } catch (error) {
            console.error('Error clearing Django cache:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear only Integration cache
     */
    async clearIntegrationCache() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/simple/clear/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ type: 'integration' })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                details: data.details || ['Integration cache cleared successfully']
            };
        } catch (error) {
            console.error('Error clearing integration cache:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Clear specific filter cache
     */
    async clearFilterCache(cacheType, projectId = null) {
        try {
            const body = { cache_type: cacheType };
            if (projectId) {
                body.project_id = projectId;
            }

            const response = await fetch(`${this.apiBase}/api/filters/clear-filter-cache`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data,
                details: [data.message]
            };
        } catch (error) {
            console.error('Error clearing filter cache:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }

    /**
     * Get filter cache information
     */
    async getFilterCacheInfo(projectId = null) {
        try {
            let url = `${this.apiBase}/api/filters/filter-cache-info`;
            if (projectId) {
                url += `?project_id=${projectId}`;
            }

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server response error:', errorText);
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${errorText}`
                };
            }

            const data = await response.json();
            
            return {
                success: true,
                data: data.cache_info
            };
        } catch (error) {
            console.error('Error fetching filter cache info:', error);
            return {
                success: false,
                error: error.name === 'SyntaxError' ? 
                    'Invalid server response format' : 
                    `Network error: ${error.message}`
            };
        }
    }
}

/**
 * Comprehensive cache manager that handles both client and server cache
 */
export class ComprehensiveCacheManager {
    
    constructor() {
        this.serverCache = new ServerCacheManager();
    }

    /**
     * Clear all cache - both client and server using comprehensive endpoint
     */
    async clearAllCache() {
        const results = {
            client: await ClientCacheManager.clearAllClientCache(),
            server: await this.serverCache.clearAllCacheComprehensive(),
            timestamp: new Date().toISOString()
        };

        return results;
    }

    /**
     * Clear cache with options using comprehensive endpoints
     */
    async clearCache(options = {}) {
        const {
            includeClient = true,
            includeServer = true,
            modules = null, // null means all server cache
            preserveUserSettings = true
        } = options;

        const results = {
            timestamp: new Date().toISOString()
        };

        // Clear client cache if requested
        if (includeClient) {
            if (preserveUserSettings) {
                results.client = await ClientCacheManager.clearAllClientCache();
            } else {
                // Clear everything including user settings
                localStorage.clear();
                sessionStorage.clear();
                results.client = {
                    localStorage: { success: true, message: 'All localStorage cleared' },
                    sessionStorage: { success: true, message: 'All sessionStorage cleared' },
                    browserCache: await ClientCacheManager.clearBrowserCache()
                };
            }
        }

        // Clear server cache if requested
        if (includeServer) {
            if (modules && modules.length > 0) {
                results.server = await this.serverCache.clearSelectiveCacheComprehensive(modules);
            } else {
                results.server = await this.serverCache.clearAllCacheComprehensive();
            }
        }

        return results;
    }

    /**
     * Get comprehensive cache information
     */
    async getCacheInfo() {
        const [clientInfo, serverInfo] = await Promise.all([
            Promise.resolve(ClientCacheManager.getCacheInfo()),
            this.serverCache.getComprehensiveCacheInfo()
        ]);

        return {
            client: clientInfo,
            server: serverInfo.success ? serverInfo.data : { 
                cache_backend: 'Unknown',
                error: serverInfo.error 
            },
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Check overall cache health
     */
    async checkCacheHealth() {
        const serverHealth = await this.serverCache.checkCacheHealth();
        const clientInfo = ClientCacheManager.getCacheInfo();

        return {
            server: serverHealth.success ? serverHealth.health : { error: serverHealth.error },
            client: {
                localStorage_items: clientInfo.localStorage.total,
                sessionStorage_items: clientInfo.sessionStorage.total,
                browser_cache_supported: clientInfo.supportsBrowserCache
            },
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Clear only client-side cache
     */
    async clearClientCache() {
        try {
            const results = await ClientCacheManager.clearAllClientCache();
            return {
                success: true,
                message: 'Client cache cleared successfully',
                details: [
                    `LocalStorage: ${results.localStorage.totalCleared} items cleared`,
                    `SessionStorage: ${results.sessionStorage.message}`,
                    `Browser Cache: ${results.browserCache.success ? 
                        `${results.browserCache.totalCleared} caches cleared` : 
                        'Not supported'}`
                ]
            };
        } catch (error) {
            console.error('Error clearing client cache:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Clear only server-side cache
     */
    async clearServerCache() {
        try {
            const result = await this.serverCache.clearDjangoCache();
            return {
                success: result.success,
                message: result.success ? 'Server cache cleared successfully' : 'Failed to clear server cache',
                details: result.details || [result.message || result.error]
            };
        } catch (error) {
            console.error('Error clearing server cache:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Clear only integration cache
     */
    async clearIntegrationCache() {
        try {
            const result = await this.serverCache.clearIntegrationCache();
            return {
                success: result.success,
                message: result.success ? 'Integration cache cleared successfully' : 'Failed to clear integration cache',
                details: result.details || [result.message || result.error]
            };
        } catch (error) {
            console.error('Error clearing integration cache:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// Create global instance
export const cacheManager = new ComprehensiveCacheManager();
