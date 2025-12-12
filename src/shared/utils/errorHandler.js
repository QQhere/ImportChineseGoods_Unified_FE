/**
 * Centralized error handling utility
 * Provides consistent error handling across the application
 */

/**
 * Handle API errors with user-friendly notifications
 *
 * @param {Error|Object} error - Error object from API call
 * @param {string} defaultMessage - Default error message if none provided
 * @param {Object} options - Additional options
 * @param {Object} options.notification - Notification instance from useNotification hook
 * @param {Function} options.onError - Callback function to execute on error
 * @returns {Object} Formatted error object
 */
export const handleApiError = (error, defaultMessage = 'Đã xảy ra lỗi', options = {}) => {
  const { notification, onError } = options;

  // Log error in development
  if (import.meta.env.DEV) {
    console.error('API Error:', error);
  }

  // Extract error message
  const errorMessage = error?.RM || error?.message || defaultMessage;
  const errorStatus = error?.status || error?.response?.status;

  // Prepare error object
  const formattedError = {
    message: errorMessage,
    status: errorStatus,
    originalError: error,
  };

  // Show notification if notification instance is provided
  if (notification) {
    notification.error({
      message: 'Lỗi',
      description: errorMessage,
      duration: 4,
    });
  }

  // Execute callback if provided
  if (onError && typeof onError === 'function') {
    onError(formattedError);
  }

  return formattedError;
};

/**
 * Handle API success with notification
 *
 * @param {string} message - Success message
 * @param {Object} options - Additional options
 * @param {Object} options.notification - Notification instance from useNotification hook
 * @param {string} options.description - Additional description
 * @param {number} options.duration - Duration in seconds (default: 3)
 */
export const handleApiSuccess = (message = 'Thành công', options = {}) => {
  const { notification, description, duration = 3 } = options;

  if (notification) {
    notification.success({
      message: message,
      description: description,
      duration: duration,
    });
  }
};

/**
 * Check if API response is successful
 *
 * @param {Object} response - API response object
 * @returns {boolean} True if successful
 */
export const isSuccessResponse = (response) => {
  return response?.status === 200 || response?.status === 201;
};

/**
 * Handle form validation errors
 *
 * @param {Object} errorInfo - Ant Design form error info
 * @param {boolean} showNotification - Whether to show notification
 */
export const handleFormError = (errorInfo, showNotification = false) => {
  if (import.meta.env.DEV) {
    console.log('Form validation failed:', errorInfo);
  }

  if (showNotification) {
    notification.warning({
      message: 'Lỗi xác thực',
      description: 'Vui lòng kiểm tra lại thông tin nhập vào',
      duration: 3,
    });
  }
};

/**
 * Create a standardized error handler for async operations
 *
 * @param {Function} asyncFn - Async function to wrap
 * @param {Object} options - Error handling options
 * @returns {Function} Wrapped async function
 */
export const withErrorHandler = (asyncFn, options = {}) => {
  return async (...args) => {
    try {
      const result = await asyncFn(...args);
      return result;
    } catch (error) {
      handleApiError(error, options.defaultMessage, options);
      throw error;
    }
  };
};

/**
 * Handle network errors (offline, timeout, etc.)
 *
 * @param {Error} error - Network error
 */
export const handleNetworkError = (error) => {
  if (!navigator.onLine) {
    notification.error({
      message: 'Lỗi kết nối',
      description: 'Không có kết nối internet. Vui lòng kiểm tra lại.',
      duration: 5,
    });
    return;
  }

  if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
    notification.error({
      message: 'Lỗi kết nối',
      description: 'Kết nối quá chậm hoặc timeout. Vui lòng thử lại.',
      duration: 5,
    });
    return;
  }

  handleApiError(error, 'Lỗi kết nối đến server');
};

export default {
  handleApiError,
  handleApiSuccess,
  isSuccessResponse,
  handleFormError,
  withErrorHandler,
  handleNetworkError,
};
