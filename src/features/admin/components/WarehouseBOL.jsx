import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Flex, Typography, Popover, Popconfirm, Modal, Select, Tag } from 'antd';
const { Text } = Typography;
import { useNavigate, Link } from 'react-router-dom';
import statusTagMapping from '@shared/components/ui/Tag';
import Histories from './Histories';
import formatDate from '@shared/utils/formatDate';
import { bolApi } from '@admin/api/bolApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { adminData } from '@admin/api/adminDataApi';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
import { EyeOutlined } from '@ant-design/icons';

const WarehouseBOL = ({ data, total, loading, page, pageSize, onPageChange }) => {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [bols, setBOLs] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customer, setCustomer] = useState(false);
  const [options, setOptions] = useState([]);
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

  const handleSearchCustomer = async (value) => {
    const response = await adminData.getCustomer({ search: value });
    if (isSuccess(response)) {
      const data = getData(response);
      const customerOptions = (data?.customers || []).map((item) => ({
        label: `${item.id} - ${item.name}`,
        value: item.id,
      }));
      setOptions(customerOptions);
    } else {
      notification.error({
        message: 'Lỗi khi tìm kiếm khách hàng',
        description: response?.message || 'Không tìm thấy khách hàng',
      });
    }
  };

  const handleOrder = async () => {
    if (selectedRows.length === 0) {
      notification.error({
        message: 'Không có đơn vô danh nào được chọn',
        description: 'Vui lòng chọn đơn vô danh để gán',
      });
      return;
    }

    if (!customer) {
      notification.error({
        message: 'Chưa chọn khách hàng',
        description: 'Vui lòng chọn khách hàng để gán',
      });
      return;
    }

    const dataToSend = {
      customer_id: customer,
      bols: selectedRows,
    };

    const response = await bolApi.assignCustomer(dataToSend);
    if (isSuccess(response)) {
      notification.success({
        message: 'Gán khách hàng thành công',
        description: response?.message || '',
      });
      setTimeout(() => {
        navigate(0);
      }, 500);
    } else {
      notification.error({
        message: 'Gán khách hàng thất bại',
        description: response?.message || '',
      });
    }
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
    },
    {
      title: 'Mã vận đơn',
      dataIndex: 'bol_code',
    },
    {
      title: 'Mã khách hàng',
      render: (_, record) => {
        if (record.return_id) {
          return record?.orderReturn?.order?.customer_id || record?.orderReturn?.consignment?.customer_id || '_';
        }
        return record?.order?.customer_id || record?.consignment?.customer_id || '_';
      },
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
                content={
                  <Histories
                    data={
                      record?.order?.histories ||
                      record?.consignment?.histories ||
                      record?.anonymous?.histories ||
                      record?.orderReturn?.histories
                    }
                  />
                }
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
        // Xác định link chi tiết dựa vào loại đơn
        const getDetailLink = () => {
          if (record.return_id) return `/admin/returns/${record.return_id}`;
          if (record.order_id) return `/admin/orders/${record.order_id}`;
          if (record.consignment_id) return `/admin/consignments/${record.consignment_id}`;
          return null;
        };
        const detailLink = getDetailLink();

        return (
          <Space size="middle">
            {detailLink && (
              <Link to={detailLink}>
                <Button type="primary" icon={<EyeOutlined />}>
                  Xem
                </Button>
              </Link>
            )}
            <Button
              color="danger"
              variant="filled"
              onClick={() => {
                Modal.confirm({
                  title: `Xác nhận hủy nhập kho ${record.bol_code}`,
                  content:
                    'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn hủy nhập kho mã vận đơn này?',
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

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRowKeys(selectedRowKeys);
      setSelectedRows(selectedRows);
    },
    getCheckboxProps: (record) => ({
      disabled: record.order_id || record.consignment_id || record.return_id,
      name: record.name,
    }),
  };

  return (
    <>
      <Flex gap="20px" align="center" justify="center" style={{ margin: '10px' }}>
        <p>Gán khách hàng: </p>
        <Select
          showSearch
          placeholder="Gán khách hàng"
          filterOption={false}
          onSearch={handleSearchCustomer}
          onChange={(value) => setCustomer(value)}
          options={options}
          allowClear
          style={{ width: 300 }}
        />
        <Button type="primary" onClick={handleOrder}>
          Gán
        </Button>
      </Flex>
      <Table
        rowSelection={{
          type: 'checkbox',
          ...rowSelection,
        }}
        columns={columns}
        dataSource={bols}
        bordered
        pagination={{
          current: page,
          pageSize: pageSize || 1000,
          total: total,
          onChange: (newPage, newPageSize) => onPageChange(newPage, newPageSize),
        }}
        loading={loading}
      />
    </>
  );
};

export default WarehouseBOL;
