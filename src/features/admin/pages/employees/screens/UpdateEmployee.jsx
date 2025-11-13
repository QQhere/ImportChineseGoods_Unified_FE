import { employeeApi } from '@admin/api/employeeApi';
import FormEmployee from '@admin/components/FormEmployee';
import { Breadcrumb, Divider, notification } from 'antd';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';

function UpdateEmployee() {
  const { employee_id } = useParams();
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
            title: 'Cập nhật nhân viên',
          },
          {
            title: employee?.name,
          },
        ]}
      />
      <Divider />
      <FormEmployee
        data={employee}
        handleSubmit={updateEmployee}
        loading={loading}
        setLoading={setEmployee}
      />
    </div>
  );
}

export default UpdateEmployee;
