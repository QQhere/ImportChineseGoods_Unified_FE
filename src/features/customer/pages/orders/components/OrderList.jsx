import React, { useEffect, useState } from 'react';
import { Table, Button, Typography, Image, Space, Flex, Modal, Tag } from 'antd';
import statusTagMapping from '@shared/components/ui/Tag';
import { useNavigate } from 'react-router-dom';
import { formatUnit } from '@shared/utils/formatUnit';
import { orderApi } from '@customer/api/orderApi';
import { isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
const { Text } = Typography;

const OrdersList = ({ data, total, loading, page, pageSize, onPageChange }) => {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [orders, setOrders] = useState(data.map((order, index) => ({ ...order, key: index + 1 })));
  useEffect(() => {
    setOrders(data.map((order, index) => ({ ...order, key: index + 1 })));
  }, [data]);

  const handleCancel = async (record) => {
    const response = await orderApi.cancelOrder(record.id);
    if (isSuccess(response)) {
      notification.success({
        message: 'Hủy đơn hàng thành công',
        description: response?.message || '',
      });
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === record.id ? { ...order, status: 'cancelled' } : order
        )
      );
    } else {
      notification.error({
        message: 'Hủy đơn hàng thất bại',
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
      width: '4%',
    },

    {
      title: 'Ảnh',
      dataIndex: 'products',
      render: (products) => {
        return <Image width={80} height={80} src={products[0]?.image_url} loading="lazy" />;
      },
      width: '100px',
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
    },
    {
      title: 'Thông tin tài chính',
      render: (_, record) => {
        const amountPaid =
          record.amount_paid === null
            ? formatUnit.moneyVN(0)
            : formatUnit.moneyVN(record.amount_paid);
        return (
          <Flex justify="space-between">
            <Flex vertical>
              <p>Tổng đơn:</p>
              <Text type="success">Đã thanh toán:</Text>
              <Text type="danger">Còn nợ:</Text>
            </Flex>
            <Flex vertical justify="flex-end" style={{ textAlign: 'end' }}>
              <Text>{formatUnit.moneyVN(record.total_amount)}</Text>
              <Text type="success">{amountPaid}</Text>
              <Text type="danger">{formatUnit.moneyVN(record.outstanding_amount)}</Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      // width: '30%',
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
      title: 'Thanh toán',
      dataIndex: 'payment_status',
      align: 'center',
      render: (payment_status) => {
        const PaymentStatusTag = statusTagMapping[payment_status];
        return PaymentStatusTag ? <PaymentStatusTag /> : <Tag color="default">-</Tag>;
      },
      width: 140,
    },
    {
      title: 'Thao tác',
      width: '100px',
      key: 'action',
      render: (_, record) => {
        const visibleStatus = ['waiting_deposit', 'deposited'];
        const isVisible = visibleStatus.includes(record.status);
        const isDeposited = record.status === 'waiting_deposit';
        return (
          <Flex vertical gap="middle">
            <Space size="middle">
              <Button
                color="primary"
                variant="filled"
                onClick={() => navigate(`/customer/orders/${record.id}`)}
              >
                Xem
              </Button>

              {isVisible && (
                <Button
                  color="danger"
                  variant="filled"
                  onClick={() => {
                    Modal.confirm({
                      title: `Xác nhân hủy đơn hàng ${record.id}`,
                      content:
                        'Thao tác này không thể hoàng tác. Bạn có chắc chắn muốn hủy đơn hàng này?',
                      okText: 'Xác nhận',
                      cancelText: 'Đóng',
                      footer: (_, { OkBtn, CancelBtn }) => (
                        <>
                          <CancelBtn />
                          <OkBtn />
                        </>
                      ),
                      onOk: () => handleCancel(record),
                    });
                  }}
                >
                  Hủy
                </Button>
              )}
            </Space>
            {isDeposited && (
              <Button
                color="primary"
                variant="solid"
                onClick={() => navigate(`/customer/orders/${record.id}/deposit`)}
              >
                Đặt cọc
              </Button>
            )}
          </Flex>
        );
      },
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={orders}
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

export default OrdersList;
