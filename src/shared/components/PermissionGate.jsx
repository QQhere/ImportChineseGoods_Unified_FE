import React from 'react';
import { usePermission } from '@shared/hooks/usePermission';

/**
 * Component ẩn/hiện nội dung dựa trên permission
 *
 * @param {Object} props
 * @param {string|string[]} props.permission - Permission code(s) cần kiểm tra
 * @param {boolean} props.requireAll - true: cần tất cả permissions, false: cần 1 trong các permissions (default: false)
 * @param {string|string[]} props.role - Role(s) được phép (thay thế permission check)
 * @param {React.ReactNode} props.children - Nội dung hiển thị nếu có quyền
 * @param {React.ReactNode} props.fallback - Nội dung hiển thị nếu không có quyền (optional)
 *
 * @example
 * // Kiểm tra 1 permission
 * <PermissionGate permission="orders.delete">
 *   <Button danger>Xóa đơn hàng</Button>
 * </PermissionGate>
 *
 * @example
 * // Kiểm tra nhiều permissions (cần 1 trong các permissions)
 * <PermissionGate permission={['orders.edit', 'orders.approve']}>
 *   <Button>Cập nhật</Button>
 * </PermissionGate>
 *
 * @example
 * // Kiểm tra nhiều permissions (cần tất cả)
 * <PermissionGate permission={['orders.edit', 'orders.approve']} requireAll>
 *   <Button>Duyệt và cập nhật</Button>
 * </PermissionGate>
 *
 * @example
 * // Kiểm tra role
 * <PermissionGate role="admin">
 *   <AdminPanel />
 * </PermissionGate>
 *
 * @example
 * // Với fallback
 * <PermissionGate permission="orders.edit" fallback={<ViewOnlyMode />}>
 *   <EditForm />
 * </PermissionGate>
 */
const PermissionGate = ({ permission, requireAll = false, role, children, fallback = null }) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, hasRole } = usePermission();

  // Kiểm tra role nếu có
  if (role) {
    const hasAccess = hasRole(role);
    return hasAccess ? children : fallback;
  }

  // Kiểm tra permission
  if (permission) {
    const permissions = Array.isArray(permission) ? permission : [permission];

    let hasAccess;
    if (permissions.length === 1) {
      hasAccess = hasPermission(permissions[0]);
    } else if (requireAll) {
      hasAccess = hasAllPermissions(permissions);
    } else {
      hasAccess = hasAnyPermission(permissions);
    }

    return hasAccess ? children : fallback;
  }

  // Nếu không có permission hoặc role, hiển thị children
  return children;
};

// Alias ngắn gọn hơn cho PermissionGate
export const Can = PermissionGate;

export default PermissionGate;
