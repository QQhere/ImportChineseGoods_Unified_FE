import { orderReturnApi } from '@customer/api/orderReturnApi';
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
  Empty,
} from 'antd';
import { SearchOutlined, FilterOutlined, EyeOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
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
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(false);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
    updateUrl,
  } = useFilterQuery({
    status: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    search: '',
  });

  // Set form values from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      form.setFieldsValue(filter);
      isInitialized.current = true;
    }
  }, [filter, form]);

  const statusOptions = [
    { label: 'Tất cả trạng thái', value: 'all' },
    { label: 'Chờ xử lý', value: 'pending' },
    { label: 'Đang xử lý', value: 'processing' },
    { label: 'Hoàn tất', value: 'completed' },
    { label: 'Đã hủy', value: 'cancelled' },
  ];

  const rangePresets = [
    { label: '7 ngày', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: '30 ngày', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: '90 ngày', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values, 1, pagination.pageSize);
    pagination.resetToFirstPage();
  };

  // Handle pagination changes and update URL
  const handlePageChange = (newPage, newPageSize) => {
    pagination.handlePageChange(newPage, newPageSize);
    updateUrl(filter, newPage, newPageSize || pagination.pageSize);
  };

  const handlePageSizeChange = (value) => {
    const newPageSize = parseInt(value);
    pagination.setPageSize(newPageSize);
    pagination.resetToFirstPage();
    updateUrl(filter, 1, newPageSize);
  };

  const fetchReturns = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderReturnApi.getMyReturns(pagination.page, pagination.pageSize);

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setReturns(
          (data?.returns || []).map((item, index) => ({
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
  }, [pagination.page, pagination.pageSize]);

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
        <Link to={`/customer/returns/${record.id}`}>
          <Text strong style={{ color: 'var(--customer-primary)' }}>
            {code}
          </Text>
        </Link>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      width: 150,
      render: (type) => APP_RESOURCE.returnType[type] || type,
    },
    {
      title: 'Đơn hàng gốc',
      width: 130,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.entity_type === 'order' ? 'Đơn hàng' : 'Ký gửi'}
          </Text>
          <Link
            to={
              record.entity_type === 'order'
                ? `/customer/orders/${record.order_id}`
                : `/customer/consignments/${record.consignment_id}`
            }
          >
            {record.order_id || record.consignment_id}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Số tiền hoàn',
      width: 140,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ color: 'var(--customer-primary)' }}>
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
      width: 110,
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          color="primary"
          variant="filled"
          onClick={() => navigate(`/customer/returns/${record.id}`)}
        >
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/customer">Trang chủ</Link> },
          { title: 'Hoàn tiền / Trả hàng' },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Đơn hoàn tiền / Trả hàng
      </Title>

      {/* Filter Card */}
      <Card
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFilter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item label="Trạng thái" name="status" style={{ marginBottom: 0, minWidth: 160 }}>
              <Select options={statusOptions} />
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
              <Input placeholder="Mã đơn hoàn tiền..." prefix={<SearchOutlined />} />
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
              onChange={handlePageSizeChange}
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
          scroll={{ x: 1100 }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: handlePageChange,
          }}
          loading={loading}
          locale={{
            emptyText: (
              <Empty
                description="Chưa có đơn hoàn tiền/trả hàng nào"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ),
          }}
        />
      </Card>
    </div>
  );
}

export default Returns;
