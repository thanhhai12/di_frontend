import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Transition from '../../../utils/Transition';
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile, clearUserProfile } from '../../../action/UserProfile';
import CacheManagementModal from '../../../components/Common/CacheManagementModal';
import { cacheManager } from '../../../utils/cacheManager';

function DropdownProfile({ align }) {
  const dispatch = useDispatch();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showCacheModal, setShowCacheModal] = useState(false);
  const trigger = useRef(null);
  const dropdown = useRef(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const isAdmin = userProfile?.role == "Administrator"
  const permissions = Array.isArray(userProfile?.permissions) ? userProfile.permissions : []
  const location = useLocation();

  // Map current route to page_code to show page-specific role
  const getPageCodeFromPath = (pathname) => {
    try {
      if (!pathname) return null;
      // Top-level (no projectId)
      if (pathname.startsWith('/overview')) return 'overview';
      if (pathname.startsWith('/projects')) return 'project_management';
      if (pathname.startsWith('/metabase-dashboard')) return 'metabase_dashboard';
      if (pathname.startsWith('/admin')) return 'admin_page';
      // Project-scoped: /:projectId/...
      const parts = pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        // parts[0] = projectId
        const second = parts[1];
        if (second === 'exploration') return 'exploration';
        if (second === 'user-persona') return 'user_persona';
        if (second === 'user-path') return 'user_flow';
        if (second === 'funnel') return 'funnel';
        if (second === 'ab-test-experiments') return 'ab_experiments';
        if (second === 'ab-test-advanced-analysis') return 'ab_custom';
        if (second === 'config-custom-events') return 'custom_event';
        if (second === 'settings') return 'settings';
      }
    } catch (_) {}
    return null;
  };

  const pageCode = getPageCodeFromPath(location?.pathname || '');
  const pageRoleMap = (!Array.isArray(userProfile?.permissions) && userProfile?.permissions) || {};
  const currentPageRoleCode = pageCode ? pageRoleMap[pageCode] : undefined;
  const roleCode = currentPageRoleCode || null;
  const roleLabel = (() => {
    const code = String(roleCode || '').toLowerCase();
    if (!code) return userProfile?.role || '';
    if (code === 'admin') return 'Administrator';
    if (code === 'editor') return 'Editor';
    if (code === 'curator' || code === 'curate') return 'Curator';
    if (code === 'viewer') return 'Viewer';
    if (code === 'guest') return 'Guest';
    return userProfile?.role || code;
  })();


  const logOut = () => {
    localStorage.removeItem("userToken")
    dispatch(clearUserProfile())
    setDropdownOpen(false)
  }

  const handleClearCache = () => {
    setDropdownOpen(false);
    setShowCacheModal(true);
  };

  const handleLegacyClearCache = async () => {
    try {
      const result = await cacheManager.clearAllCache();
      
      if (result.client?.localStorage?.success && result.server?.success) {
        alert('✅ Đã xóa toàn bộ cache thành công!');
        setDropdownOpen(false);
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        alert('⚠️ Có lỗi xảy ra khi xóa cache. Vui lòng kiểm tra console.');
        console.error('Cache clear result:', result);
      }
    } catch (err) {
      alert('❌ Lỗi kết nối server!');
      console.error('Cache clear error:', err);
    }
  };

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!dropdown.current) return;
      if (!dropdownOpen || dropdown.current.contains(target) || trigger.current.contains(target)) return;
      setDropdownOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  return (
    <div className="relative inline-flex">
      <button
        ref={trigger}
        className="inline-flex justify-center items-center group"
        aria-haspopup="true"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-expanded={dropdownOpen}
      >
        {/* <img className="w-8 h-8 rounded-full" src={UserAvatar} width="32" height="32" alt="User" /> */}
        <div className="flex items-center truncate">
          <span className="truncate ml-2 text-sm font-medium text-gray-600 dark:text-gray-100 group-hover:text-gray-800 dark:group-hover:text-white">{userProfile?.username}</span>
          <svg className="w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500" viewBox="0 0 12 12">
            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
          </svg>
        </div>
      </button>

      <Transition
        className={`origin-top-right z-10 absolute top-full min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${align === 'right' ? 'right-0' : 'left-0'}`}
        show={dropdownOpen}
        enter="transition ease-out duration-200 transform"
        enterStart="opacity-0 -translate-y-2"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-out duration-200"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
      >
        <div
          ref={dropdown}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setDropdownOpen(false)}
        >
          <div className="pt-0.5 pb-2 px-3 mb-1 border-b border-gray-200 dark:border-gray-700/60">
            <div className="font-medium text-gray-800 dark:text-gray-100">{userProfile?.username}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 italic">{roleLabel}</div>
          </div>
          <ul>
            <li>
              <Link
                className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-1 px-3"
                to="/metabase-dashboard"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                Metabase dashboard
              </Link>
            </li>
            {(permissions.includes("v_user_path") || isAdmin) &&
              <li>
                <Link
                  className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-1 px-3"
                  to="/projects"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  Projects
                </Link>
              </li>
            }
            {(permissions.includes("v_admin_page") || isAdmin) &&
              <li>
                <Link
                  className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-1 px-3"
                  to="/admin/users"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  Admin Page
                </Link>
              </li>
            }
            <li>
              <Link
                className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-1 px-3"
                to="/login"
                onClick={logOut}
              >
                Sign Out
              </Link>
            </li>
            {/* Clear Cache Button */}
            {(isAdmin) &&
              <li>
                <button
                  className="font-medium text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 flex items-center py-1 px-3 w-full text-left"
                  onClick={handleClearCache}
                >
                  Cache Management 🗑️
                </button>
              </li>
            }
            {/* Legacy Clear Cache for backward compatibility */}
            {(isAdmin) &&
              <li>
                <button
                  className="font-medium text-sm text-orange-500 hover:text-orange-600 dark:hover:text-orange-400 flex items-center py-1 px-3 w-full text-left"
                  onClick={handleLegacyClearCache}
                >
                  Quick Clear ⚡
                </button>
              </li>
            }
          </ul>
        </div>
      </Transition>

      {/* Cache Management Modal */}
      <CacheManagementModal
        isOpen={showCacheModal}
        onClose={() => setShowCacheModal(false)}
        onCacheCleared={() => setShowCacheModal(false)}
        enhanced={true}
      />
    </div>
  )
}

export default DropdownProfile;
