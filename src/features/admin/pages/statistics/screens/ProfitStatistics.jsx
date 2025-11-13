import {
  Breadcrumb,
  Divider,
  Flex,
  Form,
  Card,
  DatePicker,
  Select,
  Space,
  Button,
  Typography,
} from 'antd';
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
const { Text } = Typography;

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
      />
      <Divider />
      <Flex justify="space-between" style={{ margin: '10px' }}>
        <Form
          onFinish={handleFilter}
          style={{ display: 'flex', flexDirection: 'column' }}
          initialValues={filter}
        >
          <Form.Item label="Phân loại" name="type" style={{ marginBottom: '10px' }}>
            <Select
              options={optionOrders}
              style={{
                width: '200px',
              }}
            />
          </Form.Item>

          <Form.Item label="Nhân viên" name="employee" style={{ marginBottom: '10px' }}>
            <Select
              showSearch
              placeholder="Tìm kiếm nhân viên"
              filterOption={false}
              onSearch={handleSearchEmployees}
              onChange={(value) => setFilter({ ...filter, customer: value })}
              options={optionEmployees}
              allowClear
              style={{ width: 200 }}
            />
          </Form.Item>
          <Form.Item label="Thời gian" name="dateRange" style={{ marginBottom: '10px' }}>
            <RangePicker allowClear={false} presets={rangePresets} />
          </Form.Item>

          <Form.Item style={{ marginBottom: '10px' }}>
            <Button type="primary" htmlType="submit" style={{ width: '100px' }}>
              Lọc
            </Button>
          </Form.Item>
        </Form>
        <Card loading={loading} style={{ width: '500px' }}>
          <Flex vertical>
            <div className="two-column">
              <Text strong>Số đơn hàng: </Text>
              {data.count}
            </div>
            <div className="two-column">
              <Text strong>Doanh thu: </Text>
              {formatUnit.moneyVN(data.totalRevenue)}
            </div>
            <div className="two-column">
              <Text strong>Tổng tiền hàng: </Text>({formatUnit.moneyTQ(data.totalCommodityMoneyTQ)}){' '}
              {formatUnit.moneyVN(data.totalCommodityMoneyVN)}
            </div>
            <div className="two-column">
              <Text strong>Tổng tiền vận chuyển: </Text>
              {formatUnit.moneyVN(data.totalShippingFee)}
            </div>
            <div className="two-column">
              <Text strong>Lợi nhuận: </Text>
              {formatUnit.moneyVN(data.totalProfit)}
            </div>
          </Flex>
        </Card>
      </Flex>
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
      <OrdersList
        data={orders}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default ProfitStatistics;
