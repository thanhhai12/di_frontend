import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminGroupDetailPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to groups page since detail view is now integrated
    navigate('/admin/groups', { replace: true });
  }, [navigate]);

  return null; // This component will redirect immediately
}

export default AdminGroupDetailPage;