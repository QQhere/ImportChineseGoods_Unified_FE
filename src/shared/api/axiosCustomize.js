import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
});

// Flag to prevent multiple refresh requests
let isRefreshing = false;
let failedQueue = [];

// Helper to get user type from localStorage (set by AuthContext on login)
const getUserType = () => localStorage.getItem('userType');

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

    // Handle token expiration or missing token: queue requests while refreshing, then retry all
    // EC -2: token expired, EC -1 with 401: token missing (cookie expired)
    const isTokenError =
      error?.response?.status === 401 &&
      (error?.response?.data?.EC === -2 || error?.response?.data?.EC === -1);

    if (isTokenError && !originalRequest._retry) {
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
        // Determine user type from localStorage (set by AuthContext on login)
        const userType = getUserType();
        const isEmployee = userType === 'employee';
        const refreshEndpoint = isEmployee ? '/employee/refresh' : '/auth/refresh';
        const loginRedirect = isEmployee
          ? '/admin/login?session_expired=true'
          : '/login?session_expired=true';

        const refreshResponse = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}${refreshEndpoint}`,
          {},
          { withCredentials: true }
        );

        if (refreshResponse.data?.EC === 0) {
          processQueue(null);
          return instance(originalRequest);
        } else {
          processQueue(new Error('Refresh token failed'));
          localStorage.removeItem('userType');
          window.location.href = loginRedirect;
          return Promise.reject(error);
        }
      } catch (refreshError) {
        // Determine login redirect based on stored user type
        const userType = getUserType();
        const isEmployee = userType === 'employee';

        // Check for token reuse detected (EC: -3, status: 403)
        const isTokenReuse =
          refreshError?.response?.status === 403 &&
          refreshError?.response?.data?.EC === -3;

        const loginRedirect = isEmployee
          ? `/admin/login?${isTokenReuse ? 'security_logout=true' : 'session_expired=true'}`
          : `/login?${isTokenReuse ? 'security_logout=true' : 'session_expired=true'}`;

        processQueue(refreshError);
        localStorage.removeItem('userType');
        window.location.href = loginRedirect;
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle rate limiting (429 Too Many Requests)
    if (error?.response?.status === 429) {
      const { EC, EM, DT } = error.response.data || {};
      const retryAfter = DT?.retryAfter || error.response.headers['retry-after'] || 60;

      const errorResponse = {
        data: { retryAfter },
        message: EM || `Quá nhiều yêu cầu. Vui lòng thử lại sau ${retryAfter} giây.`,
        EC: EC !== undefined ? EC : -1,
        status: 429,
        isRateLimited: true,
        originalResponse: error.response.data,
      };

      return Promise.resolve(errorResponse);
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
