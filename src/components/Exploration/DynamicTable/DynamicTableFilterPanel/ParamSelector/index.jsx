import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

function RowControls({ index, row, paramKeyOptions, onChangeRow, onRemoveRow }) {
  const conditions = [
    { label: "exactly", value: "exactly" },
    { label: "does not equal", value: "not_exactly" },
    { label: "begins with", value: "begins" },
    { label: "does not begin with", value: "not_begins" },
    { label: "ends with", value: "ends" },
    { label: "does not end with", value: "not_ends" },
    { label: "contains", value: "contains" },
    { label: "does not contain", value: "not_contains" },
  ];

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      {/* Param key (Events-like picker) */}
      <div style={{ width: "100%", maxWidth: 300 }}>
        <SingleSelectPicker
          options={paramKeyOptions}
          value={row.key}
          onChange={(v) => onChangeRow(index, { ...row, key: v })}
          placeholder="Parameter key"
          minWidth={220}
          maxWidth={300}
          panelMin={260}
          panelMax={380}
          dropdownZIndex={100000}
        />
      </div>

      {/* Condition */}
      <select
        className="border rounded-md px-2 py-2 text-sm text-gray-800 bg-white"
        value={row.cond}
        onChange={(e) => onChangeRow(index, { ...row, cond: e.target.value })}
      >
        {conditions.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>

      {/* Value */}
      <input
        className="border rounded-md px-2 py-2 text-sm flex-1 min-w-[160px]"
        placeholder="Value..."
        value={row.value}
        onChange={(e) => onChangeRow(index, { ...row, value: e.target.value })}
      />

      <button
        type="button"
        className="text-red-600 text-sm px-2 py-2 hover:underline"
        onClick={() => onRemoveRow(index)}
        aria-label="Remove filter"
        title="Remove filter"
      >
        Remove
      </button>
    </div>
  );
}

function DTParamSelector({
  selectedMetric = "",
  selectedParams = "",
  projectId, // hiện chưa cần dùng ở bản này, giữ để tương thích props
  callbackUpdate,
}) {
  // ===== Styles gọn gàng, đồng bộ với EventsCheckboxPicker
  const style = (
    <style>{`
      .eps-section { border-radius: 12px; background: #f9fafb; padding: 16px; }
      .eps-title { font-weight: 600; color: #111827; }
      .eps-sub { font-size: 12px; color: #6b7280; }
      .eps-actions { display: flex; gap: 8px; justify-content: flex-end; }
      .eps-btn { border-radius: 8px; height: 36px; padding: 0 12px; font-size: 14px; }
      .eps-btn--primary { background: #2563eb; color: white; border: 1px solid #1d4ed8; }
      .eps-btn--ghost { background: white; color: #374151; border: 1px solid #d1d5db; }
      .eps-list { border: 1px solid #e5e7eb; border-radius: 12px; padding: 12px; background: white; }
      .eps-row + .eps-row { margin-top: 10px; }
    `}</style>
  );

  // ===== Lấy dữ liệu từ store
  const filters = useSelector((state) => state.filter.filters) || {};

  // ===== Event options (Default/Custom) — giống EventsCheckboxPicker
  const eventOptions = useMemo(() => {
    const defaults =
      (filters.event_metric || []).map((i) => ({
        label: i.event_name,
        value: String(i.event_id),
        group: "Default Events",
      })) || [];
    const customs =
      (filters.custom_metric || []).map((i) => ({
        label: i.metric_name,
        value: String(i.metric_id),
        group: "Custom Events",
      })) || [];
    return [...defaults, ...customs];
  }, [filters]);

  // ===== State cho event
  const [eventId, setEventId] = useState(String(selectedMetric || ""));
  useEffect(() => {
    setEventId(String(selectedMetric || ""));
  }, [selectedMetric]);

  // ===== Param keys cho event (ưu tiên theo event; nếu store không có event_id thì lấy tất cả)
  const allEventParams = filters.event_params || [];
  const paramKeysForEvent = useMemo(() => {
    const hasEventId = allEventParams.some((p) => p.event_id != null);
    const source = hasEventId
      ? allEventParams.filter((p) => String(p.event_id) === String(eventId))
      : allEventParams;
    const keys = Array.from(
      new Set(
        (source || [])
          .map((p) => p.event_params_key)
          .filter((k) => typeof k === "string" && k.length > 0)
      )
    ).sort((a, b) => a.localeCompare(b));
    return keys;
  }, [allEventParams, eventId]);

  const paramKeyOptions = useMemo(
    () => paramKeysForEvent.map((k) => ({ label: k, value: k, group: "Parameters" })),
    [paramKeysForEvent]
  );

  // ===== Parse selectedParams -> rows
  const parseRows = useCallback((s) => {
    return String(s || "")
      .split(";")
      .filter(Boolean)
      .map((chunk) => {
        const parts = chunk.split(":");
        const key = parts[0] || "";
        const cond = parts[1] || "exactly";
        const value = parts.slice(2).join(":") || ""; // giữ an toàn nếu value có dấu ":"
        return { key, cond, value };
      });
  }, []);

  const [rows, setRows] = useState(() => parseRows(selectedParams));

  useEffect(() => {
    setRows(parseRows(selectedParams));
  }, [selectedParams, parseRows]);

  // ===== Helpers rows
  const onAddRow = () => {
    setRows((prev) => [...prev, { key: "", cond: "exactly", value: "" }]);
  };

  const onChangeRow = (idx, next) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? next : r)));
  };

  const onRemoveRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const paramCsv = useMemo(
    () =>
      rows
        .filter((r) => r.key && r.cond)
        .map((r) => `${r.key}:${r.cond}:${r.value ?? ""}`)
        .join(";"),
    [rows]
  );

  // ===== Save
  const onSave = () => {
    callbackUpdate?.({
      event: eventId || "",
      event_param: paramCsv,
    });
  };

  return (
    <div className="space-y-6">
      {style}

      {/* Select Event */}
      <div className="eps-section">
        <div className="eps-title flex items-center gap-2 mb-3">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-blue-50 text-blue-600">
            <i className="pi pi-database text-sm" />
          </span>
          Select Event
        </div>

        <div style={{ width: "100%", maxWidth: 300 }}>
          <SingleSelectPicker
            options={eventOptions}
            value={eventId}
            onChange={setEventId}
            placeholder="Search..."
            minWidth={260}
            maxWidth={300}
            panelMin={300}
            panelMax={420}
            dropdownZIndex={100000}
          />
        </div>

        <div className="eps-sub mt-2">
          Pick the event you want to analyze. You can add parameter filters below.
        </div>
      </div>

      {/* Parameter Filters */}
      <div className="eps-section">
        <div className="eps-title flex items-center gap-2 mb-3">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-emerald-50 text-emerald-600">
            <i className="pi pi-filter text-sm" />
          </span>
          Parameter Filters
        </div>

        <div className="eps-list">
          {rows.length === 0 ? (
            <div className="text-sm text-gray-500">
              No parameter filters yet. Click <b>Add Parameter Filter</b> to start.
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map((row, idx) => (
                <div className="eps-row" key={`row-${idx}`}>
                  <RowControls
                    index={idx}
                    row={row}
                    paramKeyOptions={paramKeyOptions}
                    onChangeRow={onChangeRow}
                    onRemoveRow={onRemoveRow}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3">
          <button
            type="button"
            className="eps-btn eps-btn--ghost"
            onClick={onAddRow}
          >
            + Add Parameter Filter
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="eps-actions">
        <button
          type="button"
          className="eps-btn eps-btn--ghost"
          onClick={() => {
            // clear all
            setRows([]);
          }}
        >
          Clear
        </button>
        <button
          type="button"
          className="eps-btn eps-btn--primary"
          onClick={onSave}
          disabled={!eventId}
          title={!eventId ? "Please select an event first" : "Save Configuration"}
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
}

export default DTParamSelector;
