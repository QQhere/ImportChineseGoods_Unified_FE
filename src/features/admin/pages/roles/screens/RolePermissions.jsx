import React, { useState, useEffect, useCallback } from 'react';
import {
  Breadcrumb,
  Card,
  Tabs,
  Button,
  Space,
  Typography,
  Spin,
  Descriptions,
  Alert,
} from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { permissionApi } from '@admin/api/permissionApi';
import { isSuccess, getData, getMessage } from '@shared/utils/responseHelper';
import { ROLE_LABELS } from '@shared/constants/permissions';
import { useNotification } from '@shared/hooks/useNotification';
import PermissionMatrix from '../components/PermissionMatrix';

const { Title, Text } = Typography;

function RolePermissions() {
  const { notification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [activeRole, setActiveRole] = useState('admin');
  const [hasChanges, setHasChanges] = useState({});

  // Fetch role permissions
  const fetchRolePermissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await permissionApi.getRolePermissions();
      if (isSuccess(res)) {
        const data = getData(res);
        setRolePermissions(data || []);
        // Reset changes tracking
        const changes = {};
        (data || []).forEach((rp) => {
          changes[rp.role] = false;
        });
        setHasChanges(changes);
      } else {
        notification.error({
          message: 'Lỗi',
          description: getMessage(res) || 'Lỗi khi tải dữ liệu',
        });
      }
    } catch (error) {
      console.error('Error fetching role permissions:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi kết nối',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRolePermissions();
  }, [fetchRolePermissions]);

  // Xử lý khi permissions thay đổi
  const handlePermissionsChange = (role, newPermissions) => {
    setRolePermissions((prev) =>
      prev.map((rp) => (rp.role === role ? { ...rp, permissions: newPermissions } : rp))
    );
    setHasChanges((prev) => ({ ...prev, [role]: true }));
  };

  // Lưu permissions cho một role
  const handleSave = async (role) => {
    const roleData = rolePermissions.find((rp) => rp.role === role);
    if (!roleData) return;

    setSaving(true);
    try {
      const res = await permissionApi.updateRolePermissions(role, roleData.permissions);
      if (isSuccess(res)) {
        notification.success({
          message: 'Thành công',
          description: `Đã lưu quyền cho vai trò "${ROLE_LABELS[role]}"`,
        });
        setHasChanges((prev) => ({ ...prev, [role]: false }));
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

  // Seed default permissions
  const handleSeedDefaults = async () => {
    setSaving(true);
    try {
      const res = await permissionApi.seedPermissions();
      if (isSuccess(res)) {
        notification.success({
          message: 'Thành công',
          description: 'Đã khởi tạo quyền mặc định',
        });
        fetchRolePermissions();
      } else {
        notification.error({
          message: 'Lỗi',
          description: getMessage(res) || 'Lỗi khi khởi tạo',
        });
      }
    } catch (error) {
      console.error('Error seeding permissions:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi kết nối',
      });
    } finally {
      setSaving(false);
    }
  };

  // Tạo items cho Tabs
  const tabItems = rolePermissions.map((rp) => ({
    key: rp.role,
    label: (
      <Space>
        {ROLE_LABELS[rp.role] || rp.role}
        {hasChanges[rp.role] && <span style={{ color: 'red' }}>*</span>}
      </Space>
    ),
    children: (
      <div>
        <Descriptions
          bordered
          size="small"
          column={1}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Descriptions.Item label="Vai trò">{ROLE_LABELS[rp.role] || rp.role}</Descriptions.Item>
          <Descriptions.Item label="Mô tả">{rp.description || 'Chưa có mô tả'}</Descriptions.Item>
          <Descriptions.Item label="Số quyền">
            {rp.permissions?.length || 0} quyền
          </Descriptions.Item>
          <Descriptions.Item label="Nguồn">
            {rp.isFromDB ? (
              <Text type="success">Từ Database</Text>
            ) : (
              <Text type="warning">Mặc định (chưa lưu)</Text>
            )}
          </Descriptions.Item>
        </Descriptions>

        {rp.role === 'admin' && (
          <Alert
            message="Vai trò Admin"
            description="Admin có toàn quyền trong hệ thống. Việc thay đổi quyền của Admin không ảnh hưởng vì Admin luôn bypass kiểm tra quyền."
            type="info"
            showIcon
            style={{ marginBottom: 'var(--spacing-md)' }}
          />
        )}

        <PermissionMatrix
          permissions={rp.permissions || []}
          onChange={(newPermissions) => handlePermissionsChange(rp.role, newPermissions)}
          disabled={saving}
        />

        <div style={{ marginTop: 'var(--spacing-md)', textAlign: 'right' }}>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={() => handleSave(rp.role)}
            loading={saving}
            disabled={!hasChanges[rp.role]}
          >
            Lưu thay đổi
          </Button>
        </div>
      </div>
    ),
  }));

  return (
    <div>
      <Breadcrumb
        items={[{ title: <Link to="/admin/overview">Trang chủ</Link> }, { title: 'Phân quyền' }]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--spacing-lg)',
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Quản lý phân quyền theo vai trò
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchRolePermissions} loading={loading}>
            Tải lại
          </Button>
          <Button onClick={handleSeedDefaults} loading={saving}>
            Khởi tạo mặc định
          </Button>
        </Space>
      </div>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Tabs activeKey={activeRole} onChange={setActiveRole} items={tabItems} type="card" />
        )}
      </Card>
    </div>
  );
}

export default RolePermissions;
