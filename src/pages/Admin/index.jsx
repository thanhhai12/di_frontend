import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from '../../components/Admin/components/AdminDashboard';
import UserList from '../../components/Admin/components/UserList';
import GroupManagement from '../../components/Admin/components/GroupManagement';

function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-6 px-6">
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/users" element={<UserList />} />
        <Route path="/groups" element={<GroupManagement />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}

export default AdminPage;