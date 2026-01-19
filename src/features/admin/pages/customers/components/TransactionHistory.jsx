import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Table, Tag } from 'antd';
import { WalletOutlined, CreditCardOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';

const categoryMapping = {
  deposit: { label: 'Nạp tiền', color: 'green' },
  withdraw: { label: 'Rút tiền', color: 'orange' },
};

const TransactionHistory = ({ data, total, loading, page, pageSize, onPageChange }) => {
  const [transactions, setTransactions] = useState(
    data.map((transaction, index) => ({ ...transaction, key: index + 1 }))
  );

  useEffect(() => {
    setTransactions(data.map((transaction, index) => ({ ...transaction, key: index + 1 })));
  }, [data]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      render: (text, record) => {
        const currentPage = page || 1;
        const currentPageSize = pageSize || 10;
        return (currentPage - 1) * currentPageSize + record.key;
      },
      width: 60,
      align: 'center',
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      render: (customer) => {
        if (!customer) return '-';
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{customer.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{customer.id}</div>
          </div>
        );
      },
      width: 180,
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      render: (value, record) => {
        const isDeposit = record.category === 'deposit';
        return (
          <span style={{ color: isDeposit ? '#52c41a' : '#ff4d4f', fontWeight: 600 }}>
            {isDeposit ? '+' : '-'}
            {formatUnit.moneyVN(value)}
          </span>
        );
      },
      width: 150,
      align: 'right',
    },
    {
      title: 'Số dư sau GD',
      dataIndex: 'balance_after',
      render: (balance_after) => <span>{formatUnit.moneyVN(balance_after)}</span>,
      width: 150,
      align: 'right',
    },
    {
      title: 'Ghi chú',
      dataIndex: 'content',
      ellipsis: true,
      render: (content) => content || '-',
    },
    {
      title: 'Loại giao dịch',
      dataIndex: 'category',
      render: (category) => {
        const mapping = categoryMapping[category];
        if (!mapping) return category;
        return <Tag color={mapping.color}>{mapping.label}</Tag>;
      },
      width: 120,
      align: 'center',
    },
    {
      title: 'Phương thức',
      dataIndex: 'payment_method',
      render: (method) => {
        const methodMapping = {
          balance: { label: 'Số dư ví', color: 'blue', icon: <WalletOutlined /> },
          bank_transfer: { label: 'Chuyển khoản', color: 'cyan', icon: <CreditCardOutlined /> },
          e_wallet: { label: 'Ví điện tử', color: 'magenta', icon: <WalletOutlined /> },
          credit_card: { label: 'Thẻ tín dụng', color: 'purple', icon: <CreditCardOutlined /> },
          other: { label: 'Khác', color: 'default', icon: null },
        };
        const info = methodMapping[method] || { label: method || '-', color: 'default', icon: null };
        return (
          <Tag color={info.color} icon={info.icon}>
            {info.label}
          </Tag>
        );
      },
      width: 110,
      align: 'center',
    },
    {
      title: 'Nhân viên',
      dataIndex: 'employee',
      render: (employee) => {
        if (!employee) return '-';
        return employee.username || employee.name || '-';
      },
      width: 120,
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      render: (create_at) => formatDate(create_at),
      width: 160,
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={transactions}
      bordered
      size="middle"
      pagination={{
        current: page,
        pageSize: pageSize || 10,
        total: total,
        onChange: (newPage, newPageSize) => onPageChange(newPage, newPageSize),
        showSizeChanger: false,
      }}
      loading={loading}
      scroll={{ x: 1000 }}
    />
  );
};

export default TransactionHistory;
