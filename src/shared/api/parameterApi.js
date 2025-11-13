import axios from '@shared/api/axiosCustomize';

export const parametersApi = {
  getByType: (type) => {
    const apiUrl = `/parameter/${type}`;
    return axios.get(apiUrl);
  },
  getAll: () => {
    const apiUrl = `/parameter`;
    return axios.get(apiUrl);
  },

  update: (id, data) => {
    const apiUrl = `/parameter/${id}`;
    return axios.patch(apiUrl, data);
  },
};
