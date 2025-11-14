import {
  Breadcrumb,
  Flex,
  Form,
  Card,
  Select,
  Button,
  Typography,
} from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import CustomerList from '../components/CustomerList';
import { employeeApi } from '@admin/api/employeeApi';
import { statisticsApi } from '@admin/api/statisticApi';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useDebounce } from '@shared/utils/debounce';

const { Title, Text } = Typography;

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
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thống kê công nợ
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
        <Form layout="inline" onFinish={handleFilter} initialValues={filter}>
          <Form.Item label="Nhân viên" name="employee">
            <Select
              showSearch
              placeholder="Tìm kiếm nhân viên"
              filterOption={false}
              onSearch={handleSearchEmployees}
              options={optionEmployees}
              allowClear
              style={{ width: '250px' }}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
              Lọc
            </Button>
          </Form.Item>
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

        <CustomerList
          data={data}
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

export default DebtStatistics;
