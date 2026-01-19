import { PlusOutlined } from '@ant-design/icons';
import { employeeApi } from '@admin/api/employeeApi';
import { AuthContext } from '@shared/contexts/authcontext';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { Form, Input, Button, Upload, Flex, Card } from 'antd';
import { useContext, useEffect, useState } from 'react';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function Information() {
  const { auth } = useContext(AuthContext);
  const { notification } = useNotification();
  const [form] = Form.useForm();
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
        <Form.Item label="Họ và tên" name="name" style={{ marginBottom: 'var(--spacing-md)' }}>
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item label="Số điện thoại" name="phone" style={{ marginBottom: 'var(--spacing-md)' }}>
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item label="Email" name="email" style={{ marginBottom: 'var(--spacing-md)' }}>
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
          extra={`Chỉ hỗ trợ ảnh JPG, PNG, GIF, WEBP. Dung lượng tối đa ${MAX_FILE_SIZE_MB}MB.`}
        >
          <Upload
            listType="picture-card"
            maxCount={1}
            accept="image/jpeg,image/png,image/gif,image/webp"
            fileList={fileList}
            beforeUpload={(file) => {
              // Kiểm tra định dạng file
              if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                notification.error({
                  message: 'Định dạng không hợp lệ',
                  description: 'Chỉ hỗ trợ ảnh JPG, PNG, GIF, WEBP.',
                });
                return Upload.LIST_IGNORE;
              }
              // Kiểm tra dung lượng file
              if (file.size > MAX_FILE_SIZE_BYTES) {
                notification.error({
                  message: 'Dung lượng quá lớn',
                  description: `Ảnh phải nhỏ hơn ${MAX_FILE_SIZE_MB}MB.`,
                });
                return Upload.LIST_IGNORE;
              }
              // Tạo preview URL cho file
              const previewUrl = URL.createObjectURL(file);
              setFileList([
                {
                  uid: file.uid || '-1',
                  name: file.name,
                  status: 'done',
                  url: previewUrl,
                  originFileObj: file,
                },
              ]);
              return false;
            }}
            onRemove={() => setFileList([])}
          >
            {fileList.length === 0 && (
              <button style={{ border: 0, background: 'none' }} type="button">
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
              </button>
            )}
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
