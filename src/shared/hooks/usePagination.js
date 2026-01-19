import { useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const usePagination = (initialPageSize = BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE, options = {}) => {
  // syncWithUrl: false when using together with useFilterQuery (it handles URL)
  const { syncWithUrl = false } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  // Store setSearchParams in ref to avoid stale closure
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;

  // Get initial values from URL
  const getInitialPage = () => {
    const urlPage = searchParams.get('page');
    return urlPage ? parseInt(urlPage, 10) : BUSINESS_RULES.PAGINATION.DEFAULT_PAGE;
  };

  const getInitialPageSize = () => {
    const urlPageSize = searchParams.get('pageSize');
    return urlPageSize ? parseInt(urlPageSize, 10) : initialPageSize;
  };

  const [page, setPageState] = useState(getInitialPage);
  const [pageSize, setPageSizeState] = useState(getInitialPageSize);
  const [total, setTotal] = useState(0);

  // Update URL with current pagination - only if syncWithUrl is true
  // When used with useFilterQuery, this should be false and useFilterQuery handles URL
  const updateUrl = useCallback(
    (newPage, newPageSize) => {
      if (!syncWithUrl) return;

      // Get current params and only update pagination
      const currentParams = new URLSearchParams(window.location.search);

      if (newPage > 1) {
        currentParams.set('page', newPage.toString());
      } else {
        currentParams.delete('page');
      }

      if (newPageSize && newPageSize !== initialPageSize) {
        currentParams.set('pageSize', newPageSize.toString());
      } else {
        currentParams.delete('pageSize');
      }

      setSearchParamsRef.current(currentParams, { replace: true });
    },
    [syncWithUrl, initialPageSize]
  );

  const setPage = useCallback(
    (newPage) => {
      setPageState(newPage);
      updateUrl(newPage, pageSize);
    },
    [pageSize, updateUrl]
  );

  const setPageSize = useCallback(
    (newPageSize) => {
      setPageSizeState(newPageSize);
      updateUrl(page, newPageSize);
    },
    [page, updateUrl]
  );

  // Reset to first page - only updates state, not URL
  // URL will be updated by useFilterQuery when filter changes
  const resetToFirstPage = useCallback(() => {
    setPageState(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE);
    // Don't update URL here - let useFilterQuery handle it
  }, []);

  const handlePageChange = useCallback(
    (newPage, newPageSize) => {
      setPageState(newPage);
      if (newPageSize && newPageSize !== pageSize) {
        setPageSizeState(newPageSize);
        updateUrl(newPage, newPageSize);
      } else {
        updateUrl(newPage, pageSize);
      }
    },
    [pageSize, updateUrl]
  );

  const startResult = total > 0 ? (page - 1) * pageSize + 1 : 0;
  const endResult = Math.min(page * pageSize, total);

  return {
    page,
    pageSize,
    total,
    startResult,
    endResult,
    setPage,
    setPageSize,
    setTotal,
    resetToFirstPage,
    handlePageChange,
  };
};

export default usePagination;
