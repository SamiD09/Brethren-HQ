import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

/**
 * Infinite-scroll pagination hook.
 * @param {string} url - API endpoint (query params appended automatically)
 * @param {object} options - { pageSize, params, enabled }
 */
export function usePaginatedFetch(url, { pageSize = 20, params = {}, enabled = true } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(1);
  const abortRef = useRef(false);

  const fetchPage = useCallback(
    async (page, append = false) => {
      if (abortRef.current) return;
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);
        setError('');

        const query = { page, page_size: pageSize, ...params };
        const res = await api.get(url, { params: query });
        const results = res.data.results || res.data;

        setItems((prev) => (append ? [...prev, ...results] : results));
        setHasMore(res.data.next != null || results.length >= pageSize);
        pageRef.current = page;
      } catch (err) {
        if (!abortRef.current) {
          setError(err.response?.data?.detail || 'Failed to load');
        }
      } finally {
        if (!abortRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [url, pageSize, JSON.stringify(params)]
  );

  useEffect(() => {
    abortRef.current = false;
    if (enabled) {
      pageRef.current = 1;
      fetchPage(1, false);
    }
    return () => {
      abortRef.current = true;
    };
  }, [fetchPage, enabled]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      fetchPage(pageRef.current + 1, true);
    }
  }, [fetchPage, loadingMore, hasMore, loading]);

  const refresh = useCallback(() => {
    pageRef.current = 1;
    fetchPage(1, false);
  }, [fetchPage]);

  return { items, loading, loadingMore, error, hasMore, loadMore, refresh };
}
