import React, { useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb, Divider, Flex, Form, Input, DatePicker, Select, Button } from 'antd';
import dayjs from 'dayjs';

import { orderApi } from '@admin/api/orderApi';
import OrdersList from '../components/OrderList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;

function Orders() {
  // Use custom hooks for pagination and filtering
  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    status: 'all',
  });

  const [orders, setOrders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const options = [
    { label: 'Chờ cọc', value: 'waiting_deposit' },
    { label: 'Đã cọc', value: 'deposited' },
    { label: 'Đang đặt hàng', value: 'ordering' },
    { label: 'Đã đặt hàng', value: 'ordered' },
    { label: 'Shop gửi hàng', value: 'shop_shipping' },
    { label: 'Kho Trung Quốc nhận', value: 'china_warehouse_received' },
    { label: 'Kho Việt Nam nhận', value: 'vietnam_warehouse_received' },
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
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  return (
    <div>
      <Breadcrumb
        items={[{ title: <Link to="/admin/overview">Trang chủ</Link> }, { title: 'Đơn đặt hàng' }]}
      />
      <Divider />

      <Form
        layout="inline"
        onFinish={handleFilter}
        style={{ marginBottom: '16px' }}
        initialValues={filter}
      >
        <Form.Item label="Trạng thái" name="status">
          <Select options={options} style={{ width: '200px' }} />
        </Form.Item>
        <Form.Item label="Thời gian" name="dateRange">
          <RangePicker allowClear={false} presets={rangePresets} />
        </Form.Item>
        <Form.Item label="Từ khóa" name="search">
          <Input placeholder="Nhập từ khóa" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            Lọc
          </Button>
        </Form.Item>
      </Form>

      <Flex justify="space-between" align="center" style={{ margin: '10px' }}>
        <p>
          Hiển thị từ {pagination.startResult} đến {pagination.endResult} trong tổng{' '}
          {pagination.total} kết quả
        </p>

        <div>
          Hiển thị:
          <Select
            value={pagination.pageSize.toString()}
            style={{ width: 120 }}
            onChange={(value) => {
              pagination.setPageSize(parseInt(value));
              pagination.resetToFirstPage();
            }}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size.toString(),
              label: `${size} / page`,
            }))}
          />
        </div>
      </Flex>

      <OrdersList
        data={orders}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.handlePageChange}
      />
    </div>
  );
}

export default Orders;
