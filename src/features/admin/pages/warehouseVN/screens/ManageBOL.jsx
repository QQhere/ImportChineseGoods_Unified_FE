import { bolApi } from '@admin/api/bolApi';
import { Breadcrumb, Divider, Flex, Form, Input, DatePicker, Select, Space, Button } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import WarehouseBOL from '@admin/components/WarehouseBOL';
import { adminData } from '@admin/api/adminDataApi';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import { useDebounce } from '@shared/utils/debounce';

const { RangePicker } = DatePicker;

function ManageBOL() {
  const [bols, setBOLs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    status: 'vietnam_warehouse_received',
    dateRange: [dayjs().add(-30, 'd'), dayjs()],
    search: '',
    customer: '',
  });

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
    handleFilterChange(values);
    pagination.resetToFirstPage();
  };

  const searchCustomer = async (value) => {
    try {
      const response = await adminData.getCustomer({ search: value });
      if (isSuccessResponse(response)) {
        const data = getData(response);
        const customerOptions = (data?.customers || []).map((item) => ({
          label: `${item.id} - ${item.name}`,
          value: item.id,
        }));
        setOptions([{ label: 'Đơn vô danh', value: 'anonymous' }, ...customerOptions]);
      } else {
        handleApiError(response, 'Lỗi khi tìm kiếm khách hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    }
  };

  const handleSearchCustomer = useDebounce(searchCustomer, BUSINESS_RULES.SEARCH.DEBOUNCE_DELAY);

  const fetchBOLs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await bolApi.queryBOL(query, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setBOLs(data?.bols?.rows || []);
        pagination.setTotal(data?.bols?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu mã vận đơn');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchBOLs();
  }, [fetchBOLs]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Kho Việt Nam',
          },
          {
            title: 'Quản lý mã vận đơn',
          },
        ]}
      />
      <Divider />
      <Form
        layout="inline"
        onFinish={handleFilter}
        style={{ marginBottom: '16px' }}
        initialValues={filter}
      >
        <Form.Item label="Khách hàng" name="customer">
          <Select
            showSearch
            placeholder="Tìm kiếm khách hàng"
            filterOption={false}
            onSearch={handleSearchCustomer}
            onChange={(value) => setFilter({ ...filter, customer: value })}
            options={options}
            allowClear
            style={{ width: 300 }}
          />
        </Form.Item>

        <Form.Item label="Thời gian" name="dateRange">
          <RangePicker allowClear={false} presets={rangePresets} />
        </Form.Item>
        <Form.Item label="Từ khóa" name="search">
          <Input placeholder="Nhập từ khóa" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            Lọc
          </Button>
        </Form.Item>
      </Form>
      <Flex justify="space-between" align="center" style={{ margin: '10px' }}>
        <p>
          Hiển thị từ {pagination.startResult} đến {pagination.endResult} trong tổng{' '}
          {pagination.total} kết quả
        </p>

        <div>
          Hiển thị:
          <Select
            value={pagination.pageSize}
            style={{ width: 120 }}
            onChange={(value) => pagination.setPageSize(value)}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size,
              label: `${size} / page`,
            }))}
          />
        </div>
      </Flex>
      <WarehouseBOL
        data={bols}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default ManageBOL;
