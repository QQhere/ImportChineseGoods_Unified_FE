import { transactionApi } from '@admin/api/transactionApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Button, Divider, Flex, Modal, Select, Table, Tag } from 'antd';
import { WalletOutlined, CreditCardOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';

function TransactionsAll({ data, total, loading, page, pageSize, onPageChange }) {
  const { notification } = useNotification();
  const [transations, setTransactions] = useState(
    data.map((transaction, index) => ({ ...transaction, key: index + 1 }))
  );

  useEffect(() => {
    setTransactions(data.map((transaction, index) => ({ ...transaction, key: index + 1 })));
  }, [data]);

  const approveTransaction = async (record) => {
    const response = await transactionApi.approveTransaction(record.id);
    if (response.status === 200) {
      notification.success({
        message: 'Xác nhận yêu cầu rút tiền thành công',
        description: response?.RM || '',
      });
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction.id === record.id ? { ...transaction, status: 'completed' } : transaction
        )
      );
    } else {
      notification.error({
        message: 'Xác nhận yêu cầu rút tiền thất bại',
        description: response?.RM || '',
      });
    }
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      render: (text, record) => {
        return (page - 1) * pageSize + record.key;
      },
      width: 60,
      fixed: 'left',
    },
    {
      title: 'Mã GD',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      render: (create_at) => formatDate(create_at),
      width: 100,
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      render: (customer) => (
        <span style={{ whiteSpace: 'nowrap' }}>
          {customer?.id} - {customer?.name}
        </span>
      ),
      width: 180,
      ellipsis: true,
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      render: (value) => formatUnit.moneyVN(value),
      width: 120,
      align: 'right',
    },
    {
      title: 'Số dư sau GD',
      dataIndex: 'balance_after',
      render: (balance_after) => formatUnit.moneyVN(balance_after),
      width: 120,
      align: 'right',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
      width: 110,
    },
    {
      title: 'Loại GD',
      dataIndex: 'category',
      render: (category) => {
        const categoryMapping = {
          deposit: 'Nạp tiền',
          withdraw: 'Rút tiền',
          refund: 'Hoàn tiền',
          payment: 'Thanh toán',
          compensation: 'Bồi thường',
          other_income: 'Thu khác',
        };
        return categoryMapping[category] || category;
      },
      width: 100,
    },
    {
      title: 'Phương thức',
      dataIndex: 'payment_method',
      render: (method) => {
        const methodMapping = {
          balance: { label: 'Ví', color: 'blue', icon: <WalletOutlined /> },
          bank_transfer: { label: 'CK', color: 'cyan', icon: <CreditCardOutlined /> },
          e_wallet: { label: 'VĐT', color: 'magenta', icon: <WalletOutlined /> },
          credit_card: { label: 'Thẻ', color: 'purple', icon: <CreditCardOutlined /> },
          other: { label: 'Khác', color: 'default', icon: null },
        };
        const info = methodMapping[method] || { label: method || '-', color: 'default', icon: null };
        return (
          <Tag color={info.color} icon={info.icon}>
            {info.label}
          </Tag>
        );
      },
      width: 90,
    },
    {
      title: 'Nội dung',
      dataIndex: 'content',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'NV xử lý',
      dataIndex: 'employee',
      render: (employee) => employee?.username || '-',
      width: 100,
      ellipsis: true,
    },
    {
      title: 'Thao tác',
      width: 80,
      key: 'action',
      fixed: 'right',
      render: (_, record) => {
        const visibleStatus = ['processing'];
        const isVisible = visibleStatus.includes(record.status);
        return isVisible ? (
          <Button
            type="primary"
            size="small"
            onClick={() => {
              Modal.confirm({
                title: `Xác nhận duyệt lệnh rút tiền ${record.id}`,
                content: 'Thao tác này không thể hoàn tác.',
                okText: 'Xác nhận',
                cancelText: 'Đóng',
                rootClassName: 'admin-modal-confirm',
                onOk: () => approveTransaction(record),
              });
            }}
          >
            Duyệt
          </Button>
        ) : null;
      },
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={transations}
      bordered
      size="small"
      scroll={{ x: 1300 }}
      pagination={{
        current: page,
        pageSize: pageSize || 50,
        total: total,
        onChange: (newPage, newPageSize) => {
          onPageChange(newPage);
        },
      }}
      loading={loading}
    />
  );
}

export default TransactionsAll;
