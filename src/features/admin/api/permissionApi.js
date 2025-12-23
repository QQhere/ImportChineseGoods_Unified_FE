import axios from '@shared/api/axiosCustomize';

export const permissionApi = {
  getMyPermissions: () => {
    return axios.get('/permissions/me');
  },

  getAllPermissions: () => {
    return axios.get('/permissions/all');
  },

  getRolePermissions: () => {
    return axios.get('/permissions/roles');
  },

  updateRolePermissions: (role, permissions, description = null) => {
    return axios.put(`/permissions/roles/${role}`, { permissions, description });
  },

  getEmployeePermissions: (employeeId) => {
    return axios.get(`/permissions/employees/${employeeId}`);
  },

  updateEmployeePermissions: (employeeId, grantedPermissions = [], revokedPermissions = []) => {
    return axios.put(`/permissions/employees/${employeeId}`, {
      grantedPermissions,
      revokedPermissions,
    });
  },

  resetEmployeePermissions: (employeeId) => {
    return axios.delete(`/permissions/employees/${employeeId}`);
  },

  seedPermissions: () => {
    return axios.post('/permissions/seed');
  },
};

export default permissionApi;
