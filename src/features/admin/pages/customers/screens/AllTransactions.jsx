import { transactionApi } from '@customer/api/transactionApi';
import TransactionsAll from '../components/TransactionsAll';
import { Breadcrumb, Button, DatePicker, Divider, Flex, Form, Input, Select } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;

function AllTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    type: 'all',
    status: 'all',
    search: '',
  });

  const statusOptions = [
    { label: 'Đang xử lý', value: 'processing' },
    { label: 'Hoàn thành', value: 'completed' },
    { label: 'Đã hủy', value: 'cancelled' },
    { label: 'Tất cả trạng thái', value: 'all' },
  ];

  const typeOptions = [
    { label: 'Nạp tiền', value: 'deposit' },
    { label: 'Rút tiền', value: 'withdraw' },
    { label: 'Hoàn tiền', value: 'refund' },
    { label: 'Thanh toán', value: 'payment' },
    { label: 'Tất cả loại', value: 'all' },
  ];

  const rangePresets = [
    { label: '7 ngày qua', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: '14 ngày qua', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: '30 ngày qua', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: '90 ngày qua', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      // Build query with conditional fields
      const queryParams = { ...query };
      if (query.dateRange) {
        queryParams.start_date = query.dateRange[0];
        queryParams.end_date = query.dateRange[1];
        delete queryParams.dateRange;
      }
      // Remove 'all' values from query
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
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/admin/overview">Trang chủ</Link> },
          { title: 'Tất cả giao dịch' },
        ]}
      />
      <Divider />

      <Form
        layout="inline"
        onFinish={handleFilter}
        style={{ marginBottom: '16px' }}
        initialValues={filter}
      >
        <Form.Item label="Loại giao dịch" name="type">
          <Select options={typeOptions} style={{ width: '200px' }} />
        </Form.Item>
        <Form.Item label="Trạng thái" name="status">
          <Select options={statusOptions} style={{ width: '200px' }} />
        </Form.Item>
        <Form.Item label="Thời gian" name="dateRange">
          <RangePicker allowClear={false} presets={rangePresets} />
        </Form.Item>
        <Form.Item label="Từ khóa" name="search">
          <Input placeholder="Nhập mã giao dịch, khách hàng..." />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            Lọc
          </Button>
        </Form.Item>
      </Form>

      <Flex justify="space-between" align="center">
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

      <TransactionsAll
        data={transactions}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default AllTransactions;
