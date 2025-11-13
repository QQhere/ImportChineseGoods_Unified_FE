/**
 * Response Helper Utilities
 * Helper functions to work with new backend response format
 * Backend returns: { EC: 0, EM: "message", DT: data }
 * After axiosCustomize transforms to: { data: DT, message: EM, EC: EC, status: 200 }
 */

/**
 * Check if response is successful
 * Priority: HTTP status code > EC
 * If status is 4xx or 5xx, always treat as error regardless of EC
 * @param {Object} response - API response
 * @returns {boolean}
 */
export const isSuccess = (response) => {
  // If status code exists, prioritize it
  if (response?.status !== undefined) {
    // Status 2xx = success
    if (response.status >= 200 && response.status < 300) {
      return true;
    }
    // Status 4xx or 5xx = error (even if EC = 0)
    if (response.status >= 400) {
      return false;
    }
  }

  // Fallback to EC check if no status code
  return response?.EC === 0;
};

/**
 * Check if response is an error
 * @param {Object} response - API response
 * @returns {boolean}
 */
export const isError = (response) => {
  return response?.EC === -1 || (response?.status >= 400 && response?.status < 600);
};

/**
 * Get data from response
 * @param {Object} response - API response
 * @returns {*} - Data from response
 */
export const getData = (response) => {
  return response?.data || null;
};

/**
 * Get message from response
 * @param {Object} response - API response
 * @returns {string} - Message from response
 */
export const getMessage = (response) => {
  return response?.message || '';
};

/**
 * Get error code from response
 * @param {Object} response - API response
 * @returns {number} - Error code (0 = success, -1 = error)
 */
export const getErrorCode = (response) => {
  return response?.EC ?? null;
};

/**
 * Extract pagination data from response
 * For paginated endpoints that return { rows: [], pagination: {} }
 * @param {Object} response - API response
 * @returns {Object} - { rows: [], pagination: {} }
 */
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

  // Fallback for non-paginated data
  return {
    rows: Array.isArray(data) ? data : [],
    pagination: null,
    total: Array.isArray(data) ? data.length : 0,
  };
};

/**
 * Safe access to response data (backward compatible)
 * Handles both new format (response.data) and direct data access
 * @param {Object} response - API response
 * @param {string} path - Dot notation path (e.g., 'data.user.name')
 * @param {*} defaultValue - Default value if path not found
 * @returns {*}
 */
export const getDataPath = (response, path, defaultValue = null) => {
  if (!response) return defaultValue;

  // Get base data
  const baseData = getData(response) || response;

  // Split path and traverse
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

/**
 * Get validation errors from response
 * Backend returns: { EC: -1, EM: "Dữ liệu không hợp lệ", DT: { errors: [...] } }
 * @param {Object} response - API response or error object
 * @returns {Array} - Array of validation errors
 */
export const getValidationErrors = (response) => {
  const data = getData(response);
  return data?.errors || [];
};

/**
 * Check if response has validation errors
 * @param {Object} response - API response or error object
 * @returns {boolean}
 */
export const hasValidationErrors = (response) => {
  const errors = getValidationErrors(response);
  return Array.isArray(errors) && errors.length > 0;
};

/**
 * Format validation errors for display
 * Returns formatted string with all field errors
 * @param {Object} response - API response or error object
 * @returns {string} - Formatted error message
 */
export const formatValidationErrors = (response) => {
  const errors = getValidationErrors(response);

  if (errors.length === 0) {
    return getMessage(response) || 'Có lỗi xảy ra';
  }

  // Format: "Field: message" for each error
  return errors.map((err) => `${err.field}: ${err.message}`).join('\n');
};

/**
 * Get first validation error message
 * Useful for showing single error message
 * @param {Object} response - API response or error object
 * @returns {string} - First error message
 */
export const getFirstValidationError = (response) => {
  const errors = getValidationErrors(response);

  if (errors.length > 0) {
    return errors[0].message;
  }

  return getMessage(response) || 'Có lỗi xảy ra';
};

/**
 * Format error for display (Enhanced version)
 * Handles both validation errors and general errors
 * @param {Object} error - Error object
 * @returns {string} - Formatted error message
 */
export const formatError = (error) => {
  if (typeof error === 'string') return error;

  // Check if it has validation errors
  if (hasValidationErrors(error)) {
    const errors = getValidationErrors(error);
    // Return formatted list of errors
    return errors.map((err) => err.message).join('; ');
  }

  return error?.message || error?.EM || 'Có lỗi xảy ra';
};

/**
 * Create a response handler wrapper for common patterns
 * @param {Function} apiCall - API function to call
 * @param {Object} options - Options
 * @returns {Promise}
 */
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
        // notification.success({ message: successMessage });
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
      // notification.error({ message: errorMessage, description: errorMsg });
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
