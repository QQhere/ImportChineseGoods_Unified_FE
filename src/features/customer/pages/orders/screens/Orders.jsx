import { orderApi } from '@customer/api/orderApi';
import { Breadcrumb, Flex, Select, Typography, Card, Space, Statistic } from 'antd';
import { ShoppingOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import OrdersList from '../components/OrderList';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderApi.getAllOrder(pagination.page, pagination.pageSize);

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setOrders(data?.orders?.rows || []);
        pagination.setTotal(data?.orders?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: 'Đơn đặt hàng',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <ShoppingOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Đơn đặt hàng
      </Title>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
          marginBottom: 'var(--spacing-lg)',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="middle">
          <Space size="large">
            <Statistic
              title="Tổng đơn hàng"
              value={pagination.total}
              suffix="đơn"
              valueStyle={{
                fontSize: 'var(--font-size-xl)',
                color: 'var(--customer-primary)',
                fontWeight: 'var(--font-weight-semibold)',
              }}
            />
          </Space>

          <Space>
            <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
              Hiển thị:
            </Text>
            <Select
              defaultValue={BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE}
              style={{
                width: 140,
                borderRadius: 'var(--radius-md)',
              }}
              onChange={(value) => {
                pagination.setPageSize(value);
              }}
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
                value: size,
                label: `${size} / trang`,
              }))}
            />
          </Space>
        </Flex>
      </Card>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 0,
          },
        }}
      >
        <OrdersList
          data={orders}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={pagination.handlePageChange}
        />
      </Card>
    </div>
  );
}

export default Orders;
