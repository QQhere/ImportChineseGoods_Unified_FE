import { Breadcrumb, Flex, Card, Select, Typography, Form, Button } from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import CustomerList from '../components/CustomerList';
import { statisticsApi } from '@admin/api/statisticApi';
import { adminData } from '@admin/api/adminDataApi';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

function DebtStatistics() {
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
    updateUrl,
  } = useFilterQuery({
    employee: 'all',
  });

  // Set form values from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      form.setFieldsValue(filter);
      isInitialized.current = true;
    }
  }, [filter, form]);

  // Fetch employees for filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const employeesRes = await adminData.getAllEmployee();
        if (isSuccessResponse(employeesRes)) {
          setEmployees(getData(employeesRes)?.employees || []);
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };
    fetchFilterOptions();
  }, []);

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

  const fetchStatistics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await statisticsApi.debt(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const responseData = getData(response);
        setData(responseData?.customers?.rows || []);
        pagination.setTotal(responseData?.customers?.count || 0);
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
        <Form form={form} layout="vertical" onFinish={handleFilter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Nhân viên phụ trách"
              name="employee"
              style={{ marginBottom: 0, flex: '1 1 250px', minWidth: '250px' }}
            >
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Chọn nhân viên"
                options={[
                  { label: 'Tất cả nhân viên', value: 'all' },
                  ...employees.map((e) => ({ label: `${e.name}`, value: e.id })),
                ]}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, flex: '0 0 auto' }}>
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

        <CustomerList
          data={data}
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

export default DebtStatistics;
