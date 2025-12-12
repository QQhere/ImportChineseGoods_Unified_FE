import { transactionApi } from '@customer/api/transactionApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import TransactionsAll from '../../components/TransactionsAll';
import { Breadcrumb, Button, DatePicker, Flex, Form, Input, Select, Card, Typography } from 'antd';
import { FilterOutlined, SearchOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Transactions() {
  const { customer_id } = useParams();
  const { notification } = useNotification();
  const [transations, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState({
    status: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    search: '',
  });
  const [query, setQuery] = useState({});
  const options = [
    {
      label: 'Chờ cọc',
      value: 'waiting_deposit',
    },
    {
      label: 'Đã cọc',
      value: 'deposited',
    },
    {
      label: 'Đang đặt hàng',
      value: 'ordering',
    },
    {
      label: 'Đã đặt hàng',
      value: 'ordered',
    },
    {
      label: 'Shop gửi hàng',
      value: 'shop_shipping',
    },
    {
      label: 'Kho TQ nhận',
      value: 'source_warehouse_received',
    },
    {
      label: 'Đang trung chuyển',
      value: 'in_transit',
    },
    {
      label: 'Kho VN nhận',
      value: 'destination_warehouse_received',
    },
    {
      label: 'Chờ xuất kho',
      value: 'waiting_export',
    },
    {
      label: 'Đã xuất kho',
      value: 'exported',
    },
    {
      label: 'Đã hủy',
      value: 'cancelled',
    },
    {
      label: 'Tất cả trạng thái',
      value: 'all',
    },
  ];
  const rangePresets = [
    {
      label: 'Last 7 Days',
      value: [dayjs().add(-7, 'd'), dayjs()],
    },
    {
      label: 'Last 14 Days',
      value: [dayjs().add(-14, 'd'), dayjs()],
    },
    {
      label: 'Last 30 Days',
      value: [dayjs().add(-30, 'd'), dayjs()],
    },
    {
      label: 'Last 90 Days',
      value: [dayjs().add(-90, 'd'), dayjs()],
    },
  ];

  const handleFilter = (values) => {
    setQuery({
      status: values.status,
      dateRange: [
        values.dateRange[0].format('YYYY-MM-DD 00:00:00'),
        values.dateRange[1].format('YYYY-MM-DD 23:59:59'),
      ],
      search: values.search,
    });
    setPage(1);
  };
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      const query = { customer_id: customer_id };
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
          description: res?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    fetchTransactions();
  }, []);

  const startResult = (page - 1) * pageSize + 1;
  const endResult = Math.min(page * pageSize, total);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/customers-list">Danh sách khách hàng</Link>,
          },
          {
            title: customer_id,
          },
          {
            title: 'Lịch sử giao dịch',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Lịch sử giao dịch - {customer_id}
      </Title>

      <Card
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Form layout="vertical" onFinish={handleFilter} initialValues={filter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Trạng thái"
              name="status"
              style={{ marginBottom: 0, flex: '1 1 200px', minWidth: '200px' }}
            >
              <Select options={options} placeholder="Chọn trạng thái" />
            </Form.Item>
            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, flex: '1 1 300px', minWidth: '300px' }}
            >
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Từ khóa"
              name="search"
              style={{ marginBottom: 0, flex: '1 1 300px', minWidth: '300px' }}
            >
              <Input placeholder="Nhập từ khóa..." prefix={<SearchOutlined />} />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0, flex: '0 0 auto' }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Lọc
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      </Card>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-md)' }}>
          <Text type="secondary">
            Hiển thị {startResult} - {endResult} trong tổng <Text strong>{total}</Text> kết quả
          </Text>
          <Flex gap="small" align="center">
            <Text type="secondary">Hiển thị:</Text>
            <Select
              value={pageSize.toString()}
              style={{ width: 120 }}
              onChange={(value) => {
                setPageSize(parseInt(value));
              }}
              options={[
                { value: '10', label: '10 / trang' },
                { value: '20', label: '20 / trang' },
                { value: '50', label: '50 / trang' },
              ]}
            />
          </Flex>
        </Flex>

        <TransactionsAll
          data={transations}
          loading={loading}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}

export default Transactions;
