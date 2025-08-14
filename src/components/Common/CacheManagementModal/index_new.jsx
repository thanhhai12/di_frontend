import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cacheManager } from '../../../utils/cacheManager';

const CacheManagementModal = ({ isOpen, onClose }) => {
  const [isClearing, setIsClearing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [clearingProgress, setClearingProgress] = useState({
    step: '',
    completed: 0,
    total: 0,
    details: []
  });
  const [cacheInfo, setCacheInfo] = useState({
    client: {},
    server: {},
    total: 0
  });

  // Animation control
  useEffect(() => {
    if (isOpen) {
      // Small delay to trigger animation
      setTimeout(() => setIsAnimating(true), 10);
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  // Fetch cache info when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchCacheInfo();
    }
  }, [isOpen]);

  // ESC key handler
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const fetchCacheInfo = async () => {
    try {
      const info = await cacheManager.getCacheInfo();
      setCacheInfo(info);
    } catch (error) {
      console.error('Error fetching cache info:', error);
    }
  };

  const handleClearCache = async (cacheType) => {
    setIsClearing(true);
    setClearingProgress({
      step: 'Bắt đầu xóa cache...',
      completed: 0,
      total: 100,
      details: []
    });

    try {
      let result;
      
      switch (cacheType) {
        case 'all':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Xóa toàn bộ cache...',
            completed: 20
          }));
          result = await cacheManager.clearAllCache();
          break;
          
        case 'client':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Xóa Client Cache...',
            completed: 30
          }));
          result = await cacheManager.clearClientCache();
          break;
          
        case 'server':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Xóa Server Cache...',
            completed: 50
          }));
          result = await cacheManager.clearServerCache();
          break;
          
        case 'integration':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Xóa Integration Cache...',
            completed: 40
          }));
          result = await cacheManager.clearIntegrationCache();
          break;
          
        default:
          throw new Error('Invalid cache type');
      }

      setClearingProgress(prev => ({
        ...prev,
        step: 'Hoàn tất!',
        completed: 100,
        details: result.details || []
      }));

      // Auto refresh cache info
      setTimeout(() => {
        fetchCacheInfo();
      }, 1000);

      // Auto close progress after success
      setTimeout(() => {
        setClearingProgress({
          step: '',
          completed: 0,
          total: 0,
          details: []
        });
      }, 3000);

    } catch (error) {
      console.error('Error clearing cache:', error);
      setClearingProgress(prev => ({
        ...prev,
        step: 'Lỗi: ' + error.message,
        completed: 0
      }));
    } finally {
      setIsClearing(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Add global styles to ensure modal is always on top
  const modalStyles = `
    .modal-open {
      overflow: hidden !important;
    }
    .cache-modal-overlay {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      z-index: 999999 !important;
      pointer-events: auto !important;
    }
    .cache-modal-content {
      position: relative !important;
      z-index: 1000000 !important;
      pointer-events: auto !important;
    }
  `;

  return createPortal(
    <div>
      <style>{modalStyles}</style>
      <div 
        className={`cache-modal-overlay bg-black transition-opacity duration-300 flex items-center justify-center p-4 ${
          isAnimating ? 'bg-opacity-75' : 'bg-opacity-0'
        }`}
        style={{ 
          backdropFilter: 'blur(4px)'
        }}
        onClick={handleBackdropClick}
      >
        <div 
          className={`cache-modal-content bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[95vh] overflow-hidden flex flex-col transform transition-all duration-300 ${
            isAnimating ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
          }`}
          style={{
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
              <span className="text-2xl mr-2">🗑️</span>
              Quản lý Cache
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 transform hover:scale-110"
              disabled={isClearing}
              style={{ zIndex: 1000001 }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Cache Info */}
            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">📊 Thông tin Cache</h3>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                <div>📱 Client Cache: {cacheInfo.client?.localStorage?.cache || 0} items</div>
                <div>🖥️ Server Cache: {cacheInfo.server?.cache_backend || 'Unknown'}</div>
                <div>🔧 Integration Cache: {cacheInfo.server?.integration_cache?.total_cached_queries || 0} queries</div>
              </div>
            </div>

            {/* Clear All Cache */}
            <div className="mb-6 p-4 border border-red-200 dark:border-red-700 rounded-lg">
              <h3 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-2">🚫 Xóa Toàn Bộ Cache</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Xóa tất cả cache bao gồm: Client Storage, Server Cache, Integration Cache
              </p>
              <button
                onClick={() => handleClearCache('all')}
                disabled={isClearing}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all duration-200"
              >
                {isClearing ? 'Đang xóa...' : '🗑️ Xóa Toàn Bộ Cache'}
              </button>
            </div>

            {/* Selective Cache Clear */}
            <div className="mb-6 p-4 border border-blue-200 dark:border-blue-700 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-2">🎯 Xóa Cache Chọn Lọc</h3>
              
              <div className="mb-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Chọn loại cache cụ thể để xóa:
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={() => handleClearCache('client')}
                  disabled={isClearing}
                  className="px-3 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white rounded text-sm font-medium transition-all duration-200"
                >
                  📱 Client Cache
                </button>
                <button
                  onClick={() => handleClearCache('server')}
                  disabled={isClearing}
                  className="px-3 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded text-sm font-medium transition-all duration-200"
                >
                  🖥️ Server Cache
                </button>
                <button
                  onClick={() => handleClearCache('integration')}
                  disabled={isClearing}
                  className="px-3 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded text-sm font-medium transition-all duration-200 col-span-2"
                >
                  🔧 Integration Cache
                </button>
              </div>
            </div>

            {/* Progress */}
            {(isClearing || clearingProgress.step) && (
              <div className="mb-6 p-4 border border-blue-200 dark:border-blue-700 rounded-lg bg-blue-50 dark:bg-blue-900">
                <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-2">⏳ Tiến trình</h3>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-blue-700 dark:text-blue-300 mb-1">
                    <span>{clearingProgress.step}</span>
                    <span>{clearingProgress.completed}%</span>
                  </div>
                  <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${clearingProgress.completed}%` }}
                    ></div>
                  </div>
                </div>
                {clearingProgress.details.length > 0 && (
                  <div className="text-xs text-blue-600 dark:text-blue-400">
                    {clearingProgress.details.map((detail, index) => (
                      <div key={index}>✓ {detail}</div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Warning */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg">
              <div className="text-sm">
                <p className="text-yellow-800 dark:text-yellow-200 font-medium">Lưu ý:</p>
                <p className="text-yellow-700 dark:text-yellow-300">
                  Sau khi xóa cache, trang sẽ tự động reload để áp dụng thay đổi.
                  Token đăng nhập và settings cá nhân sẽ được bảo toàn.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CacheManagementModal;
