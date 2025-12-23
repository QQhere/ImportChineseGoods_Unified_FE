import axios from '@/shared/api/axiosCustomize';

export const warehouseApi = {
  getAllWarehouses: (page = 1, pageSize = 50, filters = {}) => {
    const params = new URLSearchParams({ page, pageSize });
    if (filters.is_active !== undefined) params.append('is_active', filters.is_active);
    if (filters.region) params.append('region', filters.region);
    if (filters.type) params.append('type', filters.type);

    const apiUrl = `/warehouse/get?${params.toString()}`;
    return axios.get(apiUrl);
  },

  getWarehouseById: (id) => {
    const apiUrl = `/warehouse/get/${id}`;
    return axios.get(apiUrl);
  },

  getWarehousesByRegion: (region) => {
    const apiUrl = `/warehouse/region/${region}`;
    return axios.get(apiUrl);
  },

  getWarehousesByType: (type) => {
    const apiUrl = `/warehouse/type/${type}`;
    return axios.get(apiUrl);
  },

  getDestinationWarehouses: () => {
    const apiUrl = '/warehouse/destinations';
    return axios.get(apiUrl);
  },

  getSourceWarehouses: () => {
    return warehouseApi.getWarehousesByType('source');
  },

  createWarehouse: (data) => {
    const apiUrl = '/warehouse/new';
    return axios.post(apiUrl, data);
  },

  updateWarehouse: (id, data) => {
    const apiUrl = `/warehouse/${id}`;
    return axios.patch(apiUrl, data);
  },

  deleteWarehouse: (id) => {
    const apiUrl = `/warehouse/${id}`;
    return axios.delete(apiUrl);
  },

  toggleWarehouseStatus: (id) => {
    const apiUrl = `/warehouse/${id}/toggle-status`;
    return axios.patch(apiUrl);
  },
};
