/**
 * API for messages endpoints
 * @module api/messagesApi
 */

import axios from 'axios';
import { getAuthHeaders, createApiUrl } from '@/services/core';

/**
 * Fetch all messages for a thread
 * @param {string|number} threadId
 * @returns {Promise<Array>} List of messages
 */
// Support optional pageUrl for pagination
export const fetchMessages = async (threadId, pageUrl = null) => {
  const url = pageUrl
    ? pageUrl
    : createApiUrl(`/api/text2sql/messages/?thread=${threadId}`);
  const response = await axios.get(url, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

/**
 * Create a new message
 * @param {Object} data - Message data
 * @returns {Promise<Object>} Created message
 */
export const createMessage = async (data) => {
  const response = await axios.post(createApiUrl('/api/text2sql/messages/'), data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

/**
 * Fetch a single message by ID
 * @param {string|number} id
 * @returns {Promise<Object>} Message object
 */
export const fetchMessageById = async (id) => {
  const response = await axios.get(createApiUrl(`/api/text2sql/messages/${id}/`), {
    headers: getAuthHeaders(),
  });
  return response.data;
};
