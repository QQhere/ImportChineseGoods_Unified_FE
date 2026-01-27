import { bolApi } from '@admin/api/bolApi';
import AddBOList from '@admin/components/AddBOLList';
import { Breadcrumb, Button, Flex, Form, Input, InputNumber, Card, Typography } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useWarehouse } from '@admin/contexts/WarehouseContext';
import { WarehouseInfoCard } from '@admin/components/WarehouseSelector';
import { useNotification } from '@shared/hooks/useNotification';

const { Title } = Typography;

function AddBOL() {
  const [form] = Form.useForm();
  const [bols, setBOLs] = useState([]);
  const { selectedVietnamWarehouse } = useWarehouse();
  const { notification } = useNotification();

  // Reset danh sách BOL khi đổi kho
  useEffect(() => {
    setBOLs([]);
    form.resetFields();
  }, [selectedVietnamWarehouse?.id, form]);

  const onFinish = async (values) => {
    if (!selectedVietnamWarehouse) {
      notification.warning({
        message: 'Chưa chọn kho',
        description: 'Vui lòng chọn kho Việt Nam để nhập hàng',
      });
      return;
    }

    const response = await bolApi.updateBOL({
      ...values,
      status: 'destination_warehouse_received',
      current_warehouse_id: selectedVietnamWarehouse.id,
    });

    if (isSuccess(response)) {
      notification.success({
        message: response?.message || 'Bắn mã vận đơn thành công',
      });
      const data = getData(response);
      const newBOL = {
        ...(data?.bol || {}),
      };

      setBOLs((prevConsignments) => {
        const index = prevConsignments.findIndex((bol) => bol.bol_code === newBOL.bol_code);
        if (index !== -1) {
          const updatedConsignments = [...prevConsignments];
          updatedConsignments[index] = newBOL;
          return updatedConsignments;
        }

        return [newBOL, ...prevConsignments];
      });
      form.resetFields();
    } else {
      notification.error({
        message: 'Bắn mã vận đơn thất bại',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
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
            title: 'Bắn mã vận đơn',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ margin: 0, marginBottom: 'var(--spacing-lg)' }}>
        <EnvironmentOutlined style={{ marginRight: 8 }} />
        Nhập kho Việt Nam
      </Title>

      <WarehouseInfoCard region="vietnam" style={{ marginBottom: 'var(--spacing-md)' }} />

      <Card
        title="Bắn mã vận đơn"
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
        <Form form={form} name="basic" layout="vertical" onFinish={onFinish}>
          <Flex gap="var(--spacing-lg)" align="flex-end">
            <Form.Item
              label="Mã vận đơn"
              name="bol_code"
              rules={[
                {
                  required: true,
                  message: 'Hãy điền mã vận đơn!',
                },
              ]}
              style={{ flex: 1, marginBottom: 0 }}
            >
              <Input placeholder="Nhập mã vận đơn" />
            </Form.Item>

            <Form.Item
              label="Cân nặng (kg)"
              name="weight"
              style={{ minWidth: '200px', marginBottom: 0 }}
            >
              <InputNumber placeholder="Nhập cân nặng" style={{ width: '100%' }} min={0} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit">
                Hoàn thành
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      </Card>

      <Card
        title="Danh sách mã vận đơn vừa nhập"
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
        <AddBOList data={bols} />
      </Card>
    </div>
  );
}

export default AddBOL;
