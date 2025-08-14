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
     * Clear all server cache using comprehensive endpoint
     */
    async clearAllCacheComprehensive() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/comprehensive/clear/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ type: 'all' })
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
     * Clear cache for specific modules using comprehensive endpoint
     */
    async clearSelectiveCacheComprehensive(modules) {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/comprehensive/clear/`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ 
                    type: 'selective',
                    modules 
                })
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
            const response = await fetch(`${this.apiBase}/api/cache/comprehensive/info/`, {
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
     * Check cache health
     */
    async checkCacheHealth() {
        try {
            const response = await fetch(`${this.apiBase}/api/cache/comprehensive/health/`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    health: data.health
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
            server: serverInfo.success ? serverInfo.data : { error: serverInfo.error },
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
}

// Create global instance
export const cacheManager = new ComprehensiveCacheManager();
