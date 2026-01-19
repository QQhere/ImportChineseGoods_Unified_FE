import { transactionApi } from '@customer/api/transactionApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Button, Table, Typography, Card, Tag } from 'antd';
import { HistoryOutlined, WalletOutlined, CreditCardOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

function Transactions() {
  const { notification } = useNotification();
  const [transations, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      const query = {};
      const res = await transactionApi.queryTransaction(query, page, pageSize);
      if (isSuccess(res)) {
        const data = getData(res);
        setTransactions(
          (data?.transactions?.rows || []).map((order, index) => ({ ...order, key: index + 1 }))
        );
        setTotal(data?.transactions?.count || 0);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: res.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    fetchTransactions();
  }, [page, pageSize]);

  const handleCancel = async (record) => {
    const response = await transactionApi.cancelTransaction(record.id);
    if (isSuccess(response)) {
      notification.success({
        message: 'Hủy yêu cầu rút tiền thành công',
        description: response?.message || '',
      });
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction.id === record.id ? { ...transaction, status: 'cancelled' } : transaction
        )
      );
    } else {
      notification.error({
        message: 'Hủy yêu cầu rút tiền thất bại',
        description: response?.message || '',
      });
    }
  };

  const handlePageChange = (newPage, newPageSize) => {
    setPage(newPage);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };


  // Categories cộng tiền vào ví khách hàng
  const incomeCategories = ['deposit', 'refund', 'compensation', 'other_income'];

  const columns = [
    {
      title: 'Mã GD',
      dataIndex: 'id',
      align: 'center',
      width: 80,
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      render: (create_at) => formatDate(create_at),
      width: 140,
    },
    {
      title: 'Loại GD',
      dataIndex: 'category',
      render: (category) => {
        const categoryMapping = {
          deposit: { label: 'Nạp tiền', color: 'var(--color-success)' },
          payment: { label: 'Thanh toán', color: 'var(--color-error)' },
          withdraw: { label: 'Rút tiền', color: 'var(--color-error)' },
          refund: { label: 'Hoàn tiền', color: 'var(--color-success)' },
          compensation: { label: 'Bồi thường', color: 'var(--color-success)' },
          other_income: { label: 'Thu khác', color: 'var(--color-success)' },
        };
        const info = categoryMapping[category] || {
          label: category,
          color: 'var(--color-text-secondary)',
        };
        return <Text style={{ color: info.color }}>{info.label}</Text>;
      },
      width: 100,
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      render: (value, record) => {
        const isIncome = incomeCategories.includes(record.category);
        return (
          <Text
            strong
            style={{
              color: isIncome ? 'var(--color-success)' : 'var(--color-error)',
            }}
          >
            {isIncome ? '+' : '-'}
            {formatUnit.moneyVN(Math.abs(value))}
          </Text>
        );
      },
      width: 120,
    },
    {
      title: 'Số dư sau GD',
      dataIndex: 'balance_after',
      render: (balance_after) => (
        <Text style={{ fontWeight: 'var(--font-weight-medium)' }}>
          {formatUnit.moneyVN(balance_after)}
        </Text>
      ),
      width: 120,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
      width: 100,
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
        return info.label !== '-' ? (
          <Tag color={info.color} icon={info.icon}>
            {info.label}
          </Tag>
        ) : (
          '-'
        );
      },
      width: 110,
    },
    {
      title: 'Nội dung',
      dataIndex: 'content',
      ellipsis: true,
    },
    {
      title: 'Thao tác',
      width: 70,
      key: 'action',
      align: 'center',
      render: (_, record) => {
        const isVisible = record.status === 'processing' && record.category === 'withdraw';
        return isVisible ? (
          <Button danger size="small" onClick={() => handleCancel(record)}>
            Hủy
          </Button>
        ) : null;
      },
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: 'Lịch sử giao dịch',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <HistoryOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Lịch sử giao dịch
      </Title>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 0,
          },
        }}
      >
        <Table
          columns={columns}
          dataSource={transations}
          loading={loading}
          scroll={{ x: 900 }}
          size="middle"
          pagination={{
            current: page,
            pageSize: pageSize,
            total: total,
            onChange: handlePageChange,
            showSizeChanger: false,
            showTotal: (total, range) => (
              <Text
                style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}
              >
                Hiển thị {range[0]}-{range[1]} trong tổng {total} giao dịch
              </Text>
            ),
            style: { marginRight: 'var(--spacing-lg)' },
          }}
          style={{
            borderRadius: 'var(--radius-lg)',
          }}
        />
      </Card>
    </div>
  );
}

export default Transactions;
