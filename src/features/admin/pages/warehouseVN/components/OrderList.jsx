import Histories from '@admin/components/Histories';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Flex, Form, Typography, Table, Popover, Tag, Space } from 'antd';
import { resetWarned } from 'antd/es/_util/warning';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const { Text } = Typography;

function OrderList({ data, setSelectedRowKeys, setSelectedRows }) {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    setOrders(data.map((order, index) => ({ ...order, key: index + 1 })));
  }, [data]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      width: 50,
      fixed: 'left',
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      width: 110,
    },
    {
      title: 'Mã vận đơn',
      render: (_, record) => record.bol?.bol_code || '-',
      width: 120,
    },
    {
      title: 'Thông tin tài chính',
      width: 220,
      render: (_, record) => {
        const amountPaid =
          record.amountPaid === null
            ? formatUnit.moneyVN(0)
            : formatUnit.moneyVN(record.amount_paid);
        return (
          <Flex justify="space-between" gap={8}>
            <Flex vertical>
              <Text>Tổng đơn:</Text>
              <Text type="success">Đã TT:</Text>
              <Text type="danger">Còn nợ:</Text>
            </Flex>
            <Flex vertical style={{ textAlign: 'end' }}>
              <Text>{formatUnit.moneyVN(record.total_amount)}</Text>
              <Text type="success">{amountPaid}</Text>
              <Text type="danger">{formatUnit.moneyVN(record.outstanding_amount)}</Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: 'Cân nặng',
      dataIndex: 'weight',
      render: (weight) => formatUnit.weight(weight),
      width: 90,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 150,
      render: (_, record) => {
        const StatusTag = statusTagMapping[record.status];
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
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formatDate(record.update_at)}
            </Text>
          </Flex>
        );
      },
    },
  ];
  return (
    <Table
      rowSelection={{
        type: 'checkbox',
        onChange: (selectedRowKeys, selectedRows) => {
          setSelectedRowKeys(selectedRowKeys);
          setSelectedRows(selectedRows);
        },
      }}
      dataSource={orders}
      columns={columns}
      pagination={false}
      bordered
      scroll={{ x: 740 }}
      size="small"
    />
  );
}

export default OrderList;
