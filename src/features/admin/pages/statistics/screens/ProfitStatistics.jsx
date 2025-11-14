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
import { employeeApi } from '@admin/api/employeeApi';
import { statisticsApi } from '@admin/api/statisticApi';
import { formatUnit } from '@shared/utils/formatUnit';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useDebounce } from '@shared/utils/debounce';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function ProfitStatistics() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({});
  const [optionEmployees, setOptionEmployees] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    type: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    employee: 'all',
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

  const searchEmployees = async (value) => {
    try {
      const response = await employeeApi.searchEmployee({ search: value }, 1, 10);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        const employees = (data?.employees?.rows || []).map((employee) => ({
          label: employee.name,
          value: employee.id,
        }));

        setOptionEmployees([
          {
            label: 'Tất cả nhân viên',
            value: 'all',
          },
          ...employees,
        ]);
      } else {
        handleApiError(response, 'Lỗi khi tìm kiếm nhân viên');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    }
  };

  const handleSearchEmployees = useDebounce(searchEmployees, BUSINESS_RULES.SEARCH.DEBOUNCE_DELAY);

  const fetchStatistics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await statisticsApi.profit(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setData(data?.statistics || {});
        pagination.setTotal(data?.statistics?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu thống kê lợi nhuận');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await statisticsApi.order(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setOrders(data?.data || []);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    handleSearchEmployees('');
  }, []);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Thống kê lợi nhuận',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thống kê lợi nhuận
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
            <Form.Item label="Phân loại" name="type" style={{ marginBottom: 0, flex: '1 1 200px', minWidth: '200px' }}>
              <Select options={optionOrders} placeholder="Chọn loại đơn hàng" />
            </Form.Item>

            <Form.Item label="Nhân viên" name="employee" style={{ marginBottom: 0, flex: '1 1 200px', minWidth: '200px' }}>
              <Select
                showSearch
                placeholder="Tìm kiếm nhân viên"
                filterOption={false}
                onSearch={handleSearchEmployees}
                options={optionEmployees}
                allowClear
              />
            </Form.Item>

            <Form.Item label="Thời gian" name="dateRange" style={{ marginBottom: 0, flex: '1 1 300px', minWidth: '300px' }}>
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
          loading={loading}
          style={{
            flex: '1 1 calc(20% - var(--spacing-md))',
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
          loading={loading}
          style={{
            flex: '1 1 calc(20% - var(--spacing-md))',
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
          loading={loading}
          style={{
            flex: '1 1 calc(20% - var(--spacing-md))',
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
          loading={loading}
          style={{
            flex: '1 1 calc(20% - var(--spacing-md))',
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

        <Card
          loading={loading}
          style={{
            flex: '1 1 calc(20% - var(--spacing-md))',
            minWidth: '200px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            borderLeft: '4px solid #52c41a',
          }}
        >
          <Statistic
            title="Lợi nhuận"
            value={data.totalProfit || 0}
            formatter={(value) => formatUnit.moneyVN(value)}
            valueStyle={{ color: '#52c41a', fontWeight: 'var(--font-weight-bold)' }}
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

export default ProfitStatistics;
