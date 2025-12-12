import { orderReturnApi } from '@admin/api/orderReturnApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import {
  Breadcrumb,
  DatePicker,
  Button,
  Card,
  Flex,
  Select,
  Table,
  Form,
  Input,
  Space,
  Typography,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  ReloadOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { formatUnit } from '@shared/utils/formatUnit';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Returns() {
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    status: 'all',
    type: 'all',
    refund_status: 'all',
    search: '',
  });

  const statusOptions = [
    { label: 'Tất cả trạng thái', value: 'all' },
    { label: 'Chờ xử lý', value: 'pending' },
    { label: 'Đang xử lý', value: 'processing' },
    { label: 'Hoàn tất', value: 'completed' },
    { label: 'Đã hủy', value: 'cancelled' },
  ];

  const typeOptions = [
    { label: 'Tất cả loại', value: 'all' },
    { label: 'Chỉ hoàn tiền', value: 'refund_only' },
    { label: 'Trả hàng + Hoàn tiền', value: 'return_refund' },
  ];

  const refundStatusOptions = [
    { label: 'Tất cả TT hoàn tiền', value: 'all' },
    { label: 'Chờ hoàn tiền', value: 'pending' },
    { label: 'Hoàn một phần', value: 'partial_refunded' },
    { label: 'Đã hoàn tiền', value: 'refunded' },
  ];

  const rangePresets = [
    { label: '7 ngày', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: '14 ngày', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: '30 ngày', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: '90 ngày', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  const fetchStats = useCallback(async () => {
    try {
      const response = await orderReturnApi.getOrderReturnStats();
      if (isSuccessResponse(response)) {
        const data = getData(response);
        // Transform byStatus array to object for easier access
        const statusCounts = {};
        (data?.byStatus || []).forEach((item) => {
          statusCounts[item.status] = parseInt(item.count, 10);
        });
        setStats({
          pending: statusCounts.pending || 0,
          processing: statusCounts.processing || 0,
          completed: statusCounts.completed || 0,
          cancelled: statusCounts.cancelled || 0,
          totalRefunded: data?.totalRefunded || 0,
          pendingRefund: data?.pendingRefund || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  const fetchReturns = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderReturnApi.queryOrderReturns(
        query,
        pagination.page,
        pagination.pageSize
      );

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setReturns(
          (data?.orderReturns || []).map((item, index) => ({
            ...item,
            key: index + 1,
          }))
        );
        pagination.setTotal(data?.total || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchReturns();
  }, [fetchReturns]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      width: 60,
      render: (_, record) => (pagination.page - 1) * pagination.pageSize + record.key,
    },
    {
      title: 'Mã đơn',
      dataIndex: 'id',
      width: 120,
      render: (code, record) => (
        <Link to={`/admin/returns/${record.id}`}>
          <Text strong style={{ color: 'var(--admin-primary)' }}>
            {code}
          </Text>
        </Link>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      width: 140,
      render: (type) => APP_RESOURCE.returnType[type] || type,
    },
    {
      title: 'Đối tượng',
      width: 130,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.entity_type === 'order' ? 'Đơn hàng' : 'Ký gửi'}
          </Text>
          <Link
            to={
              record.entity_type === 'order'
                ? `/admin/orders/${record.order_id}`
                : `/admin/consignments/${record.consignment_id}`
            }
          >
            {record.order_id || record.consignment_id}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Khách hàng',
      width: 150,
      render: (_, record) => {
        const customer = record.order?.customer || record.consignment?.customer;
        return customer ? (
          <Space direction="vertical" size={0}>
            <Text>{customer.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {customer.id}
            </Text>
          </Space>
        ) : (
          '-'
        );
      },
    },
    {
      title: 'Số tiền hoàn',
      width: 130,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ color: 'var(--admin-primary)' }}>
            {formatUnit.moneyVN(record.refund_amount)}
          </Text>
          {record.refunded_amount > 0 && (
            <Text type="success" style={{ fontSize: 12 }}>
              Đã hoàn: {formatUnit.moneyVN(record.refunded_amount)}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'TT Trả hàng',
      dataIndex: 'return_status',
      width: 120,
      render: (status) => {
        if (status === 'not_required') return <Text type="secondary">-</Text>;
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : status;
      },
    },
    {
      title: 'TT Hoàn tiền',
      dataIndex: 'refund_status',
      width: 120,
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : status;
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : status;
      },
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      width: 100,
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          color="primary"
          variant="filled"
          onClick={() => navigate(`/admin/returns/${record.id}`)}
        >
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[{ title: <Link to="/admin/overview">Trang chủ</Link> }, { title: 'Đơn hoàn trả' }]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          Quản lý Đơn hoàn trả
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/returns/create')}
        >
          Tạo đơn hoàn trả
        </Button>
      </Flex>

      {/* Stats Cards */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: 'var(--spacing-lg)' }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Chờ xử lý"
                value={stats.pending || 0}
                prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Đang xử lý"
                value={stats.processing || 0}
                prefix={<ReloadOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Hoàn tất"
                value={stats.completed || 0}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Tổng hoàn tiền"
                value={stats.totalRefunded || 0}
                prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                formatter={(value) => formatUnit.moneyVN(value)}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Filter Card */}
      <Card
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
      >
        <Form layout="vertical" onFinish={handleFilter} initialValues={filter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item label="Trạng thái" name="status" style={{ marginBottom: 0, minWidth: 160 }}>
              <Select options={statusOptions} />
            </Form.Item>
            <Form.Item label="Loại đơn" name="type" style={{ marginBottom: 0, minWidth: 160 }}>
              <Select options={typeOptions} />
            </Form.Item>
            <Form.Item
              label="TT Hoàn tiền"
              name="refund_status"
              style={{ marginBottom: 0, minWidth: 160 }}
            >
              <Select options={refundStatusOptions} />
            </Form.Item>
            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, minWidth: 280 }}
            >
              <RangePicker presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Tìm kiếm"
              name="search"
              style={{ marginBottom: 0, flex: 1, minWidth: 200 }}
            >
              <Input placeholder="Mã đơn, mã khách hàng..." prefix={<SearchOutlined />} />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Lọc
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      </Card>

      {/* Table Card */}
      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
      >
        <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-md)' }}>
          <Text type="secondary">
            Hiển thị {pagination.startResult} - {pagination.endResult} trong tổng{' '}
            <Text strong>{pagination.total}</Text> kết quả
          </Text>
          <Flex gap="small" align="center">
            <Text type="secondary">Hiển thị:</Text>
            <Select
              value={pagination.pageSize.toString()}
              style={{ width: 120 }}
              onChange={(value) => {
                pagination.setPageSize(parseInt(value));
                pagination.resetToFirstPage();
              }}
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
                value: size.toString(),
                label: `${size} / trang`,
              }))}
            />
          </Flex>
        </Flex>

        <Table
          columns={columns}
          dataSource={returns}
          bordered
          scroll={{ x: 1400 }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.handlePageChange,
          }}
          loading={loading}
        />
      </Card>
    </div>
  );
}

export default Returns;
