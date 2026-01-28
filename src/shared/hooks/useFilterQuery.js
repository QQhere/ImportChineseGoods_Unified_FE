import { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';

const useFilterQuery = (initialFilter = {}, options = {}) => {
  const { syncWithUrl = true } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const isInitialized = useRef(false);
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;

  const parseUrlToFilter = useCallback(() => {
    if (!syncWithUrl) return {};

    const urlFilter = {};

    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    if (startDate && endDate) {
      urlFilter.dateRange = [dayjs(startDate), dayjs(endDate)];
    }

    searchParams.forEach((value, key) => {
      if (key === 'start_date' || key === 'end_date' || key === 'page' || key === 'pageSize') return;
      urlFilter[key] = value;
    });

    return urlFilter;
  }, [searchParams, syncWithUrl]);

  const getInitialFilter = () => {
    const urlFilter = parseUrlToFilter();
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

  const buildUrlParams = (filterValues, page = 1, pageSize) => {
    const params = new URLSearchParams();

    Object.entries(filterValues).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      if (key === 'page' || key === 'pageSize') return;

      if (key === 'dateRange' && Array.isArray(value) && value.length === 2) {
        params.set('start_date', dayjs(value[0]).format('YYYY-MM-DD'));
        params.set('end_date', dayjs(value[1]).format('YYYY-MM-DD'));
        return;
      }

      params.set(key, value);
    });

    if (page > 1) params.set('page', page.toString());
    if (pageSize) params.set('pageSize', pageSize.toString());

    return params;
  };

  useEffect(() => {
    if (!isInitialized.current && syncWithUrl) {
      isInitialized.current = true;
      const initialFilterValues = getInitialFilter();

      const page = searchParams.get('page');
      const pageSize = searchParams.get('pageSize');

      const params = buildUrlParams(
        initialFilterValues,
        page ? parseInt(page, 10) : 1,
        pageSize ? parseInt(pageSize, 10) : null
      );

      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
    }
  }, [syncWithUrl]);

  const updateUrl = useCallback(
    (filterValues, page = 1, pageSize) => {
      if (!syncWithUrl) return;

      const params = buildUrlParams(filterValues, page, pageSize);
      setSearchParamsRef.current(params, { replace: true });
    },
    [syncWithUrl]
  );

  const handleFilter = useCallback(
    (values, page = 1, pageSize) => {
      setFilter(values);
      const newQuery = createQueryFromFilter(values);
      setQuery(newQuery);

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
    buildUrlParams,
  };
};

export default useFilterQuery;
