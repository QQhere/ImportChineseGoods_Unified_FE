import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Flex, Typography, Popover, Popconfirm, Modal, Tag } from 'antd';
const { Text } = Typography;
import { useNavigate } from 'react-router-dom';
import statusTagMapping from '@shared/components/ui/Tag';
import Histories from './Histories';
import formatDate from '@shared/utils/formatDate';
import { bolApi } from '@admin/api/bolApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const AddBOList = ({ data }) => {
  const { notification } = useNotification();
  const [bols, setBOLs] = useState([]);
  useEffect(() => {
    if (data) {
      setBOLs(data.map((bol, index) => ({ ...bol, key: index + 1 })));
    }
  }, [data]);

  const handleUndo = async (record) => {
    const response = await bolApi.undoBOL(record.bol_code);
    if (isSuccess(response)) {
      notification.success({
        message: response?.message || 'Hủy nhập kho thành công',
      });

      setBOLs((prevBOLs) => {
        return prevBOLs.filter((bol) => bol.bol_code !== record.bol_code);
      });
    } else {
      notification.error({
        message: 'Hủy nhập kho thất bại',
        description: response?.message || 'Vui lòng thử lại.',
      });
    }
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
    },
    {
      title: 'Mã vận đơn',
      dataIndex: 'bol_code',
    },
    {
      title: 'Mã đơn hàng',
      render: (_, record) => record.order_id || record.consignment_id || record.anonymous_id || record.return_id,
    },
    {
      title: 'Loại đơn',
      render: (_, record) => {
        if (record.return_id) return <Tag color="orange">Đơn trả hàng</Tag>;
        if (record.order_id) return <Tag color="blue">Đơn đặt hàng hộ</Tag>;
        if (record.consignment_id) return <Tag color="cyan">Đơn ký gửi</Tag>;
        if (record.anonymous_id) return <Tag color="default">Đơn vô danh</Tag>;
        return '-';
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (_, record) => {
        // Đơn trả hàng với status shop_shipping hiển thị "Đang gửi hàng"
        const statusKey = record.return_id && record.status === 'shop_shipping'
          ? 'return_shipping_bol'
          : record.status;
        const StatusTag = statusTagMapping[statusKey];
        return (
          <Flex vertical>
            {StatusTag ? (
              <Popover
                content={<Histories data={record.histories} />}
                trigger="hover"
                placement="bottom"
              >
                <Space>
                  <StatusTag />
                </Space>
              </Popover>
            ) : (
              <Tag color="default">Không xác định</Tag>
            )}
            <Text>{formatDate(record.update_at)}</Text>
          </Flex>
        );
      },
    },
    {
      title: 'Cân nặng (kg)',
      dataIndex: 'weight',
      render: (weight) => (weight ? formatUnit.weight(weight) : '_'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => {
        const isVisible = record.status === 'shop_shipping';
        return (
          <Space size="middle">
            <Button
              color="danger"
              variant="filled"
              onClick={() => {
                Modal.confirm({
                  title: `Xác nhận xóa mã vận đơn ${record.bol_code}`,
                  content:
                    'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn xóa mã vận đơn này?',
                  okText: 'Xác nhận',
                  cancelText: 'Đóng',
                  rootClassName: 'admin-modal-confirm',
                  onOk: () => handleUndo(record),
                });
              }}
            >
              Hủy
            </Button>
          </Space>
        );
      },
    },
  ];

  return <Table columns={columns} dataSource={bols} bordered />;
};

export default AddBOList;
