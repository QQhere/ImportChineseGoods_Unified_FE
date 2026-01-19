import { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';

const useFilterQuery = (initialFilter = {}, options = {}) => {
  const { syncWithUrl = true } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const isInitialized = useRef(false);
  // Store setSearchParams in a ref to avoid stale closure
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;

  // Parse URL params to filter values
  const parseUrlToFilter = useCallback(() => {
    if (!syncWithUrl) return {};

    const urlFilter = {};

    // Parse dateRange from URL
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    if (startDate && endDate) {
      urlFilter.dateRange = [dayjs(startDate), dayjs(endDate)];
    }

    // Parse all URL params (except pagination and date params)
    searchParams.forEach((value, key) => {
      if (key === 'start_date' || key === 'end_date' || key === 'page' || key === 'pageSize') return;
      urlFilter[key] = value;
    });

    return urlFilter;
  }, [searchParams, syncWithUrl]);

  // Get initial filter from URL or use default
  const getInitialFilter = () => {
    const urlFilter = parseUrlToFilter();
    // Merge: initialFilter first, then URL params override
    return {
      ...initialFilter,
      ...urlFilter,
    };
  };

  const [filter, setFilter] = useState(getInitialFilter);

  const createQueryFromFilter = (filterValues) => {
    const newQuery = {};

    Object.entries(filterValues).forEach(([key, value]) => {
      if (value === 'all') return;
      if (value === '') return;
      if (key === 'page' || key === 'pageSize') return;

      if (key === 'dateRange' && Array.isArray(value) && value.length === 2) {
        newQuery.dateRange = [
          dayjs(value[0]).format('YYYY-MM-DD 00:00:00'),
          dayjs(value[1]).format('YYYY-MM-DD 23:59:59'),
        ];
        return;
      }

      newQuery[key] = value;
    });

    return newQuery;
  };

  const [query, setQuery] = useState(() => createQueryFromFilter(getInitialFilter()));

  // Build URL params from filter values (pure function)
  const buildUrlParams = (filterValues, page = 1, pageSize) => {
    const params = new URLSearchParams();

    Object.entries(filterValues).forEach(([key, value]) => {
      // Skip null/undefined values
      if (value === null || value === undefined) return;
      // Skip pagination keys (handled separately)
      if (key === 'page' || key === 'pageSize') return;

      // Handle dateRange specially
      if (key === 'dateRange' && Array.isArray(value) && value.length === 2) {
        params.set('start_date', dayjs(value[0]).format('YYYY-MM-DD'));
        params.set('end_date', dayjs(value[1]).format('YYYY-MM-DD'));
        return;
      }

      // Include all values including 'all' and empty strings
      params.set(key, value);
    });

    // Add pagination if needed
    if (page > 1) params.set('page', page.toString());
    if (pageSize) params.set('pageSize', pageSize.toString());

    return params;
  };

  // Sync URL on mount with initial/default values
  useEffect(() => {
    if (!isInitialized.current && syncWithUrl) {
      isInitialized.current = true;
      const initialFilterValues = getInitialFilter();

      // Preserve existing page/pageSize from URL
      const page = searchParams.get('page');
      const pageSize = searchParams.get('pageSize');

      const params = buildUrlParams(
        initialFilterValues,
        page ? parseInt(page, 10) : 1,
        pageSize ? parseInt(pageSize, 10) : null
      );

      // Use window.history.replaceState to update URL without re-render loop
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
    }
  }, [syncWithUrl]);

  // Update URL using ref to avoid stale closure
  const updateUrl = useCallback(
    (filterValues, page = 1, pageSize) => {
      if (!syncWithUrl) return;

      const params = buildUrlParams(filterValues, page, pageSize);
      // Use ref to always get latest setSearchParams
      setSearchParamsRef.current(params, { replace: true });
    },
    [syncWithUrl]
  );

  // Handle filter change - this is the main function to use
  // It updates filter state, query, AND URL in one go
  const handleFilter = useCallback(
    (values, page = 1, pageSize) => {
      // Update state
      setFilter(values);
      const newQuery = createQueryFromFilter(values);
      setQuery(newQuery);

      // Update URL using ref
      if (syncWithUrl) {
        const params = buildUrlParams(values, page, pageSize);
        setSearchParamsRef.current(params, { replace: true });
      }
    },
    [syncWithUrl]
  );

  const resetFilter = useCallback(() => {
    const defaultFilter = { ...initialFilter };

    setFilter(defaultFilter);
    const newQuery = createQueryFromFilter(defaultFilter);
    setQuery(newQuery);
    updateUrl(defaultFilter, 1);
  }, [initialFilter, updateUrl]);

  // Get page info from URL
  const getPageFromUrl = useCallback(() => {
    const page = searchParams.get('page');
    const pageSize = searchParams.get('pageSize');
    return {
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : null,
    };
  }, [searchParams]);

  return {
    filter,
    query,
    setFilter,
    setQuery,
    handleFilter,
    resetFilter,
    updateUrl,
    getPageFromUrl,
    // Expose buildUrlParams for external use (e.g., pagination)
    buildUrlParams,
  };
};

export default useFilterQuery;
