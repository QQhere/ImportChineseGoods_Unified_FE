import { complaintApi } from '@admin/api/complaintApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import {
  Breadcrumb,
  Image,
  DatePicker,
  Button,
  Card,
  Flex,
  Select,
  Table,
  Form,
  Input,
  Space,
  Typography,
} from 'antd';
import { SearchOutlined, FilterOutlined, EyeOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Complaints() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
    updateUrl,
  } = useFilterQuery({
    status: 'all',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    search: '',
  });

  // Set form values from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      form.setFieldsValue(filter);
      isInitialized.current = true;
    }
  }, [filter, form]);

  const options = [
    { label: 'Chờ xử lý', value: 'pending' },
    { label: 'Đang xử lý', value: 'processing' },
    { label: 'Hoàn thành', value: 'completed' },
    { label: 'Đã hủy', value: 'cancelled' },
    { label: 'Tất cả trạng thái', value: 'all' },
  ];

  const rangePresets = [
    { label: 'Last 7 Days', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: 'Last 14 Days', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: 'Last 30 Days', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: 'Last 90 Days', value: [dayjs().add(-90, 'd'), dayjs()] },
  ];

  const handleFilter = (values) => {
    handleFilterChange(values, 1, pagination.pageSize);
    pagination.resetToFirstPage();
  };

  const handlePageChange = (newPage, newPageSize) => {
    pagination.handlePageChange(newPage, newPageSize);
    updateUrl(filter, newPage, newPageSize || pagination.pageSize);
  };

  const handlePageSizeChange = (value) => {
    const newPageSize = parseInt(value);
    pagination.setPageSize(newPageSize);
    pagination.resetToFirstPage();
    updateUrl(filter, 1, newPageSize);
  };

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const response = await complaintApi.getAllComplaints(
        query,
        pagination.page,
        pagination.pageSize
      );

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setComplaints(
          (data?.complaints?.rows || []).map((complaint, index) => ({
            ...complaint,
            key: index + 1,
          }))
        );
        pagination.setTotal(data?.complaints?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu khiếu nại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      width: '60px',
      align: 'center',
      render: (_, record) => (pagination.page - 1) * pagination.pageSize + record.key,
    },
    {
      title: 'Ảnh',
      dataIndex: 'image_url',
      render: (image_url) => <Image width={80} height={80} src={image_url} loading="lazy" />,
      width: '110px',
    },
    {
      title: 'Khách hàng',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record?.customer?.id}
          </Text>
          <Text>{record?.customer?.name}</Text>
        </Space>
      ),
      width: '12%',
    },
    {
      title: 'Mã đơn hàng',
      render: (_, record) => record?.order_id || record?.consignment_id,
      width: '10%',
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: 'Loại khiếu nại',
      dataIndex: 'type',
      width: '10%',
      render: (type) => APP_RESOURCE.complaintType[type],
    },
    {
      title: 'Nhân viên xử lý',
      dataIndex: 'employee',
      render: (employee) => employee?.name || '-',
      width: '10%',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: '10%',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: '10%',
      render: (_, record) => (
        <Button
          color="primary"
          variant="filled"
          onClick={() => navigate(`/admin/complaints/${record.id}`)}
        >
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[{ title: <Link to="/admin/overview">Trang chủ</Link> }, { title: 'Khiếu nại' }]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Quản lý khiếu nại
      </Title>

      <Card
        style={{
          marginBottom: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
        }}
        styles={{ body: { padding: 'var(--spacing-lg)' } }}
      >
        <Form form={form} layout="vertical" onFinish={handleFilter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item
              label="Trạng thái"
              name="status"
              style={{ marginBottom: 0, minWidth: '200px' }}
            >
              <Select options={options} placeholder="Chọn trạng thái" />
            </Form.Item>
            <Form.Item
              label="Thời gian"
              name="dateRange"
              style={{ marginBottom: 0, minWidth: '300px' }}
            >
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Từ khóa"
              name="search"
              style={{ marginBottom: 0, flex: 1, minWidth: '250px' }}
            >
              <Input placeholder="Nhập mã đơn, tên khách hàng..." prefix={<SearchOutlined />} />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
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
        styles={{ body: { padding: 'var(--spacing-lg)' } }}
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
              onChange={handlePageSizeChange}
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
                value: size.toString(),
                label: `${size} / trang`,
              }))}
            />
          </Flex>
        </Flex>

        <Table
          columns={columns}
          dataSource={complaints}
          bordered
          scroll={{ x: 1400 }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: handlePageChange,
          }}
          loading={loading}
        />
      </Card>
    </div>
  );
}

export default Complaints;
