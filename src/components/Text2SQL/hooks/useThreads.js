/**
 * Hooks to manage Threads
 * @module hooks/useThreads
 */
import { useState, useEffect } from "react";
import {
  fetchThreads,
  createThread,
  fetchThreadById,
  deleteThread,
  updateThread,
} from "../api";

/**
 * Manage thread list and active selection
 * @returns {{threads: Array, loading: boolean, error: any, refresh: Function, create: Function, selectById: Function}}
 */
export default function useThreads() {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchThreads();
      // API may return a paginated object {count, next, previous, results: []}
      const payload = res && res.results ? res.results : res;
      setThreads(Array.isArray(payload) ? payload : []);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (payload) => {
    const created = await createThread(payload);
    // optimistic refresh
    await load();
    return created;
  };

  const selectById = async (id) => {
    if (!id) return null;
    const t = await fetchThreadById(id);
    return t;
  };

  // Remove (delete) a thread by id and refresh list
  const remove = async (id) => {
    await deleteThread(id);
    await load();
  };

  // Update a thread (PATCH by default)
  const update = async (id, payload, method = 'PATCH') => {
    // Always use PATCH for thread updates
    await updateThread(id, payload, method);
    await load();
  };

  return { threads, loading, error, refresh: load, create, selectById, remove, update };
}
