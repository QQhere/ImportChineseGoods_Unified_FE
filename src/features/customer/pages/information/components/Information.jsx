import { PlusOutlined, UserOutlined, PhoneOutlined, MailOutlined, HomeOutlined } from '@ant-design/icons';
import { customerApi } from '@customer/api/customerApi';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { notification, Form, Input, Button, Upload, Typography, Card, Row, Col } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import React, { useEffect, useState } from 'react';
import { getData, isSuccess } from '@shared/utils/responseHelper';

const { Text } = Typography;

function Information() {
  const [form] = Form.useForm(); // Tạo đối tượng form
  const [information, setInformation] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    const fetchInformation = async () => {
      const response = await customerApi.getCustomerInfo();
      if (isSuccess(response)) {
        const data = getData(response);
        const customerData = data?.customer || {};
        setInformation(customerData);
        form.setFieldsValue(customerData);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchInformation();
  }, [form]);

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

    // Gọi API cập nhật thông tin
    const res = await customerApi.editInfo({
      name: values.name,
      phone: values.phone,
      address: values.address,
      note: values.note,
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
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)',
        border: 'none',
      }}
      styles={{
        body: {
          padding: 'var(--spacing-3xl)',
        },
      }}
    >
      <Form form={form} onFinish={handleSubmit} layout="vertical" size="large" requiredMark="optional">
        <Row gutter={24}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Mã khách hàng"
              name="id"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input disabled style={{ borderRadius: 'var(--radius-md)' }} />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Email"
              name="email"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<MailOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                disabled
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Họ và tên"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập họ và tên"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Số điện thoại"
              name="phone"
              rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<PhoneOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập số điện thoại"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item
              label="Địa chỉ"
              name="address"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <TextArea
                rows={3}
                placeholder="Nhập địa chỉ"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              label="Chiết khấu phí mua hàng"
              name="purchase_discount"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input suffix="%" disabled style={{ borderRadius: 'var(--radius-md)' }} />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              label="Chiết khấu phí vận chuyển"
              name="shipping_discount"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input suffix="%" disabled style={{ borderRadius: 'var(--radius-md)' }} />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              label="Tỷ lệ đặt cọc"
              name="deposit_rate"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input suffix="%" disabled style={{ borderRadius: 'var(--radius-md)' }} />
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item
              label="Ảnh đại diện"
              valuePropName="fileList"
              getValueFromEvent={normFile}
              style={{ marginBottom: 'var(--spacing-xl)' }}
            >
              <Upload
                listType="picture-card"
                beforeUpload={(file) => {
                  setFileList([file]);
                  return false;
                }}
                onRemove={() => setFileList([])}
                maxCount={1}
              >
                {fileList.length === 0 && (
                  <button
                    style={{
                      border: 0,
                      background: 'none',
                      cursor: 'pointer',
                    }}
                    type="button"
                  >
                    <PlusOutlined style={{ fontSize: 'var(--font-size-lg)', color: 'var(--customer-primary)' }} />
                    <div style={{ marginTop: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)' }}>Upload</div>
                  </button>
                )}
              </Upload>
              <Text type="secondary" style={{ fontSize: 'var(--font-size-xs)' }}>
                Tải lên ảnh đại diện (tùy chọn)
              </Text>
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                style={{
                  height: 'var(--button-height-lg)',
                  fontSize: 'var(--font-size-base)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                Lưu thay đổi
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}

export default Information;
