import React, { useContext } from 'react';
import { DownOutlined, LogoutOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Dropdown, Space } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { APP_RESOURCE } from '@shared/constants/AppResource';

const Header = () => {
  const navigate = useNavigate();
  const { auth, logout } = useContext(AuthContext);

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
    },
  ];

  return (
    <div className="layoutHeader">
      <div className="layoutLogo">
        <div className="logo">
          <Link to="/admin/overview">
            <img src={APP_RESOURCE.logo} alt="logo" />
          </Link>
        </div>
      </div>
      <Dropdown
        menu={{
          items,
        }}
      >
        <a onClick={(e) => e.preventDefault()}>
          <Space>
            {auth.user.avatar ? (
              <Avatar src={auth.user.avatar} />
            ) : (
              <Avatar icon={<UserOutlined />} />
            )}
            {auth?.user?.name}
            <DownOutlined />
          </Space>
        </a>
      </Dropdown>
    </div>
  );
};

export default Header;
