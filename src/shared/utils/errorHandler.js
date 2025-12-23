export const handleApiError = (error, defaultMessage = 'Đã xảy ra lỗi', options = {}) => {
  const { notification, onError } = options;

  if (import.meta.env.DEV) {
    console.error('API Error:', error);
  }

  const errorMessage = error?.RM || error?.message || defaultMessage;
  const errorStatus = error?.status || error?.response?.status;

  const formattedError = {
    message: errorMessage,
    status: errorStatus,
    originalError: error,
  };

  if (notification) {
    notification.error({
      message: 'Lỗi',
      description: errorMessage,
      duration: 4,
    });
  }

  if (onError && typeof onError === 'function') {
    onError(formattedError);
  }

  return formattedError;
};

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

export const isSuccessResponse = (response) => {
  return response?.status === 200 || response?.status === 201;
};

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

export const withErrorHandler = (asyncFn, options = {}) => {
  return async (...args) => {
    try {
      const result = await asyncFn(...args);
      return result;
    } catch (error) {
      handleApiError(error, options.defaultMessage, options);
      throw error;
    }
  }
};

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
