import { orderApi } from '@customer/api/orderApi';
import { Breadcrumb, Divider, Flex, Select } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import OrdersList from '../components/OrderList';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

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
      />
      <Divider />
      <Flex justify="space-between" align="center" style={{ margin: '10px' }}>
        <p>
          Hiển thị từ {pagination.startResult} đến {pagination.endResult} trong tổng{' '}
          {pagination.total} kết quả
        </p>

        <div>
          Hiển thị:
          <Select
            defaultValue={BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE}
            style={{ width: 120 }}
            onChange={(value) => {
              pagination.setPageSize(value);
            }}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size,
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
