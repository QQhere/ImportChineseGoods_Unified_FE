import axios from '@shared/api/axiosCustomize';

export const bolApi = {
  updateBOL: (values) => {
    const apiUrl = `/bol/${values.bol_code}`;
    return axios.patch(apiUrl, {
      status: values.status,
      weight: values.weight,
      source_warehouse_id: values.source_warehouse_id,
      current_warehouse_id: values.current_warehouse_id,
    });
  },

  undoBOL: (bol_code) => {
    const apiUrl = `/bol/${bol_code}`;
    return axios.delete(apiUrl);
  },

  queryBOL: (query, page, pageSize) => {
    const apiUrl = `/bol/search`;
    return axios.get(apiUrl, {
      params: {
        ...query,
        page: page,
        pageSize: pageSize,
      },
    });
  },

  assignCustomer: (data) => {
    const apiUrl = `/bol/assign/${data.customer_id}`;
    return axios.post(apiUrl, data);
  },
};
