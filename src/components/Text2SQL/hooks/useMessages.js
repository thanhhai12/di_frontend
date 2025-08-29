/**
 * useMessages hook
 */
import { useState, useEffect } from 'react';
import { fetchMessages, createMessage } from '../api';

/**
 * Manage messages for a thread
 * @param {string|number} threadId
 */
export default function useMessages(threadId) {
  const [messages, setMessages] = useState([]);
  const [next, setNext] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load messages, optionally from a next/prev page URL, and optionally append
  const load = async (pageUrl = null, append = false) => {
    if (!threadId && !pageUrl) return;
    setLoading(true);
    try {
      const res = await fetchMessages(threadId, pageUrl);
      const payload = res && res.results ? res.results : res;
      setMessages((prev) =>
        append ? [...prev, ...payload] : Array.isArray(payload) ? payload : []
      );
      setNext(res.next || null);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  // Load next page and append
  const loadMore = () => {
    if (next) load(next, true);
  };

  // Optimistic add: add a message to the local state
  const optimisticAdd = (msg) => {
    setMessages((prev) => [...prev, msg]);
  };

  // Optimistic update: update a message by localId
  const optimisticUpdate = (localId, patch) => {
    setMessages((prev) =>
      prev.map((m) => (m.localId === localId ? { ...m, ...patch } : m))
    );
  };

  const create = async (payload) => {
    const created = await createMessage(payload);
    await load();
    return created;
  };

  return { 
    messages, 
    setMessages, // Expose setMessages for direct state manipulation
    loading, 
    error, 
    next, 
    loadMore, 
    refresh: load, 
    create, 
    optimisticAdd, 
    optimisticUpdate 
  };
}
