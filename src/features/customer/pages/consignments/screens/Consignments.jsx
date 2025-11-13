import { Breadcrumb, Divider, Flex, Select } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { consignmentApi } from '@customer/api/consignmentApi';
import ConsignmentsList from '@shared/components/ui/Consignments';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

function Consignments() {
  const [consignments, setConsignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);

  const fetchConsignments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await consignmentApi.getAllConsignment(pagination.page, pagination.pageSize);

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
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchConsignments();
  }, [fetchConsignments]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: 'Đơn ký gửi',
          },
        ]}
      />
      <Divider />
      <Flex justify="space-between" align="center" style={{ margin: '10px' }}>
        <p>
          Hiển thị từ {pagination.startResult} đến {pagination.endResult} trong tổng{' '}
          {pagination.total} kết quả
        </p>

        <div>
          Hiển thị:
          <Select
            defaultValue={BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE}
            style={{ width: 120 }}
            onChange={(value) => pagination.setPageSize(value)}
            options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
              value: size,
              label: `${size} / page`,
            }))}
          />
        </div>
      </Flex>
      <ConsignmentsList
        data={consignments}
        total={pagination.total}
        loading={loading}
        page={pagination.page}
        pageSize={pagination.pageSize}
        onPageChange={pagination.handlePageChange}
        consignmentApi={consignmentApi}
      />
    </div>
  );
}

export default Consignments;
