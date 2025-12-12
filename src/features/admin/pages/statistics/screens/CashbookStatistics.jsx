import { Breadcrumb, Flex, Form, Card, DatePicker, Select, Button, Typography, Table } from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { statisticsApi } from '@admin/api/statisticApi';
import { formatUnit } from '@shared/utils/formatUnit';
import formatDate from '@shared/utils/formatDate';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

// Mapping type sang tiếng Việt
const typeMapping = {
  receipt: 'Phiếu thu',
  payment: 'Phiếu chi',
};

// Mapping category sang tiếng Việt
const categoryMapping = {
  // Phiếu thu
  payment: 'Thanh toán',
  deposit: 'Nạp tiền',
  other_income: 'Thu nhập khác',
  // Phiếu chi
  refund: 'Hoàn tiền',
  compensation: 'Bồi thường',
  withdraw: 'Rút tiền',
  labor_cost: 'Chi phí nhân công',
  operation_cost: 'Chi phí vận hành',
  other_expense: 'Chi phí khác',
};

function CashbookStatistics() {
  const [transactions, setTransactions] = useState([]);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [data, setData] = useState({});

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    type: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    status: 'all',
  });

  const optionOrders = [
    {
      label: 'Đơn đặt hàng hộ',
      value: 'order',
    },
    {
      label: 'Đơn ký gửi',
      value: 'consignment',
    },
    {
      label: 'Tất cả đơn hàng',
      value: 'all',
    },
  ];

  const rangePresets = [
    {
      label: '7 ngày',
      value: [dayjs().add(-7, 'd'), dayjs()],
    },
    {
      label: '14 ngày',
      value: [dayjs().add(-14, 'd'), dayjs()],
    },
    {
      label: '30 ngày',
      value: [dayjs().add(-30, 'd'), dayjs()],
    },
    {
      label: '90 ngày',
      value: [dayjs().add(-90, 'd'), dayjs()],
    },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  // Fetch statistics - chỉ phụ thuộc vào query (filter), không phụ thuộc pagination
  const fetchStatistics = useCallback(async () => {
    setStatisticsLoading(true);
    try {
      const response = await statisticsApi.cashbook(query, 1, 1); // Chỉ cần lấy tổng
      if (isSuccessResponse(response)) {
        const resData = getData(response);
        setData(resData?.statistics || {});
        pagination.setTotal(resData?.totalTransactions || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu sổ quỹ');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setStatisticsLoading(false);
    }
  }, [query]);

  // Fetch transactions - phụ thuộc vào cả query và pagination
  const fetchTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const response = await statisticsApi.cashbook(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const resData = getData(response);
        setTransactions(resData?.transactions || []);
        if (resData?.totalTransactions !== undefined) {
          pagination.setTotal(resData.totalTransactions);
        }
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu giao dịch');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setTransactionsLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  // Fetch statistics khi filter thay đổi
  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Fetch transactions khi filter hoặc pagination thay đổi
  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Sổ quỹ',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Sổ quỹ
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
          <Form.Item name="status" hidden>
            <input type="hidden" />
          </Form.Item>

          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Phân loại"
              name="type"
              style={{ marginBottom: 0, flex: '1 1 200px', minWidth: '200px' }}
            >
              <Select options={optionOrders} placeholder="Chọn loại đơn hàng" />
            </Form.Item>

            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, flex: '1 1 300px', minWidth: '300px' }}
            >
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, flex: '0 0 auto' }}>
              <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                Lọc
              </Button>
            </Form.Item>
          </Flex>

          {/* Công thức: Số dư đầu kỳ + Tổng thu - Tổng chi = Số dư cuối kỳ */}
          <Flex
            align="center"
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            {/* Số dư đầu kỳ */}
            <Flex vertical align="center" style={{ flex: 1, padding: '8px 0' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Số dư đầu kỳ
              </Text>
              <Text style={{ fontSize: '18px', fontWeight: 700, color: '#8c8c8c' }}>
                {statisticsLoading ? '...' : formatUnit.moneyVN(data.openingBalance || 0)}
              </Text>
            </Flex>

            <Text
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a', padding: '0 8px' }}
            >
              +
            </Text>

            {/* Tổng thu */}
            <Flex vertical align="center" style={{ flex: 1, padding: '8px 0' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Tổng thu ({data.countReceipt || 0})
              </Text>
              <Text style={{ fontSize: '18px', fontWeight: 700, color: '#52c41a' }}>
                {statisticsLoading ? '...' : formatUnit.moneyVN(data.totalReceipt || 0)}
              </Text>
            </Flex>

            <Text
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff4d4f', padding: '0 8px' }}
            >
              −
            </Text>

            {/* Tổng chi */}
            <Flex vertical align="center" style={{ flex: 1, padding: '8px 0' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Tổng chi ({data.countPayment || 0})
              </Text>
              <Text style={{ fontSize: '18px', fontWeight: 700, color: '#ff4d4f' }}>
                {statisticsLoading ? '...' : formatUnit.moneyVN(data.totalPayment || 0)}
              </Text>
            </Flex>

            <Text
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#722ed1', padding: '0 8px' }}
            >
              =
            </Text>

            {/* Số dư cuối kỳ */}
            <Flex
              vertical
              align="center"
              style={{
                flex: 1,
                padding: '8px 12px',
                background: '#f9f0ff',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Số dư cuối kỳ
              </Text>
              <Text style={{ fontSize: '20px', fontWeight: 700, color: '#722ed1' }}>
                {statisticsLoading ? '...' : formatUnit.moneyVN(data.closingBalance || 0)}
              </Text>
            </Flex>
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
            Hiển thị {pagination.startResult} - {pagination.endResult} trong tổng{' '}
            <Text strong>{pagination.total}</Text> kết quả
          </Text>

          <Flex gap="small" align="center">
            <Text type="secondary">Hiển thị:</Text>
            <Select
              value={pagination.pageSize.toString()}
              style={{ width: 120 }}
              onChange={(value) => {
                pagination.setPageSize(parseInt(value));
                pagination.resetToFirstPage();
              }}
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
                value: size.toString(),
                label: `${size} / trang`,
              }))}
            />
          </Flex>
        </Flex>

        <Table
          columns={[
            {
              title: 'STT',
              key: 'stt',
              render: (_, __, index) => {
                return (pagination.page - 1) * pagination.pageSize + index + 1;
              },
              width: 60,
              align: 'center',
            },
            {
              title: 'Mã đơn hàng',
              render: (value) => value.order_id || value.consignment_id || value.return_id || '-',
              width: 120,
            },
            {
              title: 'Loại phiếu',
              dataIndex: 'type',
              render: (type) => typeMapping[type] || type,
              width: 100,
            },
            {
              title: 'Danh mục',
              dataIndex: 'category',
              render: (category) => categoryMapping[category] || category,
              width: 120,
            },
            {
              title: 'Nội dung',
              dataIndex: 'content',
              render: (content) => content || '-',
              width: 200,
              ellipsis: true,
            },
            {
              title: 'Số tiền',
              dataIndex: 'value',
              render: (value, record) => {
                const isReceipt = record.type === 'receipt';
                return (
                  <span style={{ color: isReceipt ? '#52c41a' : '#ff4d4f', fontWeight: 600 }}>
                    {isReceipt ? '+' : '-'}
                    {formatUnit.moneyVN(value)}
                  </span>
                );
              },
              width: 150,
              align: 'right',
            },
            {
              title: 'Người tạo',
              dataIndex: 'employee',
              render: (employee) => employee?.name || '-',
              width: 120,
            },
            {
              title: 'Ngày tạo',
              dataIndex: 'create_at',
              render: (create_at) => formatDate(create_at),
              width: 160,
            },
            {
              title: 'Ngày ghi nhận',
              dataIndex: 'record_date',
              render: (record_date) => formatDate(record_date),
              width: 160,
            },
          ]}
          dataSource={transactions.map((item, index) => ({ ...item, key: item.id || index }))}
          bordered
          size="middle"
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.handlePageChange,
            showSizeChanger: false,
          }}
          loading={transactionsLoading}
          scroll={{ x: 1220 }}
        />
      </Card>
    </div>
  );
}

export default CashbookStatistics;
