import React, { useEffect, useState, useCallback, useRef } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { Breadcrumb, Button, Card, Flex, Form, Input, Select, Typography } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import CustomersList from '../../components/CustomerList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

function Customers() {
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
    updateUrl,
  } = useFilterQuery({
    search: '',
  });

  // Set form values from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      form.setFieldsValue(filter);
      isInitialized.current = true;
    }
  }, [filter, form]);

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

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await customerApi.search(query, pagination.page, pagination.pageSize);

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setCustomers(data?.customers?.rows || []);
        pagination.setTotal(data?.customers?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu khách hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Khách hàng',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Quản lý khách hàng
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
              label="Từ khóa"
              name="search"
              style={{ marginBottom: 0, flex: 1, minWidth: '300px' }}
            >
              <Input
                placeholder="Nhập tên, số điện thoại, email khách hàng..."
                prefix={<SearchOutlined />}
              />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Tìm kiếm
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

        <CustomersList
          data={customers}
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          loading={loading}
          onPageChange={handlePageChange}
        />
      </Card>
    </div>
  );
}

export default Customers;
