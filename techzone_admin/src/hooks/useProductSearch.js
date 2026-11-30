import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Không thể tải danh sách sản phẩm. Vui lòng thử lại.';
}

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await api.get('/products', {
          params: {
            q: (params.q || '').trim(),
            category: params.category,
            status: params.status,
            page: params.page,
            limit: 12,
          },
          signal: controller.signal,
        });
        if (cancelled) return;
        setData(response.data.data);
        setTotal(response.data.total);
      } catch (requestError) {
        if (cancelled || controller.signal.aborted) return;
        setError(getErrorMessage(requestError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, requestVersion]);

  return {
    data,
    total,
    loading,
    error,
    refetch: () => setRequestVersion((version) => version + 1),
  };
}
