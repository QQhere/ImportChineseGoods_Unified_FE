import {
  PlusOutlined,
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { customerApi } from '@customer/api/customerApi';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { Form, Input, Button, Upload, Typography, Card, Row, Col, Select } from 'antd';
import React, { useEffect, useState } from 'react';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
import { warehouseApi } from '@shared/api/warehouseApi';

const { Text } = Typography;

function Information() {
  const [form] = Form.useForm();
  const { notification } = useNotification();
  const [information, setInformation] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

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

    const fetchWarehouses = async () => {
      const response = await warehouseApi.getDestinationWarehouses();
      if (isSuccess(response)) {
        const data = getData(response);
        setWarehouses(data?.warehouses || []);
      }
    };

    fetchInformation();
    fetchWarehouses();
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
        setLoading(false);
        return;
      }
    }

    const res = await customerApi.editInfo({
      name: values.name,
      phone: values.phone,
      address: values.address,
      note: values.note,
      avatar: formData.get('image_url') || null,
      default_warehouse_id: values.default_warehouse_id || null,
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
      <Form
        form={form}
        onFinish={handleSubmit}
        layout="vertical"
        size="large"
        requiredMark="optional"
      >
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
            <Form.Item label="Email" name="email" style={{ marginBottom: 'var(--spacing-base)' }}>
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

          <Col xs={24} md={12}>
            <Form.Item
              label="Địa chỉ"
              name="address"
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<HomeOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập địa chỉ"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Kho nhận hàng mặc định"
              name="default_warehouse_id"
              style={{ marginBottom: 'var(--spacing-base)' }}
              tooltip="Kho sẽ được chọn mặc định khi bạn tạo đơn hàng mới"
            >
              <Select
                placeholder="Chọn kho nhận hàng mặc định"
                allowClear
                style={{ borderRadius: 'var(--radius-md)' }}
                suffixIcon={<EnvironmentOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                options={warehouses.map((wh) => ({
                  label: `${wh.name}${wh.address ? ` - ${wh.address}` : ''}`,
                  value: wh.id,
                }))}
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
                accept="image/jpeg,image/png,image/gif,image/webp"
                beforeUpload={(file) => {
                  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                    notification.error({
                      message: 'Định dạng không hợp lệ',
                      description: 'Chỉ hỗ trợ ảnh JPG, PNG, GIF, WEBP.',
                    });
                    return Upload.LIST_IGNORE;
                  }
                  if (file.size > MAX_FILE_SIZE_BYTES) {
                    notification.error({
                      message: 'Dung lượng quá lớn',
                      description: `Ảnh phải nhỏ hơn ${MAX_FILE_SIZE_MB}MB.`,
                    });
                    return Upload.LIST_IGNORE;
                  }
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
                    <PlusOutlined
                      style={{ fontSize: 'var(--font-size-lg)', color: 'var(--customer-primary)' }}
                    />
                    <div
                      style={{ marginTop: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)' }}
                    >
                      Upload
                    </div>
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
