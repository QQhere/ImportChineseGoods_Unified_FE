import { useState, useEffect, useCallback } from 'react';
import { App } from 'antd';

export const useApi = (apiFunc, dependencies = [], options = {}) => {
  const { notification } = App.useApp();
  const {
    initialData = null,
    autoFetch = true,
    showError = true,
    errorMessage = 'Lỗi khi lấy dữ liệu',
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiFunc(...args);

      if (response.status === 200 || response.status === 201 || response.EC === 0) {
        setData(response);

        if (onSuccess) {
          onSuccess(response);
        }

        return response;
      } else {
        throw new Error(response?.message || response?.RM || 'API request failed');
      }
    } catch (err) {
      const errorObj = {
        message: err?.message || err?.RM || 'Unknown error',
        status: err?.status,
        data: err?.data,
        EC: err?.EC || -1,
      };

      setError(errorObj);

      if (showError) {
        notification.error({
          message: errorMessage,
          description: errorObj.message,
          duration: 5,
        });
      }

      if (onError) {
        onError(errorObj);
      }

      throw errorObj;
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    if (autoFetch) {
      execute();
    }
  }, [execute, autoFetch]);

  const refetch = useCallback(() => execute(), [execute]);

  return {
    data,
    loading,
    error,
    execute,
    refetch,
  };
};

export const usePaginatedApi = (apiFunc, dependencies = [], options = {}) => {
  const [page, setPage] = useState(options.initialPage || 1);
  const [pageSize, setPageSize] = useState(options.initialPageSize || 50);

  const apiResult = useApi(
    () => apiFunc(page, pageSize),
    [page, pageSize, ...dependencies],
    options
  );

  const goToPage = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const changePageSize = useCallback((newPageSize) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  return {
    ...apiResult,
    page,
    pageSize,
    goToPage,
    changePageSize,
  };
};
