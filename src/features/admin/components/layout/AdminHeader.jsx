import React, { useContext } from 'react';
import {
  DownOutlined,
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
  HomeOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { Avatar, Dropdown, Space, Typography, Select, Divider } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import { useWarehouse } from '@admin/contexts/WarehouseContext';

const { Text } = Typography;

const Header = () => {
  const navigate = useNavigate();
  const { auth, logout } = useContext(AuthContext);
  const {
    selectedChinaWarehouse,
    selectedVietnamWarehouse,
    chinaWarehouses,
    vietnamWarehouses,
    selectWarehouse,
    loading: warehouseLoading,
  } = useWarehouse();

  const items = [
    {
      label: <Link to="/admin/information?tab=profile">Thông tin cá nhân</Link>,
      key: 'profile',
      icon: <UserOutlined />,
    },
    {
      label: <Link to="/admin/information?tab=change-password">Đổi mật khẩu</Link>,
      key: 'change-password',
      icon: <SettingOutlined />,
    },
    {
      type: 'divider',
    },
    {
      label: (
        <span
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
        >
          Đăng xuất
        </span>
      ),
      key: 'logout',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  return (
    <div className="layoutHeader">
      <div className="layoutHeaderLeft">
        <div className="logo">
          <Link to="/admin/overview">
            <img src={APP_RESOURCE.logo} alt="logo" />
          </Link>
        </div>
      </div>

      <div className="layoutHeaderCenter">
        <Space size="middle" split={<Divider type="vertical" style={{ height: 24, margin: 0 }} />}>
          <Space size="small" style={{ minWidth: 0 }}>
            <HomeOutlined style={{ color: '#fa8c16', flexShrink: 0 }} />
            <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)', whiteSpace: 'nowrap' }}>
              Kho TQ:
            </Text>
            <Select
              size="small"
              style={{ minWidth: 120, maxWidth: 200 }}
              placeholder="Chọn kho TQ"
              loading={warehouseLoading}
              value={selectedChinaWarehouse?.id}
              onChange={(value) => {
                const warehouse = chinaWarehouses.find((w) => w.id === value);
                selectWarehouse('china', warehouse);
              }}
              options={chinaWarehouses.map((w) => ({
                value: w.id,
                label: `${w.code} - ${w.name}`,
              }))}
            />
          </Space>

          <Space size="small" style={{ minWidth: 0 }}>
            <EnvironmentOutlined style={{ color: '#1890ff', flexShrink: 0 }} />
            <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)', whiteSpace: 'nowrap' }}>
              Kho VN:
            </Text>
            <Select
              size="small"
              style={{ minWidth: 120, maxWidth: 200 }}
              placeholder="Chọn kho VN"
              loading={warehouseLoading}
              value={selectedVietnamWarehouse?.id}
              onChange={(value) => {
                const warehouse = vietnamWarehouses.find((w) => w.id === value);
                selectWarehouse('vietnam', warehouse);
              }}
              options={vietnamWarehouses.map((w) => ({
                value: w.id,
                label: `${w.code} - ${w.name}`,
              }))}
            />
          </Space>
        </Space>
      </div>

      <div className="layoutHeaderRight">
        <Dropdown
          menu={{
            items,
          }}
          placement="bottomRight"
          trigger={['click']}
        >
          <div className="userProfile">
            <Space size="small">
              {auth.user.avatar ? (
                <Avatar src={auth.user.avatar} size="large" />
              ) : (
                <Avatar
                  icon={<UserOutlined />}
                  size="large"
                  style={{
                    background: 'var(--admin-gradient)',
                    border: 'none',
                  }}
                />
              )}
              <div className="userInfo">
                <Text strong style={{ fontSize: 'var(--font-size-sm)' }}>
                  {auth?.user?.name}
                </Text>
                <Text
                  type="secondary"
                  style={{ fontSize: 'var(--font-size-xs)', display: 'block' }}
                >
                  {auth?.user?.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
                </Text>
              </div>
              <DownOutlined
                style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}
              />
            </Space>
          </div>
        </Dropdown>
      </div>
    </div>
  );
};

export default Header;
