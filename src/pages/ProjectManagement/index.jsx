import { Routes, Route } from "react-router-dom";
import { ProjectList, ProjectCreate, ProjectUpdate, ProjectDetail, ProjectPlatformsProvider } from "../../components/ProjectManagement";
import IntegrationStatus from "../IntegrationStatus";

const ProjectManagement = () => {
  return (
    <ProjectPlatformsProvider>
      <Routes>
        <Route path="/" element={<ProjectList />} />
        <Route path="/create" element={<ProjectCreate />} />
        <Route path="/:id" element={<ProjectDetail />} />
        <Route path="/:id/edit" element={<ProjectUpdate />} />
        <Route path="/integration-status" element={<IntegrationStatus />} />
      </Routes>
    </ProjectPlatformsProvider>
  );
};

export default ProjectManagement;
