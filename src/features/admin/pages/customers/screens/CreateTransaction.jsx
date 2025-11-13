import React, { useState, useEffect } from 'react';
import { Breadcrumb, Button, Divider, Form, Input, InputNumber, notification, Select } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { transactionApi } from '@customer/api/transactionApi';
import { getData } from '@admin/api/adminDataApi';
import { formatUnit } from '@shared/utils/formatUnit';

const { TextArea } = Input;

const formItemLayout = {
  labelCol: { xs: { span: 24 }, sm: { span: 6 } },
  wrapperCol: { xs: { span: 24 }, sm: { span: 14 } },
};

function CreateTransaction() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      const res = await getData('customers');
      if (res.status === 200) {
        setCustomers(
          res.data.rows.map((customer) => ({
            value: customer.id,
            label: `${customer.id} - ${customer.name}`,
            balance: customer.balance,
          }))
        );
      } else {
        notification.error({
          message: 'Lỗi khi lấy danh sách khách hàng',
          description: res?.RM || 'Vui lòng thử lại.',
        });
      }
    };
    fetchCustomers();
  }, []);

  const handleCustomerChange = (value) => {
    const customer = customers.find((c) => c.value === value);
    setSelectedCustomer(customer);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const data = {
        customer_id: values.customer_id,
        type: values.type,
        value: values.value,
        content: values.content || '',
      };

      const res = await transactionApi.createTransaction(data);

      if (res.status === 200) {
        notification.success({
          message: 'Tạo giao dịch thành công',
          description: res?.RM || 'Giao dịch đã được tạo.',
        });
        form.resetFields();
        setSelectedCustomer(null);
        navigate('/admin/transactions');
      } else {
        notification.error({
          message: 'Tạo giao dịch thất bại',
          description: res?.RM || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      notification.error({
        message: 'Đã xảy ra lỗi',
        description: error.message || 'Vui lòng thử lại sau.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/admin/overview">Trang chủ</Link> },
          { title: <Link to="/admin/transactions">Giao dịch</Link> },
          { title: 'Tạo giao dịch' },
        ]}
      />
      <Divider>Tạo giao dịch mới</Divider>

      <Form {...formItemLayout} form={form} onFinish={handleSubmit}>
        <Form.Item
          label="Khách hàng"
          name="customer_id"
          rules={[{ required: true, message: 'Vui lòng chọn khách hàng!' }]}
        >
          <Select
            showSearch
            placeholder="Chọn khách hàng"
            optionFilterProp="label"
            options={customers}
            onChange={handleCustomerChange}
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>

        {selectedCustomer && (
          <Form.Item label="Số dư hiện tại">
            <Input value={formatUnit.moneyVN(selectedCustomer.balance)} disabled />
          </Form.Item>
        )}

        <Form.Item
          label="Loại giao dịch"
          name="type"
          rules={[{ required: true, message: 'Vui lòng chọn loại giao dịch!' }]}
        >
          <Select
            placeholder="Chọn loại giao dịch"
            options={[
              { value: 'deposit', label: 'Nạp tiền' },
              { value: 'withdraw', label: 'Rút tiền' },
              { value: 'refund', label: 'Hoàn tiền' },
            ]}
          />
        </Form.Item>

        <Form.Item
          label="Số tiền"
          name="value"
          rules={[
            { required: true, message: 'Vui lòng nhập số tiền!' },
            { type: 'number', min: 1000, message: 'Số tiền phải lớn hơn 1,000đ!' },
          ]}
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
          rules={[{ required: true, message: 'Vui lòng nhập nội dung giao dịch!' }]}
        >
          <TextArea rows={4} placeholder="Nhập nội dung giao dịch..." />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6, span: 20 }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            Tạo giao dịch
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate('/admin/transactions')}>
            Hủy
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default CreateTransaction;
