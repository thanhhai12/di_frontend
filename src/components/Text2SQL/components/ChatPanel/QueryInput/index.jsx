import React, { useState, useEffect, useRef } from "react";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
/**
 * QueryInput component renders a text area input for submitting questions.
 * Handles sending state, auto-focus, and keyboard shortcuts for submission.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {function} props.onSubmit - Callback function to handle question submission. Receives (question: string, userId: string).
 * @param {string} props.userId - The ID of the current user.
 * @returns {JSX.Element} The rendered QueryInput component.
 */
export default function QueryInput({ onSubmit, userId }) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    // auto focus the input when mounted
    textareaRef.current && textareaRef.current.focus();
  }, []);

  const handleSend = async () => {
    const trimmed = value.trim();
    console.log("Submitting question:", trimmed, "userId:", userId);
    if (!trimmed) return;
    setSending(true);
    try {
      await onSubmit(trimmed, userId);
      setValue("");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-gray-100 p-2 bg-white">
      <div className="flex gap-2 items-center">
        <InputTextarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about data (Enter to send)"
          rows={2}
          autoResize
          className="flex-1 resize-none rounded-md border px-4 text-base min-h-[44px] flex items-center"
          style={{ display: "flex", alignItems: "center" }}
        />
        <Button
          disabled={sending || !value.trim()}
          loading={sending}
          title="Send"
          onClick={handleSend}
          aria-label="Send"
          label="Send"
          icon="pi pi-send"
          iconPos="right"
        />
      </div>
    </div>
  );
}
