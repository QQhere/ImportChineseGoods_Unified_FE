import React, { useContext, useEffect, useState } from 'react';
import {
  DoubleRightOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  InboxOutlined,
  WarningOutlined,
  FileTextOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Card, Col, Divider, Flex, Row, Statistic, Typography, notification } from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';
import { Link } from 'react-router-dom';
import { adminData } from '@admin/api/adminDataApi';
import { formatUnit } from '@shared/utils/formatUnit';

const { Title } = Typography;

const Homepage = () => {
  const { auth, appLoading, setAppLoading } = useContext(AuthContext);
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [consignmentsCount, setConsignmentsCount] = useState(0);
  const [complaintsCount, setComplaintsCount] = useState(0);
  const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
  const [warehouseVN, setWarehouseVN] = useState(0);
  const [warehouseTQ, setWarehouseTQ] = useState(0);

  useEffect(() => {
    setAppLoading(true);
    adminData
      .overviewData()
      .then((res) => {
        if (res.status === 200) {
          if (auth.user.role !== 'warehouse') {
            setDailyRevenue(res.data?.dailyRevenue || 0);
            setOrdersCount(res.data?.ordersCount || 0);
            setConsignmentsCount(res.data?.consignmentsCount || 0);
            setComplaintsCount(res.data?.complaintsCount || 0);
          } else {
            setDeliveryNoteCount(res.data?.deliveryNoteCount || 0);
            setWarehouseVN(res.data?.warehouseVN || 0);
            setWarehouseTQ(res.data?.warehouseTQ || 0);
          }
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

  // Stats data for non-warehouse roles
  const statsData = [
    {
      title: 'Doanh thu ngày',
      value: dailyRevenue,
      formatter: (val) => formatUnit.moneyVN(val),
      icon: <DollarOutlined style={{ fontSize: '32px', color: '#f093fb' }} />,
      link: '/admin/transactions',
      color: '#f093fb',
    },
    {
      title: 'Đơn đặt hàng chờ xử lý',
      value: ordersCount,
      suffix: 'đơn',
      icon: <ShoppingCartOutlined style={{ fontSize: '32px', color: 'var(--color-success)' }} />,
      link: '/admin/orders',
      color: 'var(--color-success)',
    },
    {
      title: 'Đơn ký gửi chờ xử lý',
      value: consignmentsCount,
      suffix: 'đơn',
      icon: <InboxOutlined style={{ fontSize: '32px', color: 'var(--color-info)' }} />,
      link: '/admin/consignments',
      color: 'var(--color-info)',
    },
    {
      title: 'Khiếu nại chờ xử lý',
      value: complaintsCount,
      suffix: 'khiếu nại',
      icon: <WarningOutlined style={{ fontSize: '32px', color: 'var(--color-warning)' }} />,
      link: '/admin/complaints',
      color: 'var(--color-warning)',
    },
  ];

  // Stats data for warehouse role
  const warehouseStatsData = [
    {
      title: 'Phiếu xuất hàng chưa xuất',
      value: deliveryNoteCount,
      suffix: 'phiếu',
      icon: <FileTextOutlined style={{ fontSize: '32px', color: '#f093fb' }} />,
      link: '/admin/warehouse-vn/delivery-notes',
      color: '#f093fb',
    },
    {
      title: 'Kho Việt Nam',
      value: warehouseVN,
      suffix: 'đơn',
      icon: <DatabaseOutlined style={{ fontSize: '32px', color: 'var(--color-success)' }} />,
      link: '/admin/warehouse-vn/management-bol',
      color: 'var(--color-success)',
    },
    {
      title: 'Kho Trung Quốc',
      value: warehouseTQ,
      suffix: 'đơn',
      icon: <DatabaseOutlined style={{ fontSize: '32px', color: 'var(--color-info)' }} />,
      link: '/admin/warehouse-tq/management-bol',
      color: 'var(--color-info)',
    },
  ];

  const displayStats = auth.user.role === 'warehouse' ? warehouseStatsData : statsData;

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Tổng quan',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        Chào mừng, {auth?.user?.name || 'Admin'}!
      </Title>

      <Row gutter={[16, 16]}>
        {displayStats.map((stat, index) => (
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
              <Flex justify="space-between" align="flex-start" style={{ marginBottom: 'var(--spacing-base)' }}>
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
            title="Hướng dẫn quản lý"
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
            }}
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
          >
            <ul style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}>
              <li>Quản lý đơn đặt hàng và cập nhật trạng thái đơn hàng</li>
              <li>Xử lý đơn ký gửi khi hàng về kho</li>
              <li>Theo dõi và giải quyết khiếu nại của khách hàng</li>
              <li>Quản lý thông tin khách hàng và giao dịch</li>
              <li>Cập nhật thông số hệ thống và tỷ giá</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Thông báo hệ thống"
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
            }}
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
          >
            <ul style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}>
              <li>Kiểm tra và xử lý đơn hàng chờ xử lý hàng ngày</li>
              <li>Cập nhật trạng thái đơn hàng kịp thời</li>
              <li>Theo dõi doanh thu và công nợ định kỳ</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
export default Homepage;
