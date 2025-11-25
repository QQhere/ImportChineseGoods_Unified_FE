import axios from '@/shared/api/axiosCustomize';

export const warehouseApi = {
    // Get all warehouses (with filters)
    getAllWarehouses: (page = 1, pageSize = 50, filters = {}) => {
        const params = new URLSearchParams({ page, pageSize });
        if (filters.is_active !== undefined) params.append('is_active', filters.is_active);
        if (filters.region) params.append('region', filters.region);
        if (filters.type) params.append('type', filters.type);

        const apiUrl = `/warehouse/get?${params.toString()}`;
        return axios.get(apiUrl);
    },

    // Get warehouse by ID
    getWarehouseById: (id) => {
        const apiUrl = `/warehouse/get/${id}`;
        return axios.get(apiUrl);
    },

    // Get warehouses by region (china/vietnam)
    getWarehousesByRegion: (region) => {
        const apiUrl = `/warehouse/region/${region}`;
        return axios.get(apiUrl);
    },

    // Get warehouses by type (source/destination)
    getWarehousesByType: (type) => {
        const apiUrl = `/warehouse/type/${type}`;
        return axios.get(apiUrl);
    },

    // Get destination warehouses (for customer to select)
    // Uses public endpoint that doesn't require admin/employee role
    getDestinationWarehouses: () => {
        const apiUrl = '/warehouse/destinations';
        return axios.get(apiUrl);
    },

    // Get source warehouses (for employee to select)
    getSourceWarehouses: () => {
        return warehouseApi.getWarehousesByType('source');
    },

    // Admin: Create warehouse
    createWarehouse: (data) => {
        const apiUrl = '/warehouse/new';
        return axios.post(apiUrl, data);
    },

    // Admin: Update warehouse
    updateWarehouse: (id, data) => {
        const apiUrl = `/warehouse/${id}`;
        return axios.patch(apiUrl, data);
    },

    // Admin: Delete warehouse
    deleteWarehouse: (id) => {
        const apiUrl = `/warehouse/${id}`;
        return axios.delete(apiUrl);
    },

    // Admin: Toggle warehouse status
    toggleWarehouseStatus: (id) => {
        const apiUrl = `/warehouse/${id}/toggle-status`;
        return axios.patch(apiUrl);
    },
};
