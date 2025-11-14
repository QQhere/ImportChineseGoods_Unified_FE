import React, { useEffect, useState, useContext } from 'react';
import { Table, Button, notification, Space, Modal } from 'antd';

import { useNavigate } from 'react-router-dom';
import statusTagMapping from './Tag';
import { AuthContext } from '@shared/contexts/authcontext';
import { isSuccess } from '@shared/utils/responseHelper';

const ConsignmentsList = ({
  data,
  total,
  loading,
  page,
  pageSize,
  onPageChange,
  consignmentApi,
}) => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const prefix = auth.userType === 'customer' ? '/customer' : '/admin';
  const [consignments, setConsignments] = useState(
    data ? data.map((consignment, index) => ({ ...consignment, key: index + 1 })) : []
  );
  useEffect(() => {
    setConsignments(data.map((consignment, index) => ({ ...consignment, key: index + 1 })));
  }, [data]);

  const handleDelete = async (record) => {
    const consignmentToDelete = consignments.find((item) => item.key === record.key);

    const response = await consignmentApi.deleteConsignment(consignmentToDelete);
    if (isSuccess(response)) {
      notification.success({
        message: 'Xóa thành công',
        description: response?.message || '',
      });
      const newConsignments = consignments.filter((item) => item.key !== record.key);
      setConsignments(newConsignments);
    } else {
      notification.error({
        message: 'Xóa thất bại',
        description: response?.message || '',
      });
    }
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      align: 'center',
      render: (text, record) => {
        page = page || 1;
        pageSize = pageSize || 1000;
        return (page - 1) * pageSize + record.key;
      },
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
    },
    {
      title: 'Mã vận đơn',
      render: (_, record) => record.bol?.bol_code || record.bol_code,
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      width: '30%',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => {
        const isVisible = record.status === 'shop_shipping';
        return (
          <Space size="middle">
            <Button
              color="primary"
              variant="filled"
              onClick={() => navigate(`${prefix}/consignments/${record.id}`)}
            >
              Xem
            </Button>

            {isVisible && (
              <Button
                color="danger"
                variant="filled"
                onClick={() => {
                  Modal.confirm({
                    title: `Xác nhận xóa đơn hàng ${record.id}`,
                    content:
                      'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn xóa đơn hàng này?',
                    okText: 'Xác nhận',
                    cancelText: 'Đóng',
                    rootClassName: 'admin-modal-confirm',
                    onOk: async () => {
                      await handleDelete(record);
                    },
                  });
                }}
              >
                Xóa
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={consignments}
      bordered
      pagination={{
        current: page,
        pageSize: pageSize || 1000,
        total: total,
        onChange: (newPage, newPageSize) => onPageChange(newPage, newPageSize),
      }}
      loading={loading}
    />
  );
};

export default ConsignmentsList;
