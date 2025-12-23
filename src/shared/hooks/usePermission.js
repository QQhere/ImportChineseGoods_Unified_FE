import { useContext, useCallback, useMemo } from 'react';
import { AuthContext } from '@shared/contexts/authcontext';

export const usePermission = () => {
  const { auth } = useContext(AuthContext);

  const permissions = useMemo(() => auth?.permissions || {}, [auth?.permissions]);
  const role = useMemo(() => auth?.user?.role, [auth?.user?.role]);

  const hasPermission = useCallback(
    (permissionCode) => {
      if (role === 'admin') return true;
      return permissions[permissionCode] === true;
    },
    [permissions, role]
  );

  const hasAnyPermission = useCallback(
    (permissionCodes) => {
      if (role === 'admin') return true;
      return permissionCodes.some((code) => permissions[code] === true);
    },
    [permissions, role]
  );

  const hasAllPermissions = useCallback(
    (permissionCodes) => {
      if (role === 'admin') return true;
      return permissionCodes.every((code) => permissions[code] === true);
    },
    [permissions, role]
  );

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
