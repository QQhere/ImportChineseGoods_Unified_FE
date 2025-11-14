import { adminData } from '@admin/api/adminDataApi';
import { transactionApi } from '@customer/api/transactionApi';
import { BANK_OPTIONS } from '@shared/constants/bankOption';
import { formatUnit } from '@shared/utils/formatUnit';
import {
  Breadcrumb,
  Button,
  Card,
  Typography,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
} from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import TransactionHistory from '../components/TransactionHistory';
import TextArea from 'antd/es/input/TextArea';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useDebounce } from '@shared/utils/debounce';

const { Title, Text } = Typography;

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 6 },
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 14 },
  },
};

function DepositWithdraw() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [options, setOptions] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE_SMALL);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const query = {};
      const res = await transactionApi.queryTransaction(
        query,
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
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    setOptions(
      customers.map((customer) => ({
        value: customer.id,
        label: `${customer.id} - ${customer.name}`,
      }))
    );
  }, [customers]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await transactionApi.createTransaction(values);
      if (isSuccessResponse(res)) {
        handleApiSuccess('Giao dịch thành công');
        fetchTransactions();
        form.resetFields();
      } else {
        handleApiError(res, 'Giao dịch thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  };

  const searchCustomer = async (value) => {
    try {
      const response = await adminData.getCustomer({ search: value });
      if (isSuccessResponse(response)) {
        const data = getData(response);
        const customerOptions = (data?.customers || []).map((item) => ({
          label: `${item.id} - ${item.name}`,
          value: item.id,
        }));
        setOptions(customerOptions);
      } else {
        handleApiError(response, 'Lỗi khi tìm kiếm khách hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    }
  };

  const handleSearchCustomer = useDebounce(searchCustomer, BUSINESS_RULES.SEARCH.DEBOUNCE_DELAY);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Nạp rút ví',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Quản lý nạp rút ví
      </Title>

      <Card
        title="Tạo giao dịch mới"
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          header: {
            borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
            fontWeight: 'var(--font-weight-semibold)',
          },
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Flex gap="middle" wrap="wrap">
            <Form.Item
              label="Khách hàng"
              name="customer_id"
              rules={[{ required: true, message: 'Hãy chọn khách hàng!' }]}
              style={{ flex: 1, minWidth: '250px', marginBottom: 'var(--spacing-md)' }}
            >
              <Select
                showSearch
                placeholder="Tìm kiếm theo ID hoặc tên khách hàng"
                filterOption={false}
                onSearch={handleSearchCustomer}
                options={options}
              />
            </Form.Item>

            <Form.Item
              label="Loại giao dịch"
              name="type"
              rules={[{ required: true, message: 'Hãy chọn loại giao dịch!' }]}
              style={{ flex: 1, minWidth: '180px', marginBottom: 'var(--spacing-md)' }}
            >
              <Select
                placeholder="Chọn loại giao dịch"
                options={[
                  { value: 'deposit', label: 'Nạp tiền' },
                  { value: 'withdraw', label: 'Rút tiền' },
                ]}
              />
            </Form.Item>

            <Form.Item
              label="Số tiền (VNĐ)"
              name="value"
              rules={[
                { required: true, message: 'Hãy nhập số tiền!' },
                { type: 'integer', min: 1, message: 'Số tiền phải là số nguyên lớn hơn 0!' },
              ]}
              style={{ flex: 1, minWidth: '200px', marginBottom: 'var(--spacing-md)' }}
            >
              <InputNumber
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                placeholder="Nhập số tiền"
              />
            </Form.Item>

            <Form.Item
              label="Nội dung"
              name="content"
              rules={[
                {
                  max: 200,
                  message: 'Nội dung không được vượt quá 200 ký tự!',
                },
              ]}
              style={{ flex: 2, minWidth: '300px', marginBottom: 'var(--spacing-md)' }}
            >
              <Input placeholder="Nhập nội dung giao dịch (tùy chọn)" maxLength={200} />
            </Form.Item>
          </Flex>

          <Flex justify="flex-end" style={{ marginTop: 'var(--spacing-sm)' }}>
            <Button type="primary" htmlType="submit" loading={loading}>
              Xác nhận
            </Button>
          </Flex>
        </Form>
      </Card>

      <Card
        title="Lịch sử giao dịch gần đây"
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          header: {
            borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
            fontWeight: 'var(--font-weight-semibold)',
          },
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
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS_SMALL.map((size) => ({
                value: size.toString(),
                label: `${size} / trang`,
              }))}
            />
          </Flex>
        </Flex>
        <TransactionHistory
          data={transactions}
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

export default DepositWithdraw;
