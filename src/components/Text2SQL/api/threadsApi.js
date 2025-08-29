/**
 * API for threads endpoints
 * @module api/threadsApi
 */

import axios from "axios";
import { getAuthHeaders, createApiUrl } from "@/services/core";

/**
 * Fetch all threads
 * @returns {Promise<Array>} List of threads
 */
export const fetchThreads = async () => {
  const response = await axios.get(createApiUrl("/api/text2sql/threads/"), {
    headers: getAuthHeaders(),
  });
  return response.data;
};

/**
 * Create a new thread
 * @param {Object} data - Thread data
 * @returns {Promise<Object>} Created thread
 */
export const createThread = async (data) => {
  const response = await axios.post(
    createApiUrl("/api/text2sql/threads/"),
    data,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const updateThread = async (id, data, method = 'PATCH') => {
  // Use PATCH by default, fallback to PUT if explicitly requested
  const httpMethod = method === 'PUT' ? axios.put : axios.patch;
  const response = await httpMethod(
    createApiUrl(`/api/text2sql/threads/${id}/`),
    data,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const deleteThread = async (id) => {
  const response = await axios.delete(
    createApiUrl(`/api/text2sql/threads/${id}/`),
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

/**
 * Fetch a single thread by ID
 * @param {string|number} id
 * @returns {Promise<Object>} Thread object
 */
export const fetchThreadById = async (id) => {
  const response = await axios.get(
    createApiUrl(`/api/text2sql/threads/${id}/`),
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};
