import { useState, useCallback } from 'react';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const usePagination = (initialPageSize = BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE) => {
  const [page, setPage] = useState(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  const resetToFirstPage = useCallback(() => {
    setPage(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE);
  }, []);

  const handlePageChange = useCallback(
    (newPage, newPageSize) => {
      setPage(newPage);
      if (newPageSize && newPageSize !== pageSize) {
        setPageSize(newPageSize);
      }
    },
    [pageSize]
  );

  const startResult = (page - 1) * pageSize + 1;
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
