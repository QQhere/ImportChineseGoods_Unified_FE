import { useState, useCallback } from 'react';
import dayjs from 'dayjs';

const useFilterQuery = (initialFilter = {}) => {
  const defaultDateRange = [dayjs().add(-30, 'd'), dayjs()];
  const initialDateRange = initialFilter.dateRange || defaultDateRange;

  const [filter, setFilter] = useState({
    dateRange: defaultDateRange,
    search: '',
    ...initialFilter,
  });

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

  const createInitialQuery = () => {
    const { dateRange, ...restInitialFilter } = initialFilter;
    const query = {
      dateRange: formatDateRangeForQuery(initialDateRange),
    };

    Object.entries(restInitialFilter).forEach(([key, value]) => {
      if (value !== 'all' && value !== '') {
        query[key] = value;
      }
    });

    return query;
  };

  const [query, setQuery] = useState(createInitialQuery);

  const handleFilter = useCallback((values) => {
    setFilter(values);

    const newQuery = {};

    Object.entries(values).forEach(([key, value]) => {
      if (value === 'all') return;
      if (value === '') return;

      if (key === 'dateRange' && Array.isArray(value) && value.length === 2) {
        newQuery.dateRange = [
          value[0].format('YYYY-MM-DD 00:00:00'),
          value[1].format('YYYY-MM-DD 23:59:59'),
        ];
        return;
      }

      newQuery[key] = value;
    });

    setQuery(newQuery);
  }, []);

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
    filter,
    query,
    setFilter,
    setQuery,
    handleFilter,
    resetFilter,
  };
};

export default useFilterQuery;
