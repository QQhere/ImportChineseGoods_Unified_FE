import { Alert, Breadcrumb, Divider, Tabs } from 'antd';
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Information from './components/Information';
import ChangePassword from './components/ChangePassword';
import { useNotification } from '@shared/hooks/useNotification';

function InfoPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { notification } = useNotification();
  const [activeTab, setActiveTab] = useState('profile');
  const [showCompleteProfile, setShowCompleteProfile] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const tab = queryParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }

    const complete = queryParams.get('complete');
    const oauthSuccess = queryParams.get('oauth_success');

    if (complete === 'true') {
      setShowCompleteProfile(true);
      if (oauthSuccess === 'true') {
        notification.success({
          message: 'Đăng ký thành công',
          description: 'Vui lòng cập nhật số điện thoại để hoàn tất đăng ký.',
        });
      }
      searchParams.delete('complete');
      searchParams.delete('oauth_success');
      setSearchParams(searchParams, { replace: true });
    }
  }, [location.search]);

  const onChange = (key) => {
    setActiveTab(key);
  };

  const items = [
    {
      label: 'Thông tin tài khoản',
      key: 'profile',
      children: <Information />,
    },
    {
      label: 'Đổi mật khẩu',
      key: 'change-password',
      children: <ChangePassword />,
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: activeTab === 'profile' ? 'Thông tin tài khoản' : 'Đổi mật khẩu',
          },
        ]}
      />
      <Divider />
      {showCompleteProfile && (
        <Alert
          message="Hoàn tất đăng ký"
          description="Bạn đã đăng ký thành công bằng Google. Vui lòng cập nhật số điện thoại để hoàn tất thông tin tài khoản."
          type="info"
          showIcon
          closable
          onClose={() => setShowCompleteProfile(false)}
          style={{ marginBottom: 16 }}
        />
      )}
      <Tabs onChange={onChange} activeKey={activeTab} items={items} />
    </div>
  );
}

export default InfoPage;
