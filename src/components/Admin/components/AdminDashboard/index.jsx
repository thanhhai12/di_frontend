import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Badge } from 'primereact/badge';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGroups: 0,
    activeUsers: 0,
    newUsersThisMonth: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [groupDistribution, setGroupDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      
      // Fetch users
      const usersResponse = await fetch(`${base_url}/api/admin/users/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Fetch groups
      const groupsResponse = await fetch(`${base_url}/api/admin/groups/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (usersResponse.ok && groupsResponse.ok) {
        const usersData = await usersResponse.json();
        const groupsData = await groupsResponse.json();
        
        const users = usersData.results || [];
        const groups = groupsData || [];
        
        // Calculate stats
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const newUsersThisMonth = users.filter(user => 
          new Date(user.date_joined) >= startOfMonth
        ).length;
        
        const activeUsers = users.filter(user => user.is_active).length;
        
        setStats({
          totalUsers: users.length,
          totalGroups: groups.length,
          activeUsers,
          newUsersThisMonth
        });
        
        // Recent users (last 5)
        const sortedUsers = users
          .sort((a, b) => new Date(b.date_joined) - new Date(a.date_joined))
          .slice(0, 5);
        setRecentUsers(sortedUsers);
        
        // Group distribution for chart
        const groupCounts = groups.map(group => ({
          label: group.name,
          value: group.users?.length || 0,
          color: getRandomColor()
        }));
        setGroupDistribution(groupCounts);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRandomColor = () => {
    const colors = [
      '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
      '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const pieChartData = {
    labels: groupDistribution.map(g => g.label),
    datasets: [
      {
        data: groupDistribution.map(g => g.value),
        backgroundColor: groupDistribution.map(g => g.color),
        hoverBackgroundColor: groupDistribution.map(g => g.color)
      }
    ]
  };

  const pieChartOptions = {
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    responsive: true,
    maintainAspectRatio: false
  };

  const userBodyTemplate = (rowData) => {
    return (
      <div className="flex items-center gap-3">
        <Avatar
          label={rowData.username?.charAt(0)?.toUpperCase()}
          className="bg-blue-600 text-white"
          size="normal"
        />
        <div>
          <div className="font-medium text-gray-900">{rowData.display_name || rowData.username}</div>
          <div className="text-sm text-gray-500">{rowData.email}</div>
        </div>
      </div>
    );
  };

  const dateBodyTemplate = (rowData) => {
    return new Date(rowData.date_joined).toLocaleDateString();
  };

  const statusBodyTemplate = (rowData) => {
    return (
      <Tag
        value={rowData.is_active ? 'Active' : 'Inactive'}
        severity={rowData.is_active ? 'success' : 'danger'}
      />
    );
  };

  const StatCard = ({ title, value, icon, color, subtext }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-sm font-medium text-gray-600">{title}</div>
          {subtext && (
            <div className="text-xs text-gray-500 mt-1">{subtext}</div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          <i className={`${icon} text-white text-xl`}></i>
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-64">
          <i className="pi pi-spinner pi-spin text-3xl text-blue-600"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your system's users and groups</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon="pi pi-users"
          color="bg-blue-600"
          subtext={`${stats.activeUsers} active`}
        />
        <StatCard
          title="User Groups"
          value={stats.totalGroups}
          icon="pi pi-sitemap"
          color="bg-green-600"
        />
        <StatCard
          title="New This Month"
          value={stats.newUsersThisMonth}
          icon="pi pi-user-plus"
          color="bg-purple-600"
        />
        <StatCard
          title="Active Users"
          value={stats.activeUsers}
          icon="pi pi-check-circle"
          color="bg-emerald-600"
          subtext={`${((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}% active`}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Users */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
              <Button
                label="View All"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/admin/users')}
              />
            </div>
            <DataTable
              value={recentUsers}
              className="w-full"
              showGridlines={false}
              emptyMessage="No recent users found."
            >
              <Column
                field="user"
                header="User"
                body={userBodyTemplate}
                style={{ width: '50%' }}
              />
              <Column
                field="date_joined"
                header="Joined"
                body={dateBodyTemplate}
                style={{ width: '25%' }}
              />
              <Column
                field="is_active"
                header="Status"
                body={statusBodyTemplate}
                style={{ width: '25%' }}
              />
            </DataTable>
          </Card>
        </div>

        {/* Group Distribution Chart */}
        <div>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Group Distribution</h3>
              <Button
                label="Manage"
                className="p-button-text p-button-sm"
                onClick={() => navigate('/admin/groups')}
              />
            </div>
            {groupDistribution.length > 0 ? (
              <div style={{ height: '300px' }}>
                <Chart type="pie" data={pieChartData} options={pieChartOptions} />
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <i className="pi pi-chart-pie text-3xl mb-2"></i>
                <p>No group data available</p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            label="Invite New User"
            icon="pi pi-user-plus"
            className="p-button-outlined justify-start p-3"
            onClick={() => navigate('/admin/users')}
          />
          <Button
            label="Create Group"
            icon="pi pi-plus"
            className="p-button-outlined justify-start p-3"
            onClick={() => navigate('/admin/groups')}
          />
          <Button
            label="Manage Permissions"
            icon="pi pi-shield"
            className="p-button-outlined justify-start p-3"
            onClick={() => navigate('/admin/roles')}
          />
        </div>
      </Card>
    </div>
  );
}

export default AdminDashboard;
