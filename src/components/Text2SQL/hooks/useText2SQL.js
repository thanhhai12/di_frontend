/**
 * useText2SQL - handles submitting a question and returning SQL/results
 */
import { useState } from 'react';
import { postQuery } from '../api';

/**
 * @returns {{sql: string, result: Array, loading: boolean, error: any, ask: Function}}
 */
export default function useText2SQL() {
  const [sql, setSql] = useState('');
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ask = async (question, threadId = null, userId = null) => {
    setLoading(true);
    try {
      const res = await postQuery(question, threadId, userId);
      setSql(res.sql || '');
      setResult(res.result || []);
      setError(null);
      return res;
    } catch (e) {
      setError(e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { sql, result, loading, error, ask };
}
