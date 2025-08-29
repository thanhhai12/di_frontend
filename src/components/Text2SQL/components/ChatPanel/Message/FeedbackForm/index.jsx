/**
 * Feedback component allows users to submit feedback as either positive or negative,
 * along with an optional comment.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {function} props.onSubmit - Callback function called when feedback is submitted.
 *   Receives an object with `is_positive` (boolean) and `comment` (string) properties.
 * @returns {JSX.Element} The rendered Feedback component.
 */
/**
 * FeedbackForm component
 */

import React, { useState, useEffect } from "react";
import useFeedback from "../../../../hooks/useFeedback";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

function FeedbackForm({ onSubmit, messageId, visible, onHide }) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(null); // "CORRECT_SQL" or "INCORRECT_SQL"
  const [correctedSQL, setCorrectedSQL] = useState("");
  const { fetchAll } = useFeedback(messageId);

  // Fetch existing feedback for this message using the hook
  useEffect(() => {
    if (!messageId) return;
    fetchAll().then((feedbacks) => {
      // Only use feedback for the current messageId
      const feedback = Array.isArray(feedbacks)
        ? feedbacks.find((fb) => String(fb.message) === String(messageId))
        : null;
      if (feedback) {
        setComment(feedback.comment || "");
        setRating(feedback.rating || null);
        setCorrectedSQL(feedback.corrected_sql || "");
      } else {
        setComment("");
        setRating(null);
        setCorrectedSQL("");
      }
    });
  }, [messageId, visible]);

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit({ rating, comment, correctedSQL, messageId });
    }
    if (onHide) onHide();
  };

  const footer = (
    <div>
      <Button
        label="Cancel"
        icon="pi pi-times"
        className="p-button-text"
        severity="danger"
        onClick={onHide}
      />
      <Button
        label="Submit"
        icon="pi pi-check"
        className="p-button-primary"
        onClick={handleSubmit}
        autoFocus
      />
    </div>
  );

  return (
    <Dialog
      header="Feedback"
      visible={visible}
      style={{ width: 400 }}
      footer={footer}
      onHide={onHide}
      modal
    >
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 mb-2">
          <Button
            type="button"
            label="Correct"
            icon="pi pi-check"
            className={`p-button-sm p-button-success${
              rating === "CORRECT_SQL"
                ? " p-button-primary "
                : " p-button-outlined"
            }`}
            onClick={() => setRating("CORRECT_SQL")}
          />
          <Button
            type="button"
            label="Incorrect"
            icon="pi pi-times"
            className={`p-button-sm p-button-danger${
              rating === "INCORRECT_SQL"
                ? " p-button-primary"
                : " p-button-outlined"
            }`}
            onClick={() => setRating("INCORRECT_SQL")}
          />
        </div>
        <InputTextarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          placeholder="Optional comment..."
          style={{ width: "100%" }}
        />
        {rating === "INCORRECT_SQL" && (
          <>
            <label className="font-medium mt-2">Corrected SQL (optional)</label>
            <InputTextarea
              value={correctedSQL}
              onChange={(e) => setCorrectedSQL(e.target.value)}
              rows={3}
              placeholder="Paste your corrected SQL here..."
              style={{ width: "100%" }}
            />
          </>
        )}
      </div>
    </Dialog>
  );
}

export default FeedbackForm;
