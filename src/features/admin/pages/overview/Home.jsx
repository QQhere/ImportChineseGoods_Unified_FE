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
import {
  Breadcrumb,
  Card,
  Col,
  Divider,
  Flex,
  Row,
  Statistic,
  Typography,
  Select,
  Spin,
} from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';
import { useNotification } from '@shared/hooks/useNotification';
import { Link } from 'react-router-dom';
import { adminData } from '@admin/api/adminDataApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { Line, Column } from '@ant-design/charts';

const { Title, Text } = Typography;

// Mapping trạng thái sang tiếng Việt
const statusMapping = {
  waiting_deposit: 'Chờ đặt cọc',
  deposited: 'Đã đặt cọc',
  ordering: 'Đang đặt hàng',
  ordered: 'Đã đặt hàng',
  source_warehouse_received: 'Kho TQ nhận',
  in_transit: 'Đang vận chuyển',
  destination_warehouse_received: 'Kho VN nhận',
  exported: 'Đã xuất kho',
  completed: 'Hoàn thành',
  returned: 'Đã trả hàng',
};

const Homepage = () => {
  const { auth, appLoading, setAppLoading } = useContext(AuthContext);
  const { notification } = useNotification();
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [consignmentsCount, setConsignmentsCount] = useState(0);
  const [complaintsCount, setComplaintsCount] = useState(0);
  const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
  const [warehouseVN, setWarehouseVN] = useState(0);
  const [warehouseTQ, setWarehouseTQ] = useState(0);

  // Chart data states
  const [chartLoading, setChartLoading] = useState(false);
  const [revenueData, setRevenueData] = useState([]);
  const [ordersData, setOrdersData] = useState([]);
  const [orderStatusStats, setOrderStatusStats] = useState([]);
  const [consignmentStatusStats, setConsignmentStatusStats] = useState([]);
  const [chartDays, setChartDays] = useState(7);

  const isAdmin = auth.user?.role === 'admin' || auth.user?.role === 'accountant';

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

  // Fetch chart data for admin/accountant only
  useEffect(() => {
    if (isAdmin) {
      fetchChartData();
    }
  }, [isAdmin, chartDays]);

  const fetchChartData = async () => {
    setChartLoading(true);
    try {
      const res = await adminData.getChartData(chartDays);
      if (res.status === 200) {
        setRevenueData(res.data?.revenueData || []);
        setOrdersData(res.data?.ordersData || []);
        setOrderStatusStats(res.data?.orderStatusStats || []);
        setConsignmentStatusStats(res.data?.consignmentStatusStats || []);
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Error fetching chart data:', err);
      }
    } finally {
      setChartLoading(false);
    }
  };

  // Chuẩn bị dữ liệu cho biểu đồ doanh thu (Line chart)
  const revenueChartData = revenueData.flatMap((item) => [
    {
      date: item.date.substring(5), // MM-DD
      value: item.orderRevenue,
      type: 'Đơn đặt hàng',
    },
    {
      date: item.date.substring(5),
      value: item.consignmentRevenue,
      type: 'Đơn ký gửi',
    },
  ]);

  // Chuẩn bị dữ liệu cho biểu đồ số lượng đơn (Column chart)
  const ordersChartData = ordersData.flatMap((item) => [
    {
      date: item.date.substring(5),
      value: item.orderCount,
      type: 'Đơn đặt hàng',
    },
    {
      date: item.date.substring(5),
      value: item.consignmentCount,
      type: 'Đơn ký gửi',
    },
  ]);

  // Chuẩn bị dữ liệu cho biểu đồ trạng thái đơn hàng
  const statusChartData = [
    ...orderStatusStats.map((item) => ({
      status: statusMapping[item.status] || item.status,
      value: parseInt(item.count),
      type: 'Đơn đặt hàng',
    })),
    ...consignmentStatusStats.map((item) => ({
      status: statusMapping[item.status] || item.status,
      value: parseInt(item.count),
      type: 'Đơn ký gửi',
    })),
  ];

  // Màu sắc đồng bộ cho tất cả biểu đồ
  const chartColors = ['#52c41a', '#1890ff']; // Đơn đặt hàng: xanh lá, Đơn ký gửi: xanh dương

  // Config cho biểu đồ doanh thu
  const revenueChartConfig = {
    data: revenueChartData,
    xField: 'date',
    yField: 'value',
    colorField: 'type',
    shapeField: 'smooth',
    style: {
      lineWidth: 3,
    },
    point: {
      shapeField: 'circle',
      sizeField: 4,
    },
    scale: {
      color: {
        range: chartColors,
      },
    },
    axis: {
      y: {
        labelFormatter: (v) => formatUnit.moneyVN(v),
      },
    },
    tooltip: {
      items: [
        {
          channel: 'y',
          valueFormatter: (v) => formatUnit.moneyVN(v),
        },
      ],
    },
    legend: {
      position: 'top',
    },
  };

  // Config cho biểu đồ số lượng đơn
  const ordersChartConfig = {
    data: ordersChartData,
    xField: 'date',
    yField: 'value',
    colorField: 'type',
    group: true,
    scale: {
      color: {
        range: chartColors,
      },
    },
    legend: {
      position: 'top',
    },
    label: false,
  };

  // Config cho biểu đồ trạng thái
  const statusChartConfig = {
    data: statusChartData,
    xField: 'status',
    yField: 'value',
    colorField: 'type',
    group: true,
    scale: {
      color: {
        range: chartColors,
      },
    },
    legend: {
      position: 'top',
    },
    label: false,
  };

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

      {/* Charts section - only for admin/accountant */}
      {isAdmin && (
        <>
          <Divider style={{ margin: 'var(--spacing-3xl) 0 var(--spacing-xl) 0' }} />

          <Flex
            justify="space-between"
            align="center"
            style={{ marginBottom: 'var(--spacing-lg)' }}
          >
            <Title level={4} style={{ margin: 0 }}>
              Biểu đồ thống kê
            </Title>
            <Flex align="center" gap="small">
              <Text type="secondary">Thời gian:</Text>
              <Select
                value={chartDays}
                onChange={setChartDays}
                style={{ width: 120 }}
                options={[
                  { value: 7, label: '7 ngày' },
                  { value: 14, label: '14 ngày' },
                  { value: 30, label: '30 ngày' },
                  { value: 90, label: '90 ngày' },
                ]}
              />
            </Flex>
          </Flex>

          <Row gutter={[16, 16]}>
            {/* Biểu đồ doanh thu */}
            <Col xs={24} lg={12}>
              <Card
                title="Doanh thu theo ngày"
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
                {chartLoading ? (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Spin />
                  </Flex>
                ) : revenueChartData.length > 0 ? (
                  <Line {...revenueChartConfig} height={300} />
                ) : (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Text type="secondary">Chưa có dữ liệu</Text>
                  </Flex>
                )}
              </Card>
            </Col>

            {/* Biểu đồ số lượng đơn */}
            <Col xs={24} lg={12}>
              <Card
                title="Số lượng đơn hàng mới theo ngày"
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
                {chartLoading ? (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Spin />
                  </Flex>
                ) : ordersChartData.length > 0 ? (
                  <Column {...ordersChartConfig} height={300} />
                ) : (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Text type="secondary">Chưa có dữ liệu</Text>
                  </Flex>
                )}
              </Card>
            </Col>

            {/* Biểu đồ trạng thái đơn */}
            <Col xs={24}>
              <Card
                title="Phân bố đơn hàng theo trạng thái"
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
                {chartLoading ? (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Spin />
                  </Flex>
                ) : statusChartData.length > 0 ? (
                  <Column {...statusChartConfig} height={300} />
                ) : (
                  <Flex justify="center" align="center" style={{ height: 300 }}>
                    <Text type="secondary">Chưa có dữ liệu</Text>
                  </Flex>
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}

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
            <ul
              style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}
            >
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
            <ul
              style={{ paddingLeft: 'var(--spacing-lg)', lineHeight: 'var(--line-height-relaxed)' }}
            >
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
