import { Breadcrumb, Flex, Select, Typography, Card, Space, Statistic } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { consignmentApi } from '@customer/api/consignmentApi';
import ConsignmentsList from '@shared/components/ui/Consignments';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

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
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <InboxOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Đơn ký gửi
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
              title="Tổng đơn ký gửi"
              value={pagination.total}
              suffix="đơn"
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
              defaultValue={BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE}
              style={{
                width: 140,
                borderRadius: 'var(--radius-md)',
              }}
              onChange={(value) => pagination.setPageSize(value)}
              options={BUSINESS_RULES.PAGINATION.PAGE_SIZE_OPTIONS.map((size) => ({
                value: size,
                label: `${size} / trang`,
              }))}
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
        <ConsignmentsList
          data={consignments}
          total={pagination.total}
          loading={loading}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={pagination.handlePageChange}
          consignmentApi={consignmentApi}
        />
      </Card>
    </div>
  );
}

export default Consignments;
