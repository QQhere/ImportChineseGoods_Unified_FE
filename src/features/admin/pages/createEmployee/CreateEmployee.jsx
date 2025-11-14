import { employeeApi } from '@admin/api/employeeApi';
import FormEmployee from '@admin/components/FormEmployee';
import { Breadcrumb, Card, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';

const { Title } = Typography;

function CreateEmployee() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const createEmployee = async (data) => {
    setLoading(true);
    try {
      const response = await employeeApi.createEmployee(data);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Thêm mới nhân viên thành công');
        setTimeout(() => {
          navigate('/admin/employees');
        }, 1000);
      } else {
        handleApiError(response, 'Thêm mới nhân viên thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
            title: <Link to="/admin/employees">Danh sách nhân viên</Link>,
          },
          {
            title: 'Thêm nhân viên mới',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thêm nhân viên mới
      </Title>

      <Card
        style={{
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
        <FormEmployee data={null} handleSubmit={createEmployee} loading={loading} />
      </Card>
    </div>
  );
}

export default CreateEmployee;
