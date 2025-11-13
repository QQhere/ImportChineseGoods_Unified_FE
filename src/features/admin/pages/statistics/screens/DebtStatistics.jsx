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
import CustomerList from '../components/CustomerList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useDebounce } from '@shared/utils/debounce';

const { RangePicker } = DatePicker;
const { Text } = Typography;

function DebtStatistics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [optionEmployees, setOptionEmployees] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    employee: 'all',
  });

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
      const response = await statisticsApi.debt(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setData(data?.customers?.rows || []);
        pagination.setTotal(data?.customers?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu thống kê công nợ');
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
            title: 'Thống kê công nợ',
          },
        ]}
      />
      <Divider />
      <Form onFinish={handleFilter} layout="inline" initialValues={filter}>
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

        <Form.Item style={{ marginBottom: '10px' }}>
          <Button type="primary" htmlType="submit" style={{ width: '100px' }}>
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
      <CustomerList
        data={data}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default DebtStatistics;
