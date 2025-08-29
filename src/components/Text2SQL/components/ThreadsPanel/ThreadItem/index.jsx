/**
 * ThreadItem component
 * @module components/ThreadItem
 * @param {object} props
 * @param {object} props.thread - Thread object
 * @param {boolean} props.selected - Is this thread selected?
 * @param {function} props.onSelect - Callback when thread is selected
 * @param {function} props.onEdit - Callback to edit thread title
 * @param {function} props.onDelete - Callback to delete thread
 */
import React from "react";
import { Button } from "primereact/button";

export default function ThreadItem({
  thread,
  selected,
  onSelect,
  onEdit,
  onDelete,
  editingThreadId,
  editingTitle,
  setEditingTitle,
  onEditSave,
  onEditCancel,
}) {
  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete && onDelete(thread);
  };

  const isEditing = editingThreadId === thread.id;

  return (
    <div
      className={`p-2 cursor-pointer rounded-lg ${
        selected ? "bg-blue-50" : "bg-gray-50"
      }`}
      onClick={() => onSelect && onSelect(thread)}
    >
      <div className="flex items-center justify-between">
        <div className="font-base text-slate-900 truncate" title={thread.title}>
          {isEditing ? (
            <input
              type="text"
              className="p-inputtext p-component w-full"
              value={editingTitle}
              autoFocus
              onChange={(e) => setEditingTitle(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter") onEditSave(thread);
                if (e.key === "Escape") onEditCancel();
              }}
              onBlur={() => onEditSave(thread)}
              style={{ minWidth: 0, maxWidth: 180 }}
            />
          ) : (
            thread.title || "Untitled"
          )}
        </div>
        <div className="flex gap-1">
          {isEditing ? (
            <Button
              icon="pi pi-check"
              className="p-button-text p-button-sm"
              tooltip="Save thread name"
              onClick={(e) => {
                e.stopPropagation();
                onEditSave(thread);
              }}
            />
          ) : (
            <Button
              icon="pi pi-pencil"
              className="p-button-text p-button-sm"
              tooltip="Edit thread name"
              onClick={(e) => {
                e.stopPropagation();
                onEdit && onEdit(thread);
              }}
            />
          )}
          <Button
            icon="pi pi-trash"
            className="p-button-text p-button-sm"
            tooltip="Delete thread"
            severity="danger"
            onClick={handleDeleteClick}
          />
        </div>
      </div>
    </div>
  );
}
