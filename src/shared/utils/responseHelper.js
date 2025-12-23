export const isSuccess = (response) => {
  if (response?.status !== undefined) {
    if (response.status >= 200 && response.status < 300) {
      return true;
    }
    if (response.status >= 400) {
      return false;
    }
  }

  return response?.EC === 0;
};

export const isError = (response) => {
  return response?.EC === -1 || (response?.status >= 400 && response?.status < 600);
};

export const getData = (response) => {
  return response?.data || null;
};

export const getMessage = (response) => {
  return response?.message || '';
};

export const getErrorCode = (response) => {
  return response?.EC ?? null;
};

export const getPaginatedData = (response) => {
  const data = getData(response);

  if (data && data.rows && data.pagination) {
    return {
      rows: data.rows || [],
      pagination: data.pagination || {},
      total: data.pagination?.totalItems || 0,
      page: data.pagination?.page || 1,
      pageSize: data.pagination?.pageSize || 50,
      totalPages: data.pagination?.totalPages || 1,
      hasNextPage: data.pagination?.hasNextPage || false,
      hasPrevPage: data.pagination?.hasPrevPage || false,
    };
  }

  return {
    rows: Array.isArray(data) ? data : [],
    pagination: null,
    total: Array.isArray(data) ? data.length : 0,
  };
};

export const getDataPath = (response, path, defaultValue = null) => {
  if (!response) return defaultValue;

  const baseData = getData(response) || response;

  const keys = path.split('.');
  let result = baseData;

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      return defaultValue;
    }
  }

  return result !== undefined ? result : defaultValue;
};

export const getValidationErrors = (response) => {
  const data = getData(response);
  return data?.errors || [];
};

export const hasValidationErrors = (response) => {
  const errors = getValidationErrors(response);
  return Array.isArray(errors) && errors.length > 0;
};

export const formatValidationErrors = (response) => {
  const errors = getValidationErrors(response);

  if (errors.length === 0) {
    return getMessage(response) || 'Có lỗi xảy ra';
  }

  return errors.map((err) => `${err.field}: ${err.message}`).join('\n');
};

export const getFirstValidationError = (response) => {
  const errors = getValidationErrors(response);

  if (errors.length > 0) {
    return errors[0].message;
  }

  return getMessage(response) || 'Có lỗi xảy ra';
};

export const formatError = (error) => {
  if (typeof error === 'string') return error;

  if (hasValidationErrors(error)) {
    const errors = getValidationErrors(error);
    return errors.map((err) => err.message).join('; ');
  }

  return error?.message || error?.EM || 'Có lỗi xảy ra';
};

export const handleApiCall = async (apiCall, options = {}) => {
  const {
    onSuccess,
    onError,
    successMessage,
    errorMessage = 'Có lỗi xảy ra',
    showNotification = true,
  } = options;

  try {
    const response = await apiCall();

    if (isSuccess(response)) {
      if (showNotification && successMessage) {
      }

      if (onSuccess) {
        onSuccess(getData(response), response);
      }

      return response;
    } else {
      throw new Error(getMessage(response) || errorMessage);
    }
  } catch (error) {
    const errorMsg = formatError(error);

    if (showNotification) {
    }

    if (onError) {
      onError(error);
    }

    throw error;
  }
};

export default {
  isSuccess,
  isError,
  getData,
  getMessage,
  getErrorCode,
  getPaginatedData,
  getDataPath,
  getValidationErrors,
  hasValidationErrors,
  formatValidationErrors,
  getFirstValidationError,
  formatError,
  handleApiCall,
};
