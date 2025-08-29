/**
 * API for feedbacks endpoints
 * @module api/feedbacksApi
 */

import axios from "axios";
import { getAuthHeaders, createApiUrl } from "@/services/core";

/**
 * Fetch all feedbacks for a message
 * @param {string|number} messageId
 * @returns {Promise<Array>} List of feedbacks
 */
export const fetchFeedbacks = async (messageId) => {
  const response = await axios.get(
    createApiUrl(`/api/text2sql/feedbacks/?message=${messageId}`),
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

/**
 * Create a new feedback
 * @param {Object} data - Feedback data
 * @returns {Promise<Object>} Created feedback
 */
export const createFeedback = async (data) => {
  const response = await axios.post(
    createApiUrl("/api/text2sql/feedbacks/"),
    data,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

/**
 * Fetch a single feedback by ID
 * @param {string|number} id
 * @returns {Promise<Object>} Feedback object
 */
export const fetchFeedbackById = async (id) => {
  const response = await axios.get(
    createApiUrl(`/api/text2sql/feedbacks/${id}/`),
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

/**
 * Update an existing feedback
 * @param {string|number} id - Feedback ID
 * @param {Object} data - Feedback data to update
 * @returns {Promise<Object>} Updated feedback
 */
export const updateFeedback = async (id, data) => {
  const response = await axios.patch(
    createApiUrl(`/api/text2sql/feedbacks/${id}/`),
    data,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};


/**
 * Export all feedbacks for fine-tuning
 * @returns {Promise<Array>} List of feedback export objects
 */
export const exportFeedbacks = async () => {
  const response = await axios.get(
    createApiUrl("/api/text2sql/feedback/export/"),
    {
      headers: getAuthHeaders(),
      responseType: "json",
    }
  );
  return response.data;
};
