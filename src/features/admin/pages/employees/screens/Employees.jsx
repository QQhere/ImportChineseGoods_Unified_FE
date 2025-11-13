import React, { useEffect, useState, useCallback } from 'react';
import dayjs from 'dayjs';
import { employeeApi } from '@admin/api/employeeApi';
import { Breadcrumb, Divider, Form, DatePicker, Button, Flex, Select, Input } from 'antd';
import { Link } from 'react-router-dom';
import EmployeeList from '../components/EmployeeList';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(20);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    search: '',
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

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const response = await employeeApi.searchEmployee(
        query,
        pagination.page,
        pagination.pageSize
      );

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setEmployees(data?.employees?.rows || []);
        pagination.setTotal(data?.employees?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu nhân viên');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [query, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Danh sách nhân viên',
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
            defaultValue={20}
            style={{ width: 120 }}
            onChange={(value) => {
              pagination.setPageSize(value);
            }}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size,
              label: `${size} / page`,
            }))}
          />
        </div>
      </Flex>

      <EmployeeList
        data={employees}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        loading={loading}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}

export default Employees;
