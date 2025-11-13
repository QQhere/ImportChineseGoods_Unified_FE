import axios from '@shared/api/axiosCustomize';

export const employeeApi = {
  createEmployee: (data) => {
    const apiUrl = '/employee/register';
    const checkData = {
      name: data.name,
      username: data.username,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: data.role,
    };
    return axios.post(apiUrl, checkData);
  },

  loginEmployee: (username, password) => {
    const apiUrl = '/employee/login';
    const data = {
      username,
      password,
    };
    return axios.post(apiUrl, data);
  },

  logoutEmployee: () => {
    const apiUrl = '/employee/logout';
    return axios.post(apiUrl);
  },

  searchEmployee: (query, page, pageSize) => {
    const apiUrl = `/employee/search?page=${page}&pageSize=${pageSize}`;

    // Gọi API với params
    return axios.get(apiUrl, {
      params: {
        ...query,
        page: page,
        pageSize: pageSize,
      },
    });
  },

  lockEmployee: (id) => {
    const apiUrl = `/employee/lock/${id}`;
    return axios.patch(apiUrl);
  },

  getEmployee: (id) => {
    const apiUrl = `/employee/${id}`;
    return axios.get(apiUrl);
  },

  updateEmployee: (id, data) => {
    const apiUrl = `/employee/${id}`;
    return axios.patch(apiUrl, data);
  },

  editInfo: (data) => {
    const apiUrl = `/employee/edit-info`;
    return axios.patch(apiUrl, data);
  },

  changePassword: (data) => {
    const apiUrl = `/employee/change-password`;
    return axios.patch(apiUrl, data);
  },
};
