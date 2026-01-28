import React, { useMemo } from 'react';
import { Table, Checkbox, Typography, Tag } from 'antd';
import { MODULE_METADATA, ACTION_LABELS, ACTIONS } from '@shared/constants/permissions';

const { Text } = Typography;

/**
 * Component hiển thị ma trận quyền dạng bảng
 * Rows: Modules
 * Columns: Actions (view, create, edit, delete, approve, cancel, export)
 */
const PermissionMatrix = ({ permissions = [], onChange, disabled = false }) => {
  const permissionSet = useMemo(() => new Set(permissions), [permissions]);

  const handleChange = (permissionCode, checked) => {
    if (disabled) return;

    let newPermissions;
    if (checked) {
      newPermissions = [...permissions, permissionCode];
    } else {
      newPermissions = permissions.filter((p) => p !== permissionCode);
    }
    onChange?.(newPermissions);
  };

  const handleModuleSelectAll = (moduleCode, moduleActions, checked) => {
    if (disabled) return;

    const modulePermissions = moduleActions.map((action) => `${moduleCode}.${action}`);

    let newPermissions;
    if (checked) {
      const currentSet = new Set(permissions);
      modulePermissions.forEach((p) => currentSet.add(p));
      newPermissions = Array.from(currentSet);
    } else {
      newPermissions = permissions.filter((p) => !modulePermissions.includes(p));
    }
    onChange?.(newPermissions);
  };

  const isModuleAllSelected = (moduleCode, moduleActions) => {
    return moduleActions.every((action) => permissionSet.has(`${moduleCode}.${action}`));
  };

  const isModuleIndeterminate = (moduleCode, moduleActions) => {
    const selectedCount = moduleActions.filter((action) =>
      permissionSet.has(`${moduleCode}.${action}`)
    ).length;
    return selectedCount > 0 && selectedCount < moduleActions.length;
  };

  const columns = [
    {
      title: 'Module',
      dataIndex: 'moduleName',
      key: 'moduleName',
      width: 200,
      fixed: 'left',
      render: (text, record) => (
        <div>
          <Checkbox
            checked={isModuleAllSelected(record.moduleCode, record.actions)}
            indeterminate={isModuleIndeterminate(record.moduleCode, record.actions)}
            onChange={(e) =>
              handleModuleSelectAll(record.moduleCode, record.actions, e.target.checked)
            }
            disabled={disabled}
          >
            <Text strong>{text}</Text>
          </Checkbox>
        </div>
      ),
    },
    ...Object.values(ACTIONS).map((action) => ({
      title: (
        <Tag color={getActionColor(action)} style={{ margin: 0 }}>
          {ACTION_LABELS[action]}
        </Tag>
      ),
      key: action,
      width: 80,
      align: 'center',
      render: (_, record) => {
        if (!record.actions.includes(action)) {
          return <Text type="secondary">-</Text>;
        }
        const permissionCode = `${record.moduleCode}.${action}`;
        return (
          <Checkbox
            checked={permissionSet.has(permissionCode)}
            onChange={(e) => handleChange(permissionCode, e.target.checked)}
            disabled={disabled}
          />
        );
      },
    })),
  ];

  const dataSource = useMemo(() => {
    return Object.entries(MODULE_METADATA).map(([moduleCode, meta]) => ({
      key: moduleCode,
      moduleCode,
      moduleName: meta.name,
      actions: meta.actions,
    }));
  }, []);

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      pagination={false}
      size="small"
      scroll={{ x: 800 }}
      bordered
    />
  );
};

const getActionColor = (action) => {
  const colors = {
    [ACTIONS.VIEW]: 'blue',
    [ACTIONS.CREATE]: 'green',
    [ACTIONS.EDIT]: 'orange',
    [ACTIONS.DELETE]: 'red',
    [ACTIONS.APPROVE]: 'purple',
    [ACTIONS.CANCEL]: 'volcano',
    [ACTIONS.EXPORT]: 'cyan',
  };
  return colors[action] || 'default';
};

export default PermissionMatrix;
