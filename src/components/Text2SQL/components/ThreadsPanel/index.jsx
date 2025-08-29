import React from "react";
import { Button } from "primereact/button";
import ThreadItem from "./ThreadItem";
import InsetSpinner from "@/components/InsetSpinner";
import useFeedback from "../../hooks/useFeedback";

/**
 * ThreadsPanel component
 */
export default function ThreadsPanel({
  threads = [],
  selectedThreadId = null,
  onSelect,
  onEdit,
  onDelete,
  editingThreadId,
  editingTitle,
  setEditingTitle,
  onEditSave,
  onEditCancel,
  loading = false,
}) {
  const { exportAll } = useFeedback();

  // Handler to export and download feedbacks as JSONL
  const handleExportFeedbacks = async () => {
    try {
      const data = await exportAll();
      if (!data || !Array.isArray(data)) return;
      const jsonl = data.map((item) => JSON.stringify(item)).join("\n");
      const blob = new Blob([jsonl], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "feedback_export.jsonl";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      // Optionally handle error (e.g., show toast)
      console.error("Failed to export feedbacks", e);
    }
  };

  return (
    <div className="p-4 h-full overflow-y-auto relative">
      {loading && <InsetSpinner />}
      <div className="flex items-center justify-between mb-4 border-b py-2 border-gray-300">
        <h4 className="font-semibold text-base">Threads</h4>
        <div className="flex flex-row gap-2">
          <Button
            label="New"
            size="small"
            className="p-button-outlined"
            icon="pi pi-plus"
            onClick={() => onSelect && onSelect(null)}
          />
          <Button
            label="Export feedbacks"
            size="small"
            className="p-button-outlined"
            icon="pi pi-download"
            onClick={handleExportFeedbacks}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {threads.length === 0 && (
          <div className="text-gray-500 text-base italic">
            No threads yet — click New to start.
          </div>
        )}

        {threads.map((t) => (
          <ThreadItem
            key={t.id}
            thread={t}
            selected={String(t.id) === String(selectedThreadId)}
            onSelect={() => onSelect && onSelect(t)}
            onEdit={onEdit}
            onDelete={onDelete}
            editingThreadId={editingThreadId}
            editingTitle={editingTitle}
            setEditingTitle={setEditingTitle}
            onEditSave={onEditSave}
            onEditCancel={onEditCancel}
          />
        ))}
      </div>
    </div>
  );
}
