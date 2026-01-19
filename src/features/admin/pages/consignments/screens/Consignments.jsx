import { Breadcrumb, Button, Card, DatePicker, Flex, Form, Input, Select, Typography } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { consignmentApi } from '@admin/api/consignmentApi';
import ConsignmentsList from '@shared/components/ui/Consignments';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Consignments() {
  const [form] = Form.useForm();
  const isInitialized = useRef(false);
  const [consignments, setConsignments] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const fetchConsignments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await consignmentApi.queryConsignment(
        query,
        pagination.page,
        pagination.pageSize
      );

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setConsignments(data?.consignments?.rows || []);
        pagination.setTotal(data?.consignments?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu đơn ký gửi');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchConsignments();
  }, [fetchConsignments]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Đơn ký gửi',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Quản lý đơn ký gửi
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
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <ConsignmentsList
          data={consignments}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={handlePageChange}
          consignmentApi={consignmentApi}
          headerExtra={
            <Flex justify="space-between" align="center" style={{ flex: 1 }}>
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
          }
        />
      </Card>
    </div>
  );
}

export default Consignments;
