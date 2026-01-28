import React, { useEffect, useState } from 'react';
import { Button, Form, Upload, Breadcrumb, Select, Typography, Card, Row, Col } from 'antd';
import { PlusOutlined, WarningOutlined, FileImageOutlined } from '@ant-design/icons';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { sanitizeInput } from '@shared/utils/sanitize';
import { Link } from 'react-router-dom';
import { complaintApi } from '@customer/api/complaintApi';
import TextArea from 'antd/es/input/TextArea';
import { getData } from '@customer/api/getDataApi';
import { COMPLAINT_OPTIONS } from '@shared/constants/AppResource';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const CreateComplaint = () => {
  const [form] = Form.useForm();
  const { notification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [dataOrder, setDataOrder] = useState({});
  const [orderType, setOrderType] = useState([]);
  const [orderData, setOrderData] = useState(false);
  const handleData = (value) => {
    setOrderType(dataOrder[value]);
    setOrderData(null);
  };
  const handlCheck = (value) => {
    setOrderData(value);
  };

  const selectData = [
    {
      label: 'Đơn đặt hàng',
      value: 'orders',
    },
    {
      label: 'Đơn ký gửi',
      value: 'consignments',
    },
  ];

  useEffect(() => {
    const fetchOrder = async () => {
      const res = await getData.complaintOrderData();
      if (res.status === 200) {
        setDataOrder(res.data);
      }
    };
    fetchOrder();
  }, []);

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

    try {
      const sanitizedData = {
        type: sanitizeInput(values.type),
        order_id: values.order_type === 'orders' ? orderData : null,
        consignment_id: values.order_type === 'consignments' ? orderData : null,
        description: sanitizeInput(values.description),
        image_url: formData.get('image_url') || null,
      };

      const res = await complaintApi.create(sanitizedData);

      if (res.status === 200) {
        notification.success({
          message: 'Tạo khiếu nại thành công',
          description: res?.RM ?? '',
        });

        setFileList([]);
        form.resetFields();
        setLoading('');
      } else {
        notification.error({
          message: 'Có lỗi xảy ra khi tạo khiếu nại!',
          description: res?.RM ?? '',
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
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/complaints">Khiếu nại</Link>,
          },
          {
            title: 'Tạo khiếu nại',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <WarningOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Tạo khiếu nại mới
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
                label="Loại khiếu nại"
                name="type"
                rules={[{ required: true, message: 'Hãy chọn loại khiếu nại!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Select
                  placeholder="Chọn loại khiếu nại"
                  options={COMPLAINT_OPTIONS}
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Loại đơn hàng"
                name="order_type"
                rules={[{ required: true, message: 'Hãy chọn loại đơn!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Select
                  placeholder="Chọn loại đơn hàng"
                  onChange={handleData}
                  options={selectData}
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Đơn hàng"
                name="order"
                rules={[{ required: true, message: 'Hãy chọn đơn hàng!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Select
                  showSearch
                  placeholder="Chọn đơn hàng"
                  onChange={handlCheck}
                  options={orderType.map((item) => ({
                    label: `Đơn hàng #${item.id}`,
                    value: item.id,
                  }))}
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Mô tả chi tiết"
                name="description"
                rules={[{ required: true, message: 'Hãy nhập mô tả khiếu nại!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
                tooltip="Vui lòng mô tả rõ ràng vấn đề bạn gặp phải"
              >
                <TextArea
                  rows={5}
                  placeholder="Mô tả chi tiết về vấn đề khiếu nại..."
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Hình ảnh minh chứng"
                valuePropName="fileList"
                getValueFromEvent={normFile}
                style={{ marginBottom: 'var(--spacing-xl)' }}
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
                    </button>
                  )}
                </Upload>
                <Text type="secondary" style={{ fontSize: 'var(--font-size-xs)' }}>
                  Tải lên hình ảnh minh chứng (tùy chọn)
                </Text>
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
                  Gửi khiếu nại
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="💡 Lưu ý khi tạo khiếu nại"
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
              <li>Chọn đúng loại khiếu nại để được xử lý nhanh chóng</li>
              <li>Chọn chính xác đơn hàng hoặc đơn ký gửi cần khiếu nại</li>
              <li>Mô tả chi tiết và rõ ràng vấn đề bạn gặp phải</li>
              <li>Đính kèm hình ảnh minh chứng nếu có</li>
              <li>Khiếu nại sẽ được xử lý trong vòng 24-48h</li>
              <li>Bạn có thể theo dõi trạng thái khiếu nại trong danh sách khiếu nại</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CreateComplaint;
