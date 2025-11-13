import { adminData } from '@admin/api/adminDataApi';
import { transactionApi } from '@customer/api/transactionApi';
import { BANK_OPTIONS } from '@shared/constants/bankOption';
import { formatUnit } from '@shared/utils/formatUnit';
import {
  Breadcrumb,
  Button,
  Divider,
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

const { Text } = Typography;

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
            title: 'Rút tiền',
          },
        ]}
      />
      <Divider></Divider>
      <Flex gap="50px">
        <Flex vertical className="detailBox" style={{ width: '50%' }}>
          <Form {...formItemLayout} form={form} onFinish={handleSubmit}>
            <Form.Item
              label="Khách hàng"
              name="customer_id"
              rules={[{ required: true, message: 'Hãy chọn khách hàng!' }]}
            >
              <Select
                showSearch
                placeholder="Tìm kiếm khách hàng"
                filterOption={false}
                onSearch={handleSearchCustomer}
                options={options}
              />
            </Form.Item>

            <Form.Item
              label="Loại giao dịch"
              name="type"
              rules={[{ required: true, message: 'Hãy chọn loại giao dịch!' }]}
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
              label="Số tiền"
              name="value"
              rules={[
                { required: true, message: 'Hãy nhập số tiền muốn rút!' },
                { type: 'integer', min: 1, message: 'Số tiền cần rút là số nguyên lớn hơn 0!' },
              ]}
            >
              <InputNumber style={{ width: '100%' }} suffix="VNĐ" />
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
            >
              <TextArea />
            </Form.Item>

            <Form.Item
              wrapperCol={{
                offset: 6,
                span: 20,
              }}
            >
              <Button type="primary" htmlType="submit" loading={loading}>
                Xác nhận
              </Button>
            </Form.Item>
          </Form>
        </Flex>
        <Flex vertical className="detailBox" style={{ width: '50%' }}>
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
                options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS_SMALL.map((size) => ({
                  value: size,
                  label: `${size} / page`,
                }))}
              />
            </div>
          </Flex>
          <TransactionHistory
            data={transactions}
            total={pagination.total}
            loading={loading}
            page={pagination.page}
            pageSize={pagination.pageSize}
            onPageChange={pagination.handlePageChange}
          />
        </Flex>
      </Flex>
    </div>
  );
}

export default DepositWithdraw;
