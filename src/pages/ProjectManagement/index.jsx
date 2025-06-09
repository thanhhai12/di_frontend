import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProjectList, ProjectCreate, ProjectUpdate, ProjectDetail } from '../../components/GameList';

const ProjectManagement = () => {
  return (
    <Routes>
      <Route path="/" element={<ProjectList />} />
      <Route path="/create" element={<ProjectCreate />} />
      <Route path="/:id" element={<ProjectDetail />} />
      <Route path="/:id/edit" element={<ProjectUpdate />} />
    </Routes>
  );
};

export default ProjectManagement; 