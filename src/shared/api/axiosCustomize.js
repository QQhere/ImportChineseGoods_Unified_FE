import axios from 'axios';

// Set config defaults when creating the instance
const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true, // Enable sending cookies with requests
});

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
  function (error) {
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
