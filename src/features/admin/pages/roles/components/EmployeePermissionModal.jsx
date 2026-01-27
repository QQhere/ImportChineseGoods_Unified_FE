import React, { useState, useEffect } from 'react';
import {
  Modal,
  Spin,
  Typography,
  Descriptions,
  Divider,
  Button,
  Space,
  Alert,
  Tabs,
} from 'antd';
import { SaveOutlined, UndoOutlined } from '@ant-design/icons';
import { permissionApi } from '@admin/api/permissionApi';
import { isSuccess, getData, getMessage } from '@shared/utils/responseHelper';
import { ROLE_LABELS } from '@shared/constants/permissions';
import PermissionMatrix from './PermissionMatrix';
import { useNotification } from '@shared/hooks/useNotification';

const { Text, Title } = Typography;

/**
 * Modal quản lý custom permissions cho employee
 */
const EmployeePermissionModal = ({ open, employeeId, employeeName, onClose }) => {
  const { notification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [effectivePermissions, setEffectivePermissions] = useState([]);
  const [grantedPermissions, setGrantedPermissions] = useState([]);
  const [revokedPermissions, setRevokedPermissions] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch employee permissions
  useEffect(() => {
    if (open && employeeId) {
      fetchData();
    }
  }, [open, employeeId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await permissionApi.getEmployeePermissions(employeeId);
      if (isSuccess(res)) {
        const resData = getData(res);
        setData(resData);
        setEffectivePermissions(resData?.effectivePermissions || []);
        setGrantedPermissions(resData?.customPermissions?.granted || []);
        setRevokedPermissions(resData?.customPermissions?.revoked || []);
        setHasChanges(false);
      } else {
        notification.error({
          message: 'Lỗi',
          description: getMessage(res) || 'Lỗi khi tải dữ liệu',
        });
      }
    } catch (error) {
      console.error('Error fetching employee permissions:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi kết nối',
      });
    } finally {
      setLoading(false);
    }
  };

  // Tính toán effective permissions khi granted/revoked thay đổi
  useEffect(() => {
    if (data) {
      const rolePermissions = data.rolePermissions || [];
      const effective = new Set(rolePermissions);
      grantedPermissions.forEach((p) => effective.add(p));
      revokedPermissions.forEach((p) => effective.delete(p));
      setEffectivePermissions(Array.from(effective));
    }
  }, [grantedPermissions, revokedPermissions, data]);

  // Xử lý thay đổi effective permissions
  const handleEffectiveChange = (newEffective) => {
    if (!data) return;

    const rolePermissions = new Set(data.rolePermissions || []);
    const newGranted = [];
    const newRevoked = [];

    // Tìm các quyền được thêm (có trong effective nhưng không có trong role)
    newEffective.forEach((p) => {
      if (!rolePermissions.has(p)) {
        newGranted.push(p);
      }
    });

    // Tìm các quyền bị thu hồi (có trong role nhưng không có trong effective)
    rolePermissions.forEach((p) => {
      if (!newEffective.includes(p)) {
        newRevoked.push(p);
      }
    });

    setGrantedPermissions(newGranted);
    setRevokedPermissions(newRevoked);
    setHasChanges(true);
  };

  // Lưu changes
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await permissionApi.updateEmployeePermissions(
        employeeId,
        grantedPermissions,
        revokedPermissions
      );
      if (isSuccess(res)) {
        notification.success({
          message: 'Thành công',
          description: 'Đã lưu quyền cho nhân viên',
        });
        setHasChanges(false);
        fetchData(); // Reload để sync với server
      } else {
        notification.error({
          message: 'Lỗi',
          description: getMessage(res) || 'Lỗi khi lưu',
        });
      }
    } catch (error) {
      console.error('Error saving permissions:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi kết nối',
      });
    } finally {
      setSaving(false);
    }
  };

  // Reset về mặc định
  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await permissionApi.resetEmployeePermissions(employeeId);
      if (isSuccess(res)) {
        notification.success({
          message: 'Thành công',
          description: 'Đã đặt lại quyền về mặc định',
        });
        fetchData();
      } else {
        notification.error({
          message: 'Lỗi',
          description: getMessage(res) || 'Lỗi khi đặt lại',
        });
      }
    } catch (error) {
      console.error('Error resetting permissions:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi kết nối',
      });
    } finally {
      setSaving(false);
    }
  };

  const hasCustomPermissions = grantedPermissions.length > 0 || revokedPermissions.length > 0;

  return (
    <Modal
      title={`Phân quyền cho: ${employeeName || 'Nhân viên'}`}
      open={open}
      onCancel={onClose}
      width={900}
      rootClassName="admin-modal-confirm"
      footer={
        <Space>
          <Button onClick={onClose}>Đóng</Button>
          <Button
            icon={<UndoOutlined />}
            onClick={handleReset}
            loading={saving}
            disabled={!hasCustomPermissions}
          >
            Đặt lại mặc định
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleSave}
            loading={saving}
            disabled={!hasChanges}
          >
            Lưu thay đổi
          </Button>
        </Space>
      }
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : data ? (
        <>
          <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Nhân viên">{data.employee?.name}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">
              {ROLE_LABELS[data.employee?.role] || data.employee?.role}
            </Descriptions.Item>
            <Descriptions.Item label="Quyền từ vai trò">
              {data.rolePermissions?.length || 0} quyền
            </Descriptions.Item>
            <Descriptions.Item label="Quyền hiệu lực">
              {effectivePermissions.length} quyền
            </Descriptions.Item>
          </Descriptions>

          {hasCustomPermissions && (
            <Alert
              message="Nhân viên này có quyền tùy chỉnh"
              description={
                <div>
                  {grantedPermissions.length > 0 && (
                    <div>
                      <Text type="success">+ Thêm: </Text>
                      {grantedPermissions.join(', ')}
                    </div>
                  )}
                  {revokedPermissions.length > 0 && (
                    <div>
                      <Text type="danger">- Bỏ: </Text>
                      {revokedPermissions.join(', ')}
                    </div>
                  )}
                </div>
              }
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Divider orientation="left">Ma trận quyền hiệu lực</Divider>

          <PermissionMatrix
            permissions={effectivePermissions}
            onChange={handleEffectiveChange}
            disabled={saving}
          />
        </>
      ) : null}
    </Modal>
  );
};

export default EmployeePermissionModal;
