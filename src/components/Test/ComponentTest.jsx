import React from 'react';
import { PageHeader, PageContainer, ContentCard } from '../Common/Layout';
import ReusableDataTable from '../Common/ReusableDataTable';
import { useApi } from '../../hooks/useApi';

/**
 * Test component to verify all reusable components work properly
 */
const ComponentTest = () => {
  // Test data for table
  const testData = [
    { id: 1, name: 'Test Item 1', status: 'Active', createdAt: '2024-01-01' },
    { id: 2, name: 'Test Item 2', status: 'Inactive', createdAt: '2024-01-02' },
    { id: 3, name: 'Test Item 3', status: 'Active', createdAt: '2024-01-03' },
  ];

  // Test columns for table
  const columns = [
    { field: 'id', header: 'ID', sortable: true },
    { field: 'name', header: 'Name', sortable: true },
    { field: 'status', header: 'Status', sortable: true },
    { field: 'createdAt', header: 'Created At', sortable: true },
  ];

  // Test actions for table
  const actions = [
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      onClick: (rowData) => console.log('Edit:', rowData),
    },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      severity: 'danger',
      onClick: (rowData) => console.log('Delete:', rowData),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Component Test"
        subtitle="Testing all reusable components"
        actions={[
          {
            label: 'Test Action',
            icon: 'pi pi-plus',
            onClick: () => console.log('Test action clicked'),
          },
        ]}
      />

      <ContentCard title="Test Data Table" className="mb-4">
        <ReusableDataTable
          data={testData}
          columns={columns}
          actions={actions}
          paginator={true}
          rows={10}
          globalFilterFields={['name', 'status']}
          exportable={true}
          selectable={true}
        />
      </ContentCard>
    </PageContainer>
  );
};

export default ComponentTest;
