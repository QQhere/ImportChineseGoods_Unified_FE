import React, { useContext, useEffect, useState } from 'react';
import {
  DoubleRightOutlined,
  WalletOutlined,
  ShoppingCartOutlined,
  InboxOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Card, Divider, Flex, Layout, Row, Col, Statistic, Typography } from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';
import { Link, useSearchParams } from 'react-router-dom';
import { getData } from '@customer/api/getDataApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { useNotification } from '@shared/hooks/useNotification';

const { Title } = Typography;

const Homepage = () => {
  const { auth, appLoading, setAppLoading } = useContext(AuthContext);
  const { notification } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  const [balance, setBalance] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [consignmentsCount, setConsignmentsCount] = useState(0);
  const [complaintsCount, setComplaintsCount] = useState(0);

  // Show OAuth success notification
  useEffect(() => {
    const oauthSuccess = searchParams.get('oauth_success');
    if (oauthSuccess === 'true') {
      notification.success({
        message: 'Đăng nhập thành công',
        description: 'Chào mừng bạn đã đăng nhập bằng Google!',
      });
      // Remove the query param from URL
      searchParams.delete('oauth_success');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, notification]);

  useEffect(() => {
    setAppLoading(true);
    getData
      .overviewData()
      .then((res) => {
        if (res.status === 200) {
          setBalance(res.data?.balance);
          setOrdersCount(res.data?.ordersCount);
          setConsignmentsCount(res.data?.consignmentsCount);
          setComplaintsCount(res.data?.complaintsCount);
        } else {
          notification.error({
            message: 'Lấy thông tin thất bại',
            description: res?.RM ?? 'error',
          });
        }
      })
      .catch((err) => {
        if (import.meta.env.DEV) {
          console.error('Error fetching statistics:', err);
        }
        notification.error({
          message: 'Lấy thông tin thất bại',
          description: err?.RM ?? 'error',
        });
      })
      .finally(() => {
        setAppLoading(false);
      });
  }, []);

  const statsData = [
    {
      title: 'Số dư tài khoản',
      value: balance,
      formatter: (val) => formatUnit.moneyVN(val),
      icon: <WalletOutlined style={{ fontSize: '32px', color: 'var(--customer-primary)' }} />,
      link: '/customer/transactions',
      color: 'var(--customer-primary)',
    },
    {
      title: 'Đơn đặt hàng',
      value: ordersCount,
      suffix: 'đơn',
      icon: <ShoppingCartOutlined style={{ fontSize: '32px', color: 'var(--color-success)' }} />,
      link: '/customer/orders',
      color: 'var(--color-success)',
    },
    {
      title: 'Đơn ký gửi',
      value: consignmentsCount,
      suffix: 'đơn',
      icon: <InboxOutlined style={{ fontSize: '32px', color: 'var(--color-info)' }} />,
      link: '/customer/consignments',
      color: 'var(--color-info)',
    },
    {
      title: 'Khiếu nại',
      value: complaintsCount,
      suffix: 'khiếu nại',
      icon: <WarningOutlined style={{ fontSize: '32px', color: 'var(--color-warning)' }} />,
      link: '/customer/complaints',
      color: 'var(--color-warning)',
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
            title: 'Tổng quan',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        Chào mừng, {auth?.user?.name || 'Khách hàng'}!
      </Title>

      <Row gutter={[16, 16]}>
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              loading={appLoading}
              styles={{
                body: {
                  padding: 'var(--spacing-xl)',
                },
              }}
              style={{
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-card)',
                transition: 'var(--transition-all)',
                borderLeft: `4px solid ${stat.color}`,
                border: 'none',
              }}
              hoverable
            >
              <Flex
                justify="space-between"
                align="flex-start"
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      color: 'var(--color-text-secondary)',
                      fontSize: 'var(--font-size-sm)',
                      marginBottom: 'var(--spacing-sm)',
                    }}
                  >
                    {stat.title}
                  </div>
                  <Statistic
                    value={stat.value}
                    suffix={stat.suffix}
                    valueStyle={{
                      fontSize: 'var(--font-size-2xl)',
                      fontWeight: 'var(--font-weight-bold)',
                      color: stat.color,
                    }}
                    formatter={stat.formatter}
                  />
                </div>
                <div>{stat.icon}</div>
              </Flex>

              <Link
                to={stat.link}
                style={{
                  color: stat.color,
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 'var(--font-weight-medium)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                  marginTop: 'var(--spacing-md)',
                }}
              >
                Xem chi tiết <DoubleRightOutlined />
              </Link>
            </Card>
          </Col>
        ))}
      </Row>

      <Divider style={{ margin: 'var(--spacing-3xl) 0 var(--spacing-xl) 0' }} />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title="Hướng dẫn sử dụng"
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
              },
            }}
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
          >
            <ul
              style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}
            >
              <li>Thêm sản phẩm vào giỏ hàng từ trang "Thêm sản phẩm"</li>
              <li>Tạo đơn đặt hàng từ giỏ hàng</li>
              <li>Theo dõi đơn hàng tại trang "Đơn đặt hàng"</li>
              <li>Tạo đơn ký gửi khi hàng về kho Trung Quốc</li>
              <li>Nạp tiền và rút tiền tại trang "Ví của tôi"</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Thông báo"
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
              },
            }}
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
          >
            <ul
              style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}
            >
              <li>Vui lòng kiểm tra thông tin đơn hàng cẩn thận trước khi thanh toán</li>
              <li>Liên hệ hotline nếu cần hỗ trợ</li>
              <li>Cập nhật thông tin cá nhân để nhận được ưu đãi tốt nhất</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Homepage;
