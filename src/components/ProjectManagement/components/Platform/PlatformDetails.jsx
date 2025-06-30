import React from "react";
import PropTypes from "prop-types";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import PlatformBadge from "./PlatformBadge";

const PlatformDetails = ({ platforms, emptyMessage, className = "" }) => {
  // If there are no platforms or all platforms are null, show a message
  if (!platforms || platforms.length === 0 || platforms.every((p) => p.platform === null)) {
    return (
      <Card
        title="No platforms configured"
        icon={
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        }
        className="bg-yellow-50 border-yellow-200"
      >
        <p className="text-sm text-yellow-700">
          {emptyMessage ||
            'This project has no platforms configured. Click the "Add Platform" button to configure a platform.'}
        </p>
      </Card>
    );
  }

  const validPlatforms = platforms.filter((p) => p.platform);

  const platformBodyTemplate = (rowData) => <PlatformBadge platform={rowData.platform} size="small" />;

  const bundleIdBodyTemplate = (rowData) => <span>{rowData.app_bundle_id || "-"}</span>;

  const bundleIdV2BodyTemplate = (rowData) => <span>{rowData.app_bundle_id_v2 || "-"}</span>;

  const appNameBodyTemplate = (rowData) => <span>{rowData.app_name || "-"}</span>;

  const firebaseIdBodyTemplate = (rowData) => <span>{rowData.firebase_app_id || "-"}</span>;

  return (
    <div className={`mt-4 ${className}`}>
      <DataTable
        value={validPlatforms}
        size="small"
        stripedRows
        emptyMessage="No platforms configured"
        className="p-datatable-sm"
        headerStyle={{ fontSize: "0.75rem", fontWeight: 600 }}
      >
        <Column
          field="platform"
          header="Platform"
          body={platformBodyTemplate}
          style={{ width: "120px" }}
          headerStyle={{ fontSize: "0.75rem" }}
        />
        <Column
          field="app_name"
          header="App Name"
          body={appNameBodyTemplate}
          sortable
          headerStyle={{ fontSize: "0.75rem" }}
        />
        <Column
          field="app_full_name"
          header="App Full Name"
          sortable
          className="font-medium"
          headerStyle={{ fontSize: "0.75rem" }}
        />
        <Column field="app_id" header="App ID" sortable headerStyle={{ fontSize: "0.75rem" }} />
        <Column
          field="app_bundle_id"
          header="Bundle ID"
          body={bundleIdBodyTemplate}
          headerStyle={{ fontSize: "0.75rem" }}
          bodyStyle={{ fontSize: "0.75rem" }}
        />
        <Column
          field="app_bundle_id_v2"
          header="Bundle ID V2"
          body={bundleIdV2BodyTemplate}
          headerStyle={{ fontSize: "0.75rem" }}
          bodyStyle={{ fontSize: "0.75rem" }}
        />
        <Column
          field="firebase_app_id"
          header="Firebase App ID"
          body={firebaseIdBodyTemplate}
          headerStyle={{ fontSize: "0.75rem" }}
        />
      </DataTable>
    </div>
  );
};

PlatformDetails.propTypes = {
  platforms: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number,
      platform: PropTypes.string,
      app_full_name: PropTypes.string,
      app_id: PropTypes.string,
      app_bundle_id: PropTypes.string,
      app_bundle_id_v2: PropTypes.string,
      firebase_app_id: PropTypes.string,
      app_name: PropTypes.string,
    })
  ).isRequired,
  emptyMessage: PropTypes.string,
  className: PropTypes.string,
};

export default PlatformDetails;
