/**
 * API for chat (Text2SQL query) endpoint
 * @module api/chatApi
 */

import axios from "axios";
import { getAuthHeaders, createApiUrl } from "@/services/core";

/**
 * Submit a natural language question and get SQL + result
 * @param {string} question
 * @param {string|number} [threadId]
 * @returns {Promise<{sql: string, result: Array}>}
 */
export const postQuery = async (question, threadId = null, userId = null) => {
  const payload = { question };
  if (threadId) payload.thread = threadId;
  if (userId) payload.user = userId;
  const response = await axios.post(
    createApiUrl("/api/text2sql/query/"),
    payload,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};
