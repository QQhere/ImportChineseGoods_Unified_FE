import { transactionApi } from '@admin/api/transactionApi';
import TransactionsAll from '../../components/TransactionsAll';
import { Breadcrumb, Button, DatePicker, Flex, Form, Input, Select, Card, Typography } from 'antd';
import { FilterOutlined, SearchOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Transactions() {
  const { customer_id } = useParams();
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
    updateUrl,
  } = useFilterQuery({
    type: 'all',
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
  const typeOptions = [
    { label: 'Nạp tiền', value: 'deposit' },
    { label: 'Rút tiền', value: 'withdraw' },
    { label: 'Hoàn tiền', value: 'refund' },
    { label: 'Thanh toán', value: 'payment' },
    { label: 'Tất cả loại', value: 'all' },
  ];

  const statusOptions = [
    { label: 'Đang xử lý', value: 'processing' },
    { label: 'Hoàn thành', value: 'completed' },
    { label: 'Đã hủy', value: 'cancelled' },
    { label: 'Tất cả trạng thái', value: 'all' },
  ];
  const rangePresets = [
    { label: 'Last 7 Days', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: 'Last 14 Days', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: 'Last 30 Days', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: 'Last 90 Days', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values, 1, pagination.pageSize);
    pagination.resetToFirstPage();
  };

  // Handle pagination changes and update URL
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

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = { ...query, customer_id };
      if (query.dateRange) {
        queryParams.start_date = query.dateRange[0];
        queryParams.end_date = query.dateRange[1];
        delete queryParams.dateRange;
      }
      if (queryParams.status === 'all') delete queryParams.status;
      if (queryParams.type === 'all') delete queryParams.type;

      const res = await transactionApi.queryTransaction(
        queryParams,
        pagination.page,
        pagination.pageSize
      );

      if (isSuccessResponse(res)) {
        const data = getData(res);
        setTransactions(data?.transactions?.rows || []);
        pagination.setTotal(data?.transactions?.count || 0);
      } else {
        handleApiError(res, 'Lỗi khi lấy dữ liệu giao dịch');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize, customer_id]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/customers-list">Danh sách khách hàng</Link>,
          },
          {
            title: customer_id,
          },
          {
            title: 'Lịch sử giao dịch',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Lịch sử giao dịch - {customer_id}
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
              label="Loại giao dịch"
              name="type"
              style={{ marginBottom: 0, minWidth: '200px' }}
            >
              <Select options={typeOptions} placeholder="Chọn loại giao dịch" />
            </Form.Item>
            <Form.Item
              label="Trạng thái"
              name="status"
              style={{ marginBottom: 0, minWidth: '200px' }}
            >
              <Select options={statusOptions} placeholder="Chọn trạng thái" />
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
              <Input placeholder="Nhập mã giao dịch..." prefix={<SearchOutlined />} />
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

        <TransactionsAll
          data={transactions}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onPageChange={handlePageChange}
        />
      </Card>
    </div>
  );
}

export default Transactions;
