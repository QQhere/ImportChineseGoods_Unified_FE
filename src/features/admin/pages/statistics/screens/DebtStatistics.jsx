import { Breadcrumb, Flex, Card, Select, Typography } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import CustomerList from '../components/CustomerList';
import { statisticsApi } from '@admin/api/statisticApi';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

function DebtStatistics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);

  const fetchStatistics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await statisticsApi.debt({}, pagination.page, pagination.pageSize);
      if (isSuccessResponse(response)) {
        const data = getData(response);
        setData(data?.customers?.rows || []);
        pagination.setTotal(data?.customers?.count || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu thống kê công nợ');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Thống kê công nợ',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thống kê công nợ
      </Title>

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

        <CustomerList
          data={data}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={pagination.handlePageChange}
        />
      </Card>
    </div>
  );
}

export default DebtStatistics;
