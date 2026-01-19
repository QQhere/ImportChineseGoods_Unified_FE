import { parametersApi } from '@shared/api/parameterApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Card, Flex, Typography, Input, Button } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

function Parameters() {
  const { notification } = useNotification();
  const [parameters, setParameters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingParams, setEditingParams] = useState({});

  const params = ['applicable_rate', 'original_rate', 'weight_fee', 'original_weight_fee'];

  // Các parameter không hiển thị
  const hiddenParams = ['storage_warning_days', 'warehouse_china', 'office_vietnam'];

  const fetchParameters = async () => {
    const response = await parametersApi.getAll();
    if (isSuccess(response)) {
      const data = getData(response);
      const params = data?.parameters || [];
      const paramMap = params.reduce((acc, param) => {
        acc[param.id] = param.value;
        return acc;
      }, {});
      setParameters(params);
      setEditingParams(paramMap);
    } else {
      notification.error({
        message: 'Lỗi khi lấy dữ liệu',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  const handleSave = async (param) => {
    const updatedValue = editingParams[param.id];

    if (params.includes(param.type) && (isNaN(updatedValue) || updatedValue < 0)) {
      notification.error({
        message: `Lỗi khi cập nhật ${param.name}`,
        description: 'Giá trị phải là số không âm.',
      });
      return;
    }

    const response = await parametersApi.update(param.id, { value: updatedValue });

    if (isSuccess(response)) {
      notification.success({
        message: 'Cập nhật thành công',
        description: `${param.name} đã được cập nhật.`,
      });
      fetchParameters();
    } else {
      notification.error({
        message: 'Lỗi khi cập nhật',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  const handleChange = (id, value) => {
    setEditingParams((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  useEffect(() => {
    setLoading(true);
    fetchParameters();
    setLoading(false);
  }, []);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Thông số chung',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Cài đặt thông số hệ thống
      </Title>

      <Card
        title="Thông số chung"
        style={{
          maxWidth: '800px',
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
        <Flex vertical gap="var(--spacing-md)">
          {parameters.filter(item => !hiddenParams.includes(item.type)).map((item, index) => (
            <Flex
              key={index}
              justify="space-between"
              align="center"
              style={{
                padding: 'var(--spacing-sm) var(--spacing-md)',
                borderRadius: 'var(--radius-base)',
                backgroundColor: 'var(--color-background)',
              }}
            >
              <Text
                strong
                style={{
                  minWidth: '180px',
                  fontSize: 'var(--font-size-base)',
                }}
              >
                {item.name}
              </Text>
              <Flex
                align="center"
                gap="var(--spacing-sm)"
                style={{ flex: 1, justifyContent: 'flex-end' }}
              >
                <Input
                  value={editingParams[item.id]}
                  onChange={(e) => handleChange(item.id, e.target.value)}
                  style={{ width: '400px' }}
                />
                <Button type="primary" icon={<SaveOutlined />} onClick={() => handleSave(item)}>
                  Lưu
                </Button>
              </Flex>
            </Flex>
          ))}
        </Flex>
      </Card>
    </div>
  );
}

export default Parameters;
