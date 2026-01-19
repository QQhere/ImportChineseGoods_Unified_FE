import { useEffect, useState } from 'react';
import { Table, Button, Typography, Flex, Modal, Tag, Tooltip } from 'antd';
import {
  SafetyCertificateOutlined,
  EditOutlined,
  LockOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import formatDate from '@shared/utils/formatDate';
import { employeeApi } from '@admin/api/employeeApi';
import { useNotification } from '@shared/hooks/useNotification';
import EmployeePermissionModal from '@admin/pages/roles/components/EmployeePermissionModal';
const { Text } = Typography;

const EmployeeList = ({ data, total, loading, page, pageSize, onPageChange }) => {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [employees, setEmployees] = useState(
    data.map((employee, index) => ({ ...employee, key: index + 1 }))
  );
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    setEmployees(data.map((employee, index) => ({ ...employee, key: index + 1 })));
  }, [data]);

  const openPermissionModal = (employee) => {
    setSelectedEmployee(employee);
    setPermissionModalOpen(true);
  };

  const closePermissionModal = () => {
    setPermissionModalOpen(false);
    setSelectedEmployee(null);
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      render: (text, record) => {
        page = page || 1;
        pageSize = pageSize || 1000;
        return (page - 1) * pageSize + record.key;
      },
      width: '4%',
    },
    {
      title: 'Họ tên',
      dataIndex: 'name',
      width: '15%',
    },
    {
      title: 'Username',
      dataIndex: 'username',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'is_active',
      render: (isActive) => {
        return isActive ? <Tag color="green">Hoạt động</Tag> : <Tag color="red">Đã khóa</Tag>;
      },
    },
    {
      title: 'Thông tin',
      render: (_, record) => {
        return (
          <Flex justify="space-between">
            <Flex vertical>
              <Text>Email:</Text>
              <Text>Điện thoại:</Text>
              <Text>Ngày tạo:</Text>
              <Text>Ngày cập nhật:</Text>
            </Flex>
            <Flex vertical justify="flex-end" style={{ textAlign: 'end' }}>
              <Text>{record.email}</Text>
              <Text>{record.phone}</Text>
              <Text>{formatDate(record.create_at)}</Text>
              <Text>{formatDate(record.update_at)}</Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      render: (role) => {
        return role === 'admin'
          ? 'Quản lý'
          : role === 'accountant'
            ? 'Kế toán'
            : role === 'sales'
              ? 'Cộng tác viên'
              : role === 'order'
                ? 'Nhân viên đặt hàng'
                : 'Nhân viên kho';
      },
    },
    {
      title: 'Thao tác',
      width: '150px',
      key: 'action',
      align: 'center',
      render: (_, record) => {
        const isLocked = record.is_active === true;
        const isAdminUser = record.role === 'admin';

        return (
          <Flex gap="small" justify="center">
            <Tooltip title="Cập nhật">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => navigate(`update/${record.id}`)}
              />
            </Tooltip>
            {!isAdminUser && (
              <Tooltip title="Phân quyền">
                <Button
                  type="text"
                  icon={<SafetyCertificateOutlined />}
                  onClick={() => openPermissionModal(record)}
                />
              </Tooltip>
            )}
            {isLocked ? (
              <Tooltip title="Khóa tài khoản">
                <Button
                  type="text"
                  danger
                  icon={<LockOutlined />}
                  onClick={() =>
                    Modal.confirm({
                      title: 'Xác nhận khóa tài khoản',
                      content: `Bạn có chắc chắn muốn khóa tài khoản "${record.name}"?`,
                      okText: 'Khóa',
                      cancelText: 'Hủy',
                      rootClassName: 'admin-modal-confirm',
                      onOk: () => handleLock(record.id),
                    })
                  }
                />
              </Tooltip>
            ) : (
              <Tooltip title="Mở khóa">
                <Button
                  type="text"
                  icon={<UnlockOutlined />}
                  style={{ color: 'var(--success-color)' }}
                  onClick={() => handleLock(record.id)}
                />
              </Tooltip>
            )}
          </Flex>
        );
      },
    },
  ].filter(Boolean);

  const handleLock = async (id) => {
    const response = await employeeApi.lockEmployee(id);
    if (response?.status === 200) {
      notification.success({
        message: 'Cập nhật thành công',
      });
      setTimeout(() => {
        navigate(0);
      }, 1000);
    } else {
      notification.error({
        message: 'Cập nhật thất bại',
        description: response?.RM || 'Vui lòng thử lại.',
      });
    }
  };

  return (
    <>
      <Table
        columns={columns}
        bordered
        dataSource={employees}
        pagination={{
          current: page,
          pageSize: pageSize || 1000,
          total: total,
          onChange: (newPage, newPageSize) => onPageChange(newPage),
        }}
        loading={loading}
      />

      <EmployeePermissionModal
        open={permissionModalOpen}
        employeeId={selectedEmployee?.id}
        employeeName={selectedEmployee?.name}
        onClose={closePermissionModal}
      />
    </>
  );
};

export default EmployeeList;
