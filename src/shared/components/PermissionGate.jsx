import React from 'react';
import { usePermission } from '@shared/hooks/usePermission';

const PermissionGate = ({ permission, requireAll = false, role, children, fallback = null }) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, hasRole } = usePermission();

  if (role) {
    const hasAccess = hasRole(role);
    return hasAccess ? children : fallback;
  }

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

  return children;
};

export const Can = PermissionGate;

export default PermissionGate;
