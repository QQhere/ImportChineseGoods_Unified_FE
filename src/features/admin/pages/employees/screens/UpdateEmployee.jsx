import { employeeApi } from '@admin/api/employeeApi';
import FormEmployee from '@admin/components/FormEmployee';
import { Breadcrumb, Card, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Title } = Typography;

function UpdateEmployee() {
  const { employee_id } = useParams();
  const { notification } = useNotification();
  const [employee, setEmployee] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchEmployee = async () => {
    const response = await employeeApi.getEmployee(employee_id);
    if (isSuccess(response)) {
      const data = getData(response);
      setEmployee(data?.employee || {});
    } else {
      notification.error({
        message: 'Lỗi khi lấy dữ liệu',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  const updateEmployee = async (data) => {
    const response = await employeeApi.updateEmployee(employee_id, data);
    if (isSuccess(response)) {
      notification.success({
        message: 'Cập nhật nhân viên thành công',
      });
    } else {
      notification.error({
        message: 'Cập nhật nhân viên thất bại',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchEmployee();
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
            title: 'Cập nhật nhân viên',
          },
          {
            title: employee?.name,
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Cập nhật nhân viên - {employee?.name}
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
        <FormEmployee
          data={employee}
          handleSubmit={updateEmployee}
          loading={loading}
          setLoading={setEmployee}
        />
      </Card>
    </div>
  );
}

export default UpdateEmployee;
