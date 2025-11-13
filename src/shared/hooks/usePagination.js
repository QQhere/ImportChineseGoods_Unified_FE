import { useState, useCallback } from 'react';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

/**
 * Custom hook for pagination logic
 * Centralizes pagination state management to reduce code duplication
 *
 * @param {number} initialPageSize - Initial page size (default from BUSINESS_RULES)
 * @returns {Object} Pagination state and handlers
 */
const usePagination = (initialPageSize = BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE) => {
  const [page, setPage] = useState(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  // Reset to first page when changing page size or filters
  const resetToFirstPage = useCallback(() => {
    setPage(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE);
  }, []);

  // Handle page change from Ant Design Table
  const handlePageChange = useCallback(
    (newPage, newPageSize) => {
      setPage(newPage);
      if (newPageSize && newPageSize !== pageSize) {
        setPageSize(newPageSize);
      }
    },
    [pageSize]
  );

  // Calculate start and end result numbers for display
  const startResult = (page - 1) * pageSize + 1;
  const endResult = Math.min(page * pageSize, total);

  return {
    // State
    page,
    pageSize,
    total,
    startResult,
    endResult,

    // Setters
    setPage,
    setPageSize,
    setTotal,

    // Handlers
    resetToFirstPage,
    handlePageChange,
  };
};

export default usePagination;
