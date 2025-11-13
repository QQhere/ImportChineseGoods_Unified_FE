import { Breadcrumb, Divider, Flex, Form, Input, DatePicker, Select, Space, Button } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { deliveryApi } from '@admin/api/deliveryNoteApi';
import DeliveryList from '../../components/DeliveryList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;

function Deliveries() {
  const [deliveries, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    status: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    search: '',
  });

  const options = [
    {
      label: 'Chờ xuất kho',
      value: 'waiting_export',
    },
    {
      label: 'Đã xuất kho',
      value: 'exported',
    },
    {
      label: 'Đã hủy',
      value: 'cancelled',
    },
    {
      label: 'Tất cả trạng thái',
      value: 'all',
    },
  ];
  const rangePresets = [
    {
      label: 'Last 7 Days',
      value: [dayjs().add(-7, 'd'), dayjs()],
    },
    {
      label: 'Last 14 Days',
      value: [dayjs().add(-14, 'd'), dayjs()],
    },
    {
      label: 'Last 30 Days',
      value: [dayjs().add(-30, 'd'), dayjs()],
    },
    {
      label: 'Last 90 Days',
      value: [dayjs().add(-90, 'd'), dayjs()],
    },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await deliveryApi.queryDelivery(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setOrders(data?.deliveryNotes?.rows || []);
        pagination.setTotal(data?.deliveryNotes?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu phiếu xuất kho');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Kho Việt Nam',
          },
          {
            title: 'Quản lý phiếu xuất kho',
          },
        ]}
      />
      <Divider />
      <Form
        layout="inline"
        onFinish={handleFilter}
        style={{ marginBottom: '16px' }}
        initialValues={filter}
      >
        <Form.Item label="Trạng thái" name="status">
          <Select
            options={options}
            style={{
              width: '200px',
            }}
          />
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
            value={pagination.pageSize}
            style={{ width: 120 }}
            onChange={(value) => pagination.setPageSize(value)}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size,
              label: `${size} / page`,
            }))}
          />
        </div>
      </Flex>
      <DeliveryList
        data={deliveries}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default Deliveries;
