import React from "react";
import { Button } from "primereact/button";
import ThreadItem from "./ThreadItem";
import InsetSpinner from "@/components/InsetSpinner";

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
  return (
    <div className="p-4 h-full overflow-y-auto relative">
      {loading && <InsetSpinner />}
      <div className="flex items-center justify-between mb-4 border-b py-2 border-gray-300">
        <h4 className="font-semibold text-base">Threads</h4>
        <Button
          label="New Thread"
          size="small"
          className="p-button-outlined"
          icon="pi pi-plus"
          onClick={() => onSelect && onSelect(null)}
        />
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
