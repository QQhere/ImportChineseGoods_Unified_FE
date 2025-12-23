import { transactionApi } from '@customer/api/transactionApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Button, Flex, Select, Table, Typography, Card, Space, Statistic, Tag } from 'antd';
import { HistoryOutlined, WalletOutlined, CreditCardOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { AuthContext } from '@shared/contexts/authcontext';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

function Transactions() {
  const { auth } = useContext(AuthContext);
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

  const handlePageSizeChange = (value) => {
    setPageSize(Number(value));
    setPage(1);
  };

  const startResult = (page - 1) * pageSize + 1;
  const endResult = Math.min(page * pageSize, total);

  const columns = [
    {
      title: 'Mã giao dịch',
      dataIndex: 'id',
      align: 'center',
      width: 100,
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      render: (create_at) => formatDate(create_at),
      width: 150,
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      render: (value, record) => (
        <Text
          strong
          style={{
            color:
              record.type === 'deposit' || record.type === 'refund'
                ? 'var(--color-success)'
                : 'var(--color-error)',
          }}
        >
          {record.type === 'deposit' || record.type === 'refund' ? '+' : '-'}
          {formatUnit.moneyVN(Math.abs(value))}
        </Text>
      ),
      width: 150,
    },
    {
      title: 'Số dư sau GD',
      dataIndex: 'balance_after',
      render: (balance_after) => (
        <Text
          style={{ color: 'var(--color-text-primary)', fontWeight: 'var(--font-weight-medium)' }}
        >
          {formatUnit.moneyVN(balance_after)}
        </Text>
      ),
      width: 150,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
      width: 120,
    },
    {
      title: 'Loại GD',
      dataIndex: 'type',
      render: (type) => {
        const typeMapping = {
          deposit: { label: 'Nạp tiền', color: 'var(--color-success)' },
          payment: { label: 'Thanh toán', color: 'var(--color-info)' },
          withdraw: { label: 'Rút tiền', color: 'var(--color-warning)' },
          refund: { label: 'Hoàn tiền', color: 'var(--color-success)' },
        };
        const typeInfo = typeMapping[type];
        return <Text style={{ color: typeInfo?.color }}>{typeInfo?.label}</Text>;
      },
      width: 120,
    },
    {
      title: 'Phương thức',
      dataIndex: 'payment_method',
      render: (method) => {
        if (method === 'momo') {
          return (
            <Tag color="magenta" icon={<CreditCardOutlined />}>
              Momo
            </Tag>
          );
        }
        return (
          <Tag color="blue" icon={<WalletOutlined />}>
            Ví
          </Tag>
        );
      },
      width: 110,
    },
    {
      title: 'Nội dung',
      dataIndex: 'content',
    },
    {
      title: 'NV xử lý',
      dataIndex: 'employee',
      render: (employee) => employee?.username || '-',
      width: 120,
    },
    {
      title: 'Thao tác',
      width: 100,
      key: 'action',
      fixed: 'right',
      render: (_, record) => {
        const visibleStatus = ['processing'];
        const isVisible = visibleStatus.includes(record.status);
        return (
          <div>
            {isVisible && (
              <Button
                danger
                size="small"
                onClick={() => handleCancel(record)}
                style={{
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                Hủy
              </Button>
            )}
          </div>
        );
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
          marginBottom: 'var(--spacing-lg)',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="middle">
          <Space size="large">
            <Statistic
              title="Tổng giao dịch"
              value={total}
              suffix="giao dịch"
              valueStyle={{
                fontSize: 'var(--font-size-xl)',
                color: 'var(--customer-primary)',
                fontWeight: 'var(--font-weight-semibold)',
              }}
            />
          </Space>

          <Space>
            <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
              Hiển thị:
            </Text>
            <Select
              value={pageSize.toString()}
              style={{
                width: 140,
                borderRadius: 'var(--radius-md)',
              }}
              onChange={handlePageSizeChange}
              options={[
                { value: '10', label: '10 / trang' },
                { value: '20', label: '20 / trang' },
                { value: '50', label: '50 / trang' },
              ]}
            />
          </Space>
        </Flex>
      </Card>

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
          scroll={{ x: 1200 }}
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
