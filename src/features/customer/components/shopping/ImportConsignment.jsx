import { Breadcrumb, Divider, Flex, Input, Button, Form, notification } from 'antd';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Consignments from '@shared/components/ui/Consignments';
import { getData, isSuccess } from '@shared/utils/responseHelper';

function ImportConsignment({ consignmentApi, homeRoute }) {
  const [form] = Form.useForm();
  const [consignments, setConsignments] = useState([]);
  const onFinish = async (values) => {
    if (!values.bol) {
      notification.error({
        message: 'Không có mã vận đơn',
        description: 'Vui lòng nhập mã vận đơn trước khi hoàn thành.',
      });
      return;
    }

    const data = {
      warehouse_id: 1,
      note: values.note || '',
      bol_code: values.bol,
    };

    try {
      const response = await consignmentApi.createConsignment(data);

      if (isSuccess(response)) {
        notification.success({
          message: 'Tạo đơn ký gửi thành công',
          description: response?.message || 'Đơn ký gửi đã được tạo.',
        });
        const responseData = getData(response);
        const newConsignment = {
          ...(responseData?.consignment || {}),
          bol: { bol_code: values.bol },
        };

        setConsignments((prevConsignments) => [...prevConsignments, newConsignment]);
        form.resetFields();
      } else {
        notification.error({
          message: 'Tạo đơn ký gửi thất bại',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error creating consignment:', error);
      }
      notification.error({
        message: 'Đã xảy ra lỗi',
        description: error?.message || 'Vui lòng thử lại sau.',
      });
    }
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to={homeRoute}>Trang chủ</Link>,
          },
          {
            title: 'Tạo đơn ký gửi',
          },
        ]}
      />
      <Divider style={{ margin: '30px 0' }}>Bắn mã vận đơn</Divider>
      <Form
        form={form}
        name="basic"
        labelCol={{
          span: 8,
        }}
        wrapperCol={{
          span: 16,
        }}
        onFinish={onFinish}
      >
        <Flex justify="space-around" align="center">
          <Flex vertical>
            <Form.Item
              style={{ marginBottom: '5px' }}
              label="Mã vận đơn"
              name="bol"
              rules={[
                {
                  required: true,
                  message: 'Hãy điền mã vận đơn!',
                },
              ]}
            >
              <Input style={{ width: '500px' }} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }} label="Ghi chú" name="note">
              <Input style={{ width: '500px' }} />
            </Form.Item>
          </Flex>

          <Flex align="center" justify="center">
            <Form.Item style={{ marginBottom: 0 }}>
              <Button size="large" type="primary" htmlType="submit">
                Hoàn thành
              </Button>
            </Form.Item>
          </Flex>
        </Flex>
      </Form>

      <Divider style={{ margin: '30px 0' }}>Danh sách đơn ký gửi</Divider>
      <Consignments data={consignments} consignmentApi={consignmentApi}></Consignments>
    </div>
  );
}

export default ImportConsignment;
