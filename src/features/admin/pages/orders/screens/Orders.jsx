import React, { useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb, Card, Flex, Form, Input, DatePicker, Select, Button, Typography } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

import { orderApi } from '@admin/api/orderApi';
import OrdersList from '../components/OrderList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Orders() {
  const [form] = Form.useForm();
  const isInitialized = useRef(false);

  // Use custom hooks for pagination and filtering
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

  const [orders, setOrders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  // Set form values from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      form.setFieldsValue(filter);
      isInitialized.current = true;
    }
  }, [filter, form]);

  const options = [
    { label: 'Chờ cọc', value: 'waiting_deposit' },
    { label: 'Đã cọc', value: 'deposited' },
    { label: 'Đang đặt hàng', value: 'ordering' },
    { label: 'Đã đặt hàng', value: 'ordered' },
    { label: 'Shop gửi hàng', value: 'shop_shipping' },
    { label: 'Kho TQ nhận', value: 'source_warehouse_received' },
    { label: 'Đang trung chuyển', value: 'in_transit' },
    { label: 'Kho VN nhận', value: 'destination_warehouse_received' },
    { label: 'Chờ xuất kho', value: 'waiting_export' },
    { label: 'Đã xuất kho', value: 'exported' },
    { label: 'Đã hủy', value: 'cancelled' },
    { label: 'Tất cả trạng thái', value: 'all' },
  ];

  const rangePresets = [
    { label: 'Last 7 Days', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: 'Last 14 Days', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: 'Last 30 Days', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: 'Last 90 Days', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  // Fetch orders with useCallback to prevent unnecessary re-renders
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderApi.queryOrder(query, pagination.page, pagination.pageSize);

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setOrders(data?.orders?.rows || []);
        pagination.setTotal(data?.orders?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi khi lấy dữ liệu đơn hàng');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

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

  return (
    <div>
      <Breadcrumb
        items={[{ title: <Link to="/admin/overview">Trang chủ</Link> }, { title: 'Đơn đặt hàng' }]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Quản lý đơn đặt hàng
      </Title>

      <Card
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFilter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Trạng thái"
              name="status"
              style={{ marginBottom: 0, minWidth: '200px' }}
            >
              <Select options={options} placeholder="Chọn trạng thái" />
            </Form.Item>
            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, minWidth: '300px' }}
            >
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Từ khóa"
              name="search"
              style={{ marginBottom: 0, flex: 1, minWidth: '250px' }}
            >
              <Input placeholder="Nhập mã đơn, tên khách hàng..." prefix={<SearchOutlined />} />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Lọc
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      </Card>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <OrdersList
          data={orders}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={handlePageChange}
          headerExtra={
            <Flex justify="space-between" align="center" style={{ flex: 1 }}>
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
          }
        />
      </Card>
    </div>
  );
}

export default Orders;
