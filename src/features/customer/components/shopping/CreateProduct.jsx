import React, { useState } from 'react';
import {
  Button,
  Input,
  InputNumber,
  Form,
  Upload,
  Breadcrumb,
  Card,
  Typography,
  Space,
  Row,
  Col,
} from 'antd';
import { PlusOutlined, ShopOutlined, LinkOutlined, TagOutlined } from '@ant-design/icons';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { sanitizeInput, sanitizeUrl } from '@shared/utils/sanitize';
import { Link } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const CreateProduct = ({ productApi, homeRoute }) => {
  const [form] = Form.useForm();
  const { notification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);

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
        const fileToUpload = fileList[0].originFileObj || fileList[0];
        const image = await uploadImageToCloudinary(fileToUpload);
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

    try {
      const sanitizedData = {
        shop: sanitizeInput(values.shop),
        link: sanitizeUrl(values.link),
        name: sanitizeInput(values.product),
        price: Number(values.price),
        quantity: Number(values.quantity),
        description: sanitizeInput(values.description),
        note: sanitizeInput(values.note || ''),
        image_url: formData.get('image_url') || null,
      };

      const res = await productApi.createProduct(sanitizedData);

      if (res.status === 200) {
        notification.success({
          message: 'Tạo sản phẩm thành công',
          description: res?.RM ?? 'Sản phẩm đã được tạo thành công!',
        });

        setFileList([]);
        form.resetFields();
        setLoading('');
      } else {
        notification.error({
          message: 'Có lỗi xảy ra khi tạo sản phẩm!',
          description: res?.RM ?? 'Đã xảy ra lỗi, vui lòng thử lại.',
        });

        setFileList([]);
        setLoading('');
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi validation dữ liệu',
        description: error.message || 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.',
      });
      setLoading('');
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
            title: 'Thêm sản phẩm',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        Thêm sản phẩm vào giỏ hàng
      </Title>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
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
              <Form.Item
                label="Tên shop"
                name="shop"
                rules={[{ required: true, message: 'Hãy điền tên shop!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Input
                  prefix={<ShopOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                  placeholder="Nhập tên shop trên Taobao/1688..."
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Link sản phẩm"
                name="link"
                rules={[
                  { required: true, message: 'Hãy điền link sản phẩm!' },
                  { type: 'url', warningOnly: true, message: 'Giá trị không hợp lệ!' },
                ]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Input
                  prefix={<LinkOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                  placeholder="https://..."
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Tên sản phẩm"
                name="product"
                rules={[{ required: true, message: 'Hãy điền tên sản phẩm!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Input
                  prefix={<TagOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                  placeholder="Nhập tên sản phẩm"
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Đơn giá (¥)"
                    name="price"
                    rules={[
                      { required: true, message: 'Hãy điền đơn giá sản phẩm!' },
                      { type: 'number', min: 0.01, message: 'Đơn giá phải là số lớn hơn 0!' },
                    ]}
                    style={{ marginBottom: 'var(--spacing-base)' }}
                  >
                    <InputNumber
                      style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                      prefix="￥"
                      placeholder="0.00"
                      min={0.01}
                      step={0.01}
                      precision={2}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Số lượng"
                    name="quantity"
                    rules={[
                      { required: true, message: 'Hãy điền số lượng!' },
                      { type: 'integer', min: 1, message: 'Số lượng phải là số nguyên lớn hơn 0!' },
                    ]}
                    style={{ marginBottom: 'var(--spacing-base)' }}
                  >
                    <InputNumber
                      style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                      placeholder="1"
                      min={1}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Thuộc tính"
                name="description"
                rules={[{ required: true, message: 'Hãy điền thuộc tính sản phẩm!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
                tooltip="Ví dụ: Màu đỏ, Size M, Phiên bản Pro..."
              >
                <Input
                  placeholder="Màu sắc, kích thước, phiên bản..."
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Ghi chú"
                name="note"
                style={{ marginBottom: 'var(--spacing-base)' }}
                tooltip="Ghi chú thêm cho shop hoặc cho bộ phận đặt hàng"
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Ghi chú đặc biệt (tùy chọn)..."
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Hình ảnh sản phẩm"
                style={{ marginBottom: 'var(--spacing-xl)', minHeight: 134 }}
                extra={`Chỉ hỗ trợ ảnh JPG, PNG, GIF, WEBP. Dung lượng tối đa ${MAX_FILE_SIZE_MB}MB.`}
              >
                <Upload
                  listType="picture-card"
                  fileList={fileList}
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
                    const fileWithPreview = {
                      uid: file.uid || Date.now().toString(),
                      name: file.name,
                      status: 'done',
                      originFileObj: file,
                      url: URL.createObjectURL(file),
                    };
                    setFileList([fileWithPreview]);
                    return false;
                  }}
                  onRemove={() => setFileList([])}
                  maxCount={1}
                >
                  {fileList.length < 1 && (
                    <div>
                      <PlusOutlined
                        style={{
                          fontSize: 'var(--font-size-lg)',
                          color: 'var(--customer-primary)',
                        }}
                      />
                      <div
                        style={{ marginTop: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)' }}
                      >
                        Upload
                      </div>
                    </div>
                  )}
                </Upload>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{
                    height: 'var(--button-height-lg)',
                    fontSize: 'var(--font-size-base)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 'var(--font-weight-medium)',
                  }}
                >
                  Thêm vào giỏ hàng
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="💡 Lưu ý khi thêm sản phẩm"
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
              },
            }}
          >
            <ul
              style={{
                paddingLeft: 'var(--spacing-lg)',
                lineHeight: 'var(--line-height-relaxed)',
                margin: 0,
              }}
            >
              <li>Kiểm tra kỹ link sản phẩm trước khi thêm</li>
              <li>Đơn giá được tính bằng Nhân dân tệ (¥)</li>
              <li>Ghi rõ thuộc tính: màu sắc, size, phiên bản...</li>
              <li>Upload ảnh giúp bộ phận đặt hàng dễ dàng xác nhận sản phẩm</li>
              <li>Sau khi thêm vào giỏ, bạn có thể tạo đơn hàng từ trang "Giỏ hàng"</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CreateProduct;
