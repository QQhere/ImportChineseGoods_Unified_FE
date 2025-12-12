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

  // Lấy dateRange từ initialFilter hoặc dùng default
  const initialDateRange = initialFilter.dateRange || defaultDateRange;

  const [filter, setFilter] = useState({
    dateRange: defaultDateRange,
    search: '',
    ...initialFilter,
  });

  // Format dateRange cho query (dùng cho API)
  const formatDateRangeForQuery = (dateRange) => {
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      return [
        dayjs(dateRange[0]).format('YYYY-MM-DD 00:00:00'),
        dayjs(dateRange[1]).format('YYYY-MM-DD 23:59:59'),
      ];
    }
    return [
      defaultDateRange[0].format('YYYY-MM-DD 00:00:00'),
      defaultDateRange[1].format('YYYY-MM-DD 23:59:59'),
    ];
  };

  // Tạo initial query với dateRange đã format
  // Loại bỏ giá trị 'all' và empty string
  const createInitialQuery = () => {
    const { dateRange, ...restInitialFilter } = initialFilter;
    const query = {
      dateRange: formatDateRangeForQuery(initialDateRange),
    };

    // Add other filters, excluding 'all' and empty values
    Object.entries(restInitialFilter).forEach(([key, value]) => {
      if (value !== 'all' && value !== '') {
        query[key] = value;
      }
    });

    return query;
  };

  const [query, setQuery] = useState(createInitialQuery);

  /**
   * Handle filter form submission
   * Converts filter values (with dayjs objects) to query strings
   * Removes 'all' values from query (they should not be sent to API)
   */
  const handleFilter = useCallback((values) => {
    setFilter(values);

    // Convert filter to query format
    const newQuery = {};

    // Process each field
    Object.entries(values).forEach(([key, value]) => {
      // Skip 'all' values - they mean "no filter"
      if (value === 'all') return;

      // Skip empty strings
      if (value === '') return;

      // Format date range if present
      if (key === 'dateRange' && Array.isArray(value) && value.length === 2) {
        newQuery.dateRange = [
          value[0].format('YYYY-MM-DD 00:00:00'),
          value[1].format('YYYY-MM-DD 23:59:59'),
        ];
        return;
      }

      // Keep other values
      newQuery[key] = value;
    });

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
