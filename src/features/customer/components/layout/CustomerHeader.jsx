import React, { useContext } from 'react';
import {
  DownOutlined,
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import { Avatar, Dropdown, Space, Typography, Divider } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import { formatUnit } from '@shared/utils/formatUnit';

const { Text } = Typography;

const Header = () => {
  const navigate = useNavigate();
  const { auth, applicableRate, logout } = useContext(AuthContext);

  const items = [
    {
      label: <Link to="/customer/information?tab=profile">Thông tin cá nhân</Link>,
      key: 'profile',
      icon: <UserOutlined />,
    },
    {
      label: <Link to="/customer/information?tab=change-password">Đổi mật khẩu</Link>,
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
            navigate('/login');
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
          <Link to="/customer/overview">
            <img src={APP_RESOURCE.logo} alt="logo" />
          </Link>
        </div>
        <Divider type="vertical" style={{ height: '40px', margin: '0 var(--spacing-xl)' }} />
        <div
          className="exchangeRate"
          style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--spacing-xs)' }}
        >
          <Text
            style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}
          >
            Tỷ giá:
          </Text>
          <Text strong>{formatUnit.moneyVN(applicableRate)}</Text>
        </div>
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
                    background: 'var(--customer-gradient)',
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
                  Khách hàng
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
