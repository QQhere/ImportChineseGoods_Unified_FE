import { useContext, useCallback, useMemo } from 'react';
import { AuthContext } from '@shared/contexts/authcontext';

/**
 * Hook kiểm tra quyền của user hiện tại
 * Permissions được lưu dạng map: { "orders.view": true, "orders.create": true, ... }
 */
export const usePermission = () => {
  const { auth } = useContext(AuthContext);

  // permissions là object map { "orders.view": true, ... }
  const permissions = useMemo(() => auth?.permissions || {}, [auth?.permissions]);
  const role = useMemo(() => auth?.user?.role, [auth?.user?.role]);

  /**
   * Kiểm tra user có permission cụ thể không
   * @param {string} permissionCode - Mã quyền (VD: 'orders.view')
   */
  const hasPermission = useCallback(
    (permissionCode) => {
      // Admin luôn có quyền
      if (role === 'admin') return true;
      // Check từ map: permissions["orders.view"] === true
      return permissions[permissionCode] === true;
    },
    [permissions, role]
  );

  /**
   * Kiểm tra user có bất kỳ permission nào trong danh sách không
   * @param {string[]} permissionCodes - Danh sách mã quyền
   */
  const hasAnyPermission = useCallback(
    (permissionCodes) => {
      if (role === 'admin') return true;
      return permissionCodes.some((code) => permissions[code] === true);
    },
    [permissions, role]
  );

  /**
   * Kiểm tra user có tất cả permissions trong danh sách không
   * @param {string[]} permissionCodes - Danh sách mã quyền
   */
  const hasAllPermissions = useCallback(
    (permissionCodes) => {
      if (role === 'admin') return true;
      return permissionCodes.every((code) => permissions[code] === true);
    },
    [permissions, role]
  );

  /**
   * Kiểm tra user có role cụ thể không
   * @param {string|string[]} roles - Role hoặc danh sách roles
   */
  const hasRole = useCallback(
    (roles) => {
      if (!role) return false;
      if (Array.isArray(roles)) {
        return roles.includes(role);
      }
      return role === roles;
    },
    [role]
  );

  /**
   * Kiểm tra user là admin không
   */
  const isAdmin = useMemo(() => role === 'admin', [role]);

  return {
    permissions,
    role,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isAdmin,
  };
};

export default usePermission;
