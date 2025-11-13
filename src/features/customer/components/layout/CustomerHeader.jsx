import React, { useContext } from 'react';
import { DownOutlined, LogoutOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Dropdown, Space } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import { formatUnit } from '@shared/utils/formatUnit';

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
    },
  ];

  return (
    <div className="layoutHeader">
      <div className="layoutLogo">
        <div className="logo">
          <Link to="/customer/overview">
            <img src={APP_RESOURCE.logo} alt="logo" />
          </Link>
        </div>
        <p>Tỷ giá: {formatUnit.moneyVN(applicableRate)}</p>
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
