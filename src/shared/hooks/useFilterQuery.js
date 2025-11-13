import { useState, useCallback } from 'react';
import dayjs from 'dayjs';

/**
 * Custom hook for filter and query state management
 * Handles date range filtering with automatic query string formatting
 *
 * @param {Object} initialFilter - Initial filter values
 * @returns {Object} Filter state and handlers
 */
const useFilterQuery = (initialFilter = {}) => {
  // Default date range: last 30 days
  const defaultDateRange = [dayjs().add(-30, 'd'), dayjs()];

  const [filter, setFilter] = useState({
    dateRange: defaultDateRange,
    search: '',
    ...initialFilter,
  });

  const [query, setQuery] = useState({
    dateRange: [
      defaultDateRange[0].format('YYYY-MM-DD 00:00:00'),
      defaultDateRange[1].format('YYYY-MM-DD 23:59:59'),
    ],
    search: '',
    ...initialFilter,
  });

  /**
   * Handle filter form submission
   * Converts filter values (with dayjs objects) to query strings
   */
  const handleFilter = useCallback((values) => {
    setFilter(values);

    // Convert filter to query format
    const newQuery = { ...values };

    // Format date range if present
    if (values.dateRange && Array.isArray(values.dateRange)) {
      newQuery.dateRange = [
        values.dateRange[0].format('YYYY-MM-DD 00:00:00'),
        values.dateRange[1].format('YYYY-MM-DD 23:59:59'),
      ];
    }

    setQuery(newQuery);
  }, []);

  /**
   * Reset filters to initial/default values
   */
  const resetFilter = useCallback(() => {
    const defaultFilter = {
      dateRange: defaultDateRange,
      search: '',
      ...initialFilter,
    };

    setFilter(defaultFilter);
    handleFilter(defaultFilter);
  }, [initialFilter, handleFilter]);

  return {
    // State
    filter,
    query,

    // Setters
    setFilter,
    setQuery,

    // Handlers
    handleFilter,
    resetFilter,
  };
};

export default useFilterQuery;
