import axios from '@shared/api/axiosCustomize';

export const permissionApi = {
  /**
   * Lấy permissions của user đang đăng nhập
   */
  getMyPermissions: () => {
    return axios.get('/permissions/me');
  },

  /**
   * Lấy danh sách tất cả permissions trong hệ thống
   */
  getAllPermissions: () => {
    return axios.get('/permissions/all');
  },

  /**
   * Lấy permissions theo role
   */
  getRolePermissions: () => {
    return axios.get('/permissions/roles');
  },

  /**
   * Cập nhật permissions cho role
   * @param {string} role - Role code
   * @param {string[]} permissions - Danh sách permission codes
   * @param {string} description - Mô tả (optional)
   */
  updateRolePermissions: (role, permissions, description = null) => {
    return axios.put(`/permissions/roles/${role}`, { permissions, description });
  },

  /**
   * Lấy permissions của một employee
   * @param {number} employeeId - ID nhân viên
   */
  getEmployeePermissions: (employeeId) => {
    return axios.get(`/permissions/employees/${employeeId}`);
  },

  /**
   * Cập nhật custom permissions cho employee
   * @param {number} employeeId - ID nhân viên
   * @param {string[]} grantedPermissions - Quyền được thêm
   * @param {string[]} revokedPermissions - Quyền bị thu hồi
   */
  updateEmployeePermissions: (employeeId, grantedPermissions = [], revokedPermissions = []) => {
    return axios.put(`/permissions/employees/${employeeId}`, {
      grantedPermissions,
      revokedPermissions,
    });
  },

  /**
   * Reset permissions của employee về mặc định theo role
   * @param {number} employeeId - ID nhân viên
   */
  resetEmployeePermissions: (employeeId) => {
    return axios.delete(`/permissions/employees/${employeeId}`);
  },

  /**
   * Seed default permissions vào database
   */
  seedPermissions: () => {
    return axios.post('/permissions/seed');
  },
};

export default permissionApi;
