import { adminData } from '@admin/api/adminDataApi';
import { Breadcrumb, Button, Card, Flex, Form, Typography, Select } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OrderList from '../../components/OrderList';
import DeliveryManage from '../../components/DeliveryManage';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useWarehouse } from '@admin/contexts/WarehouseContext';
import { WarehouseInfoCard } from '@admin/components/WarehouseSelector';
import { useNotification } from '@shared/hooks/useNotification';

const { Title } = Typography;

function CreateDeliveryNote() {
  const [form] = Form.useForm();
  const [orders, setOrders] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [options, setOptions] = useState([]);
  const [customer, setCustomer] = useState();
  const { selectedVietnamWarehouse } = useWarehouse();
  const { notification } = useNotification();

  const fetchCustomer = async (value) => {
    const response = await adminData.getCustomer({ search: value });
    if (isSuccess(response)) {
      const data = getData(response);
      const customerOptions = (data?.customers || []).map((item) => ({
        label: `${item.id} - ${item.name}`,
        value: item.id,
      }));
      setOptions(customerOptions);
    } else {
      notification.error({
        message: 'Lỗi khi tìm kiếm khách hàng',
        description: response?.message || 'Không tìm thấy khách hàng',
      });
    }
  };

  useEffect(() => {
    fetchCustomer('');
  }, []);

  const onFinish = async (values) => {
    if (!selectedVietnamWarehouse) {
      notification.warning({
        message: 'Chưa chọn kho',
        description: 'Vui lòng chọn kho Việt Nam để xuất hàng',
      });
      return;
    }

    setCustomer(values);
    const response = await adminData.getOrderByCustomer({
      ...values,
      status: 'destination_warehouse_received',
      current_warehouse_id: selectedVietnamWarehouse.id,
    });

    if (isSuccess(response)) {
      const data = getData(response);
      const rows = data?.orders?.rows || [];
      setOrders(
        rows.map((item, index) => ({
          ...item,
          key: index + 1,
        }))
      );
      if (rows.length === 0) {
        notification.info({
          message: 'Không tìm thấy đơn',
          description: 'Khách hàng này không có đơn hàng nào cần xuất kho.',
        });
      }
    } else {
      notification.error({
        message: 'Tìm đơn thất bại',
        description: response?.EM || 'Vui lòng thử lại.',
      });
    }
  };

  const resetPage = () => {
    form.resetFields();
    setOrders([]);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setCustomer();
  };

  const changeOrder = () => {
    setOrders([]);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setCustomer();
  };

  const createSuccess = () => {
    form.resetFields();
    setOrders([]);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setCustomer();
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Kho Việt Nam',
          },
          {
            title: 'Tạo phiếu xuất kho',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ margin: 0, marginBottom: 'var(--spacing-lg)' }}>
        <EnvironmentOutlined style={{ marginRight: 8 }} />
        Tạo phiếu xuất kho
      </Title>

      <WarehouseInfoCard region="vietnam" style={{ marginBottom: 'var(--spacing-md)' }} />

      <Flex gap="var(--spacing-lg)" wrap="wrap" align="flex-start">
        <div
          style={{
            flex: '0 0 350px',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-lg)',
          }}
        >
          <Card
            title="Tìm đơn hàng"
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
            <Form form={form} name="order" onFinish={onFinish} layout="vertical">
              <Form.Item
                label="Khách hàng"
                name="customer"
                rules={[{ required: true, message: 'Vui lòng chọn khách hàng' }]}
                style={{ marginBottom: 'var(--spacing-md)' }}
              >
                <Select
                  showSearch
                  placeholder="Nhập mã KH"
                  filterOption={false}
                  onSearch={(value) => fetchCustomer(value)}
                  onChange={changeOrder}
                  options={options}
                  allowClear
                />
              </Form.Item>

              <Form.Item
                label="Loại đơn"
                name="type"
                rules={[{ required: true, message: 'Vui lòng chọn loại đơn' }]}
                style={{ marginBottom: 'var(--spacing-md)' }}
              >
                <Select
                  placeholder="Chọn loại đơn"
                  options={[
                    { label: 'Đơn đặt hàng hộ', value: 'order' },
                    { label: 'Đơn ký gửi', value: 'consignment' },
                  ]}
                  onChange={changeOrder}
                />
              </Form.Item>

              <Flex
                gap="var(--spacing-sm)"
                justify="flex-end"
                style={{ marginTop: 'var(--spacing-sm)' }}
              >
                <Button type="primary" htmlType="submit">
                  Tìm kiếm
                </Button>
                <Button type="default" htmlType="reset" onClick={resetPage}>
                  Reset
                </Button>
              </Flex>
            </Form>
          </Card>

          <Card
            title="Thông tin phiếu xuất kho"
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
            <DeliveryManage
              setData={createSuccess}
              customer={customer}
              selectedRowKeys={selectedRowKeys}
              setSelectedRowKeys={setSelectedRowKeys}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
            />
          </Card>
        </div>

        <Card
          title="Danh sách đơn hàng"
          style={{
            flex: '1 1 600px',
            minWidth: '600px',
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
              overflow: 'auto',
            },
          }}
        >
          <OrderList
            data={orders}
            selectedRowKeys={selectedRowKeys}
            setSelectedRowKeys={setSelectedRowKeys}
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
          />
        </Card>
      </Flex>
    </div>
  );
}

export default CreateDeliveryNote;
