import { Breadcrumb, Flex, Form, Input, DatePicker, Select, Button, Card, Typography } from 'antd';
import { FilterOutlined, SearchOutlined, EnvironmentOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { deliveryApi } from '@admin/api/deliveryNoteApi';
import DeliveryList from '../../components/DeliveryList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useWarehouse } from '@admin/contexts/WarehouseContext';
import { WarehouseInfoCard } from '@admin/components/WarehouseSelector';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Deliveries() {
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [deliveries, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { selectedVietnamWarehouse } = useWarehouse();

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
    handleFilterChange(values, 1, pagination.pageSize);
    pagination.resetToFirstPage();
  };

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

  const fetchOrders = useCallback(async () => {
    if (!selectedVietnamWarehouse) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const queryWithWarehouse = {
        ...query,
        current_warehouse_id: selectedVietnamWarehouse.id,
      };
      const response = await deliveryApi.queryDelivery(
        queryWithWarehouse,
        pagination.page,
        pagination.pageSize
      );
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
  }, [query, pagination.page, pagination.pageSize, selectedVietnamWarehouse]);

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
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ margin: 0, marginBottom: 'var(--spacing-lg)' }}>
        <EnvironmentOutlined style={{ marginRight: 8 }} />
        Quản lý phiếu xuất kho
      </Title>

      <WarehouseInfoCard region="vietnam" style={{ marginBottom: 'var(--spacing-md)' }} />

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
              style={{ marginBottom: 0, flex: 1, minWidth: '300px' }}
            >
              <Input placeholder="Nhập mã phiếu xuất kho..." prefix={<SearchOutlined />} />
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

        <DeliveryList
          data={deliveries}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={handlePageChange}
        />
      </Card>
    </div>
  );
}

export default Deliveries;
