import { PlusOutlined } from '@ant-design/icons';
import { employeeApi } from '@admin/api/employeeApi';
import { AuthContext } from '@shared/contexts/authcontext';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { notification, Form, Input, Button, Upload, Flex, Card } from 'antd';
import React, { useContext, useEffect, useState } from 'react';
import { getData, isSuccess } from '@shared/utils/responseHelper';

function Information() {
  const { auth } = useContext(AuthContext);
  const [form] = Form.useForm(); // Tạo đối tượng form
  const [information, setInformation] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    const fetchInformation = async () => {
      const response = await employeeApi.getEmployee(auth.user.id);
      if (isSuccess(response)) {
        const data = getData(response);
        const employeeData = data?.employee || {};
        setInformation(employeeData);
        form.setFieldsValue(employeeData);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchInformation();
  }, [form, auth.user.id]);

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();
    setLoading('loading');

    if (fileList.length > 0) {
      try {
        const image = await uploadImageToCloudinary(fileList[0]);
        if (image.url) {
          formData.append('image_url', image.url);
        }
      } catch (error) {
        notification.error({
          message: 'Có lỗi khi upload ảnh!',
          description: error.message || 'Đã xảy ra lỗi khi upload ảnh lên Cloudinary.',
        });
        setLoading(false); // Tắt loading nếu có lỗi
        return;
      }
    }

    const res = await employeeApi.editInfo({
      name: values.name,
      phone: values.phone,
      email: values.email,
      avatar: formData.get('image_url') || null,
    });
    if (isSuccess(res)) {
      notification.success({
        message: 'Cập nhật thông tin thành công',
        description: res?.message ?? '',
      });

      setFileList([]);
      form.resetFields(information);
      setLoading('');
    } else {
      notification.error({
        message: 'Có lỗi xảy ra khi cập nhật thông tin!',
        description: res?.message ?? 'Đã xảy ra lỗi, vui lòng thử lại.',
      });

      setFileList([]);
      setLoading('');
    }
  };
  return (
    <Card
      style={{
        maxWidth: '800px',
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
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          label="Họ và tên"
          name="name"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item
          label="Số điện thoại"
          name="phone"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>

        <Form.Item
          label="Tên đăng nhập"
          name="username"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input disabled />
        </Form.Item>

        <Form.Item
          label="Ảnh đại diện"
          valuePropName="fileList"
          getValueFromEvent={normFile}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Upload
            listType="picture-card"
            beforeUpload={(file) => {
              setFileList([file]);
              return false;
            }}
            onRemove={() => setFileList([])}
          >
            <button style={{ border: 0, background: 'none' }} type="button">
              <PlusOutlined />
              <div style={{ marginTop: 8 }}>Upload</div>
            </button>
          </Upload>
        </Form.Item>

        <Flex justify="flex-end" gap="var(--spacing-sm)" style={{ marginTop: 'var(--spacing-sm)' }}>
          <Button type="primary" htmlType="submit" loading={loading === 'loading'}>
            Lưu thay đổi
          </Button>
        </Flex>
      </Form>
    </Card>
  );
}

export default Information;
