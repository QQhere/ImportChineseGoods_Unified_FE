import {
  Breadcrumb,
  Flex,
  Form,
  Card,
  DatePicker,
  Select,
  Button,
  Typography,
  Statistic,
} from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import OrdersList from '../components/OrderList';
import { statisticsApi } from '@admin/api/statisticApi';
import { formatUnit } from '@shared/utils/formatUnit';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function RevenueStatistics() {
  const [orders, setOrders] = useState([]);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [data, setData] = useState({});

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    type: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
  });

  const optionOrders = [
    {
      label: 'Đơn đặt hàng hộ',
      value: 'order',
    },
    {
      label: 'Đơn ký gửi',
      value: 'consignment',
    },
    {
      label: 'Tất cả đơn hàng',
      value: 'all',
    },
  ];

  const rangePresets = [
    {
      label: '7 ngày',
      value: [dayjs().add(-7, 'd'), dayjs()],
    },
    {
      label: '14 ngày',
      value: [dayjs().add(-14, 'd'), dayjs()],
    },
    {
      label: '30 ngày',
      value: [dayjs().add(-30, 'd'), dayjs()],
    },
    {
      label: '90 ngày',
      value: [dayjs().add(-90, 'd'), dayjs()],
    },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  // Fetch statistics - chỉ phụ thuộc vào query (filter), không phụ thuộc pagination
  const fetchStatistics = useCallback(async () => {
    setStatisticsLoading(true);
    try {
      const response = await statisticsApi.revenue(query, 1, 1); // Chỉ cần lấy tổng, không cần pagination
      if (isSuccessResponse(response)) {
        const responseData = getData(response);
        setData(responseData?.statistics || {});
        pagination.setTotal(responseData?.statistics?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu thống kê doanh thu');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setStatisticsLoading(false);
    }
  }, [query]);

  // Fetch orders - phụ thuộc vào cả query và pagination
  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const response = await statisticsApi.order(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const responseData = getData(response);
        setOrders(responseData?.data || []);
        if (responseData?.count !== undefined) {
          pagination.setTotal(responseData.count);
        }
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setOrdersLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  // Fetch statistics khi filter thay đổi
  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Fetch orders khi filter hoặc pagination thay đổi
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
            title: 'Thống kê doanh thu',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thống kê doanh thu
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
        <Form layout="vertical" onFinish={handleFilter} initialValues={filter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Phân loại"
              name="type"
              style={{ marginBottom: 0, flex: '1 1 200px', minWidth: '200px' }}
            >
              <Select options={optionOrders} placeholder="Chọn loại đơn hàng" />
            </Form.Item>

            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, flex: '1 1 300px', minWidth: '300px' }}
            >
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, flex: '0 0 auto' }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Lọc
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      </Card>

      <Flex gap="var(--spacing-md)" wrap="wrap" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Card
          loading={statisticsLoading}
          style={{
            flex: '1 1 calc(25% - var(--spacing-md))',
            minWidth: '200px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            borderLeft: '4px solid #f093fb',
          }}
        >
          <Statistic
            title="Số đơn hàng"
            value={data.count || 0}
            valueStyle={{ color: '#f093fb', fontWeight: 'var(--font-weight-bold)' }}
          />
        </Card>

        <Card
          loading={statisticsLoading}
          style={{
            flex: '1 1 calc(25% - var(--spacing-md))',
            minWidth: '200px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            borderLeft: '4px solid var(--color-success)',
          }}
        >
          <Statistic
            title="Doanh thu"
            value={data.totalRevenue || 0}
            formatter={(value) => formatUnit.moneyVN(value)}
            valueStyle={{ color: 'var(--color-success)', fontWeight: 'var(--font-weight-bold)' }}
          />
        </Card>

        <Card
          loading={statisticsLoading}
          style={{
            flex: '1 1 calc(25% - var(--spacing-md))',
            minWidth: '200px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            borderLeft: '4px solid var(--color-info)',
          }}
        >
          <Statistic
            title="Tổng tiền hàng"
            value={data.totalCommodityMoneyVN || 0}
            formatter={(value) => formatUnit.moneyVN(value)}
            valueStyle={{ color: 'var(--color-info)', fontWeight: 'var(--font-weight-bold)' }}
          />
          <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
            ({formatUnit.moneyTQ(data.totalCommodityMoneyTQ || 0)})
          </Text>
        </Card>

        <Card
          loading={statisticsLoading}
          style={{
            flex: '1 1 calc(25% - var(--spacing-md))',
            minWidth: '200px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            borderLeft: '4px solid var(--color-warning)',
          }}
        >
          <Statistic
            title="Tổng tiền vận chuyển"
            value={data.totalShippingFee || 0}
            formatter={(value) => formatUnit.moneyVN(value)}
            valueStyle={{ color: 'var(--color-warning)', fontWeight: 'var(--font-weight-bold)' }}
          />
        </Card>
      </Flex>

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
          loading={ordersLoading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={pagination.handlePageChange}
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
          }
        />
      </Card>
    </div>
  );
}

export default RevenueStatistics;
