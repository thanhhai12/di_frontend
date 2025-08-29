/**
 * useFeedback hook
 */
import { useState } from "react";
import {
  createFeedback,
  fetchFeedbacks,
  updateFeedback,
  exportFeedbacks,
} from "../api";

export default function useFeedback(messageId) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Send feedback: if feedback exists for this message, update it; else, create new
   * @param {Object} payload - { rating, comment, message, user }
   */
  const send = async (payload) => {
    setLoading(true);
    try {
      // Check for existing feedback
      const existing = await fetchFeedbacks(payload.message);
      const feedbacks =
        existing && existing.results ? existing.results : existing;
      if (Array.isArray(feedbacks) && feedbacks.length > 0) {
        // Update existing feedback
        const id = feedbacks[0].id;
        // Only send updatable fields (not message/user)
        const updatePayload = {
          rating: payload.rating,
          comment: payload.comment,
        };
        const res = await updateFeedback(id, updatePayload);
        setError(null);
        return res;
      } else {
        // Create new feedback
        const res = await createFeedback(payload);
        setError(null);
        return res;
      }
    } catch (e) {
      setError(e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const fetchAll = async () => {
    if (!messageId) return [];
    const res = await fetchFeedbacks(messageId);
    const payload = res && res.results ? res.results : res;
    return Array.isArray(payload) ? payload : [];
  };

  const exportAll = async () => {
    setLoading(true);
    try {
      const res = await exportFeedbacks();
      setError(null);
      return res;
    } catch (e) {
      setError(e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, send, fetchAll, exportAll };
}
