import { Routes, Route } from "react-router-dom";
import {
  ProjectListTable,
  ProjectCreateForm,
  ProjectUpdateForm,
  ProjectDetail,
  ProjectPlatformsProvider,
} from "../../components/ProjectManagement";
import IntegrationStatusPage from "../IntegrationStatus";

const ProjectManagement = () => {
  return (
    <ProjectPlatformsProvider>
      <Routes>
        <Route path="/" element={<ProjectListTable />} />
        <Route path="/create" element={<ProjectCreateForm />} />
        <Route path="/:id" element={<ProjectDetail />} />
        <Route path="/:id/edit" element={<ProjectUpdateForm />} />
        <Route path="/integration-status" element={<IntegrationStatusPage />} />
      </Routes>
    </ProjectPlatformsProvider>
  );
};

export default ProjectManagement;
