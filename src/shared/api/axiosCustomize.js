import axios from 'axios';

// Set config defaults when creating the instance
const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true, // Enable sending cookies with requests
});

// Flag to prevent multiple refresh requests
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Add a request interceptor
instance.interceptors.request.use(
  function (config) {
    // Cookies are automatically sent with withCredentials: true
    // No need to manually set Authorization header anymore
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);

// Add a response interceptor
instance.interceptors.response.use(
  function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Backend now returns: { EC: 0, EM: "message", DT: data }
    // For backward compatibility, transform to: { data: DT, message: EM, EC: EC }
    if (response && response.data) {
      const { EC, EM, DT } = response.data;

      // If response has EC/EM/DT structure (new format)
      if (EC !== undefined) {
        return {
          data: DT, // Data from backend
          message: EM, // Success/error message
          EC: EC, // Error code (0 = success, -1 = error)
          status: response.status,
          originalResponse: response.data, // Keep original for debugging
        };
      }

      // Old format fallback (if any endpoint still uses old format)
      return response.data;
    }
    return response;
  },
  async function (error) {
    const originalRequest = error.config;

    // Check if error is due to token expiration (EC: -2 or 401 status)
    if (
      error?.response?.status === 401 &&
      error?.response?.data?.EC === -2 &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return instance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Try to refresh the token
        const refreshResponse = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        if (refreshResponse.data?.EC === 0) {
          // Token refreshed successfully, retry original request
          processQueue(null);
          return instance(originalRequest);
        } else {
          // Refresh failed, redirect to login
          processQueue(new Error('Refresh token failed'));
          window.location.href = '/login?session_expired=true';
          return Promise.reject(error);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        processQueue(refreshError);
        window.location.href = '/login?session_expired=true';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Any status codes that falls outside the range of 2xx cause this function to trigger
    if (error?.response?.data) {
      const { EC, EM, DT } = error.response.data;

      // Transform error response to consistent format
      const errorResponse = {
        data: DT || null,
        message: EM || 'Có lỗi xảy ra',
        EC: EC !== undefined ? EC : -1,
        status: error.response.status,
        originalResponse: error.response.data,
      };

      // Return error response as resolved promise
      // This allows components to handle errors consistently with isSuccess()
      return Promise.resolve(errorResponse);
    }
    return Promise.reject(error);
  }
);
export default instance;
