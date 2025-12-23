import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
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

instance.interceptors.request.use(
  function (config) {
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  function (response) {
    // Transform backend response { EC, EM, DT } to { data: DT, message: EM, EC: EC }
    if (response && response.data) {
      const { EC, EM, DT } = response.data;

      if (EC !== undefined) {
        return {
          data: DT,
          message: EM,
          EC: EC,
          status: response.status,
          originalResponse: response.data,
        };
      }

      return response.data;
    }
    return response;
  },
  async function (error) {
    const originalRequest = error.config;

    // Handle token expiration: queue requests while refreshing, then retry all
    if (
      error?.response?.status === 401 &&
      error?.response?.data?.EC === -2 &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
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
        const refreshResponse = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        if (refreshResponse.data?.EC === 0) {
          processQueue(null);
          return instance(originalRequest);
        } else {
          processQueue(new Error('Refresh token failed'));
          window.location.href = '/login?session_expired=true';
          return Promise.reject(error);
        }
      } catch (refreshError) {
        processQueue(refreshError);
        window.location.href = '/login?session_expired=true';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error?.response?.data) {
      const { EC, EM, DT } = error.response.data;

      const errorResponse = {
        data: DT || null,
        message: EM || 'Có lỗi xảy ra',
        EC: EC !== undefined ? EC : -1,
        status: error.response.status,
        originalResponse: error.response.data,
      };

      // Return as resolved promise to allow consistent error handling in components
      return Promise.resolve(errorResponse);
    }
    return Promise.reject(error);
  }
);
export default instance;
