import { customerApi } from '@customer/api/customerApi';
import { employeeApi } from '@admin/api/employeeApi';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Button, Flex, Form, InputNumber, Select, Typography, Card } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Text, Title } = Typography;

function UpdateCustomer() {
  const { customer_id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [customer, setCustomer] = useState({});
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [sales, setSales] = useState([]);

  const fetchCustomer = async () => {
    const response = await customerApi.getCustomerById(customer_id);
    if (isSuccess(response)) {
      const data = getData(response);
      setCustomer(data?.customer || {});
      setLocked(data?.customer?.is_active === false);
    } else {
      notification.error({
        message: 'Lỗi khi lấy dữ liệu',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  const fetchSales = async () => {
    const response = await employeeApi.searchEmployee({}, 1, 100);
    if (isSuccess(response)) {
      const data = getData(response);
      setSales(data?.employees?.rows || []);
    } else {
      notification.error({
        message: 'Lỗi khi lấy dữ liệu',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchCustomer();
    fetchSales();
    setLoading(false);
  }, [customer_id]);

  const setFormValues = () => {
    form.setFieldsValue({
      employee_id: customer.employee_id,
      purchase_discount: customer.purchase_discount,
      shipping_discount: customer.shipping_discount,
      deposit_rate: customer.deposit_rate,
      note: customer.note,
    });
  };

  const handleReset = () => {
    setFormValues();
  };

  const options = sales.map((sale) => ({ label: sale.username, value: sale.id }));

  const handleUpdate = async (values) => {
    const response = await customerApi.updateCustomer(customer_id, values);
    if (isSuccess(response)) {
      notification.success({
        message: 'Cập nhật thông tin khách hàng thành công',
      });
      setTimeout(() => {
        navigate(0); // Reload trang
      }, 1000);
    } else {
      notification.error({
        message: 'Cập nhật thông tin khách hàng thất bại',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };
  useEffect(() => {
    setFormValues();
  }, [customer, form]);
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
            title: 'Cập nhật thông tin khách hàng',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Cập nhật khách hàng - {customer.name}
      </Title>

      <Flex justify="space-between" gap="var(--spacing-lg)" wrap="wrap">
        <Card
          title="Thông tin khách hàng"
          style={{
            flex: '1 1 450px',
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
          <Flex gap="5px" vertical>
            <Text className="two-column">
              Tên khách hàng: <Text>{customer.name}</Text>
            </Text>
            <Text className="two-column">
              Mã khách hàng: <Text></Text> {customer.id}
            </Text>
            <Text className="two-column">
              Email: <Text></Text> {customer.email}
            </Text>
            <Text className="two-column">
              Địa chỉ: <Text></Text> {customer.address}
            </Text>
            <Text className="two-column">
              Số điện thoại: <Text></Text> {customer.phone}
            </Text>
            <Text className="two-column">
              Ngày tạo: <Text></Text>
              {formatDate(customer.create_at)}
            </Text>
            <Text className="two-column">
              Ngày cập nhật: <Text></Text>
              {formatDate(customer.update_at)}
            </Text>
            <Text className="two-column">
              Nhân viên phụ trách: <Text></Text> {customer.sales?.name}
            </Text>
            <Text className="two-column">
              Trạng thái: <Text></Text> {customer.is_active ? 'Hoạt động' : 'Khóa'}
            </Text>
            <Text className="two-column">
              Tiền tích lũy: <Text></Text> {formatUnit.moneyVN(customer.accumulation)}
            </Text>
          </Flex>
        </Card>

        <Card
          title="Cập nhật thông tin"
          style={{
            flex: '1 1 450px',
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
          <Form
            form={form}
            layout="vertical"
            style={{ width: '100%' }}
            onFinish={handleUpdate}
            disabled={locked}
          >
            <Form.Item
              label="Nhân viên phụ trách"
              name="employee_id"
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              <Select
                showSearch
                placeholder="Chọn nhân viên phụ trách"
                style={{ width: '100%' }}
                options={options}
                optionFilterProp="label"
              />
            </Form.Item>
            <Form.Item
              label="Chiết khấu mua hàng"
              name="purchase_discount"
              rules={[{ required: true, message: 'Vui lòng nhập chiết khấu mua hàng' }]}
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              <InputNumber style={{ width: '100%' }} suffix="%" min={0} max={100} />
            </Form.Item>
            <Form.Item
              label="Chiết khấu vận chuyển"
              name="shipping_discount"
              rules={[{ required: true, message: 'Vui lòng nhập chiết khấu vận chuyển' }]}
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              <InputNumber style={{ width: '100%' }} suffix="%" min={0} max={100} />
            </Form.Item>
            <Form.Item
              label="Tỉ lệ đặt cọc"
              name="deposit_rate"
              rules={[{ required: true, message: 'Vui lòng nhập tỉ lệ đặt cọc' }]}
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              <InputNumber style={{ width: '100%' }} suffix="%" min={0} max={100} />
            </Form.Item>
            <Form.Item label="Ghi chú" name="note" style={{ marginBottom: 'var(--spacing-md)' }}>
              <TextArea style={{ width: '100%' }} />
            </Form.Item>
            <Flex
              justify="flex-end"
              gap="var(--spacing-sm)"
              style={{ marginTop: 'var(--spacing-sm)' }}
            >
              <Button type="primary" htmlType="submit" loading={loading}>
                Cập nhật
              </Button>
              <Button type="default" onClick={handleReset}>
                Đặt lại
              </Button>
            </Flex>
          </Form>
        </Card>
      </Flex>
    </div>
  );
}

export default UpdateCustomer;
