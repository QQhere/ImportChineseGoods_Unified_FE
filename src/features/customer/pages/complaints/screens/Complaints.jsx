import { complaintApi } from '@customer/api/complaintApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import {
  Breadcrumb,
  Image,
  Button,
  Flex,
  Select,
  Table,
  Modal,
  Typography,
  Card,
  Space,
  Statistic,
} from 'antd';
import { WarningOutlined, PlusOutlined } from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { Title, Text } = Typography;

function Complaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const response = await complaintApi.getCustomerComplaints(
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
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleCancel = async (record) => {
    const complaintToDelete = complaints.find((item) => item.key === record.key);

    try {
      const response = await complaintApi.cancelComplaint(complaintToDelete);

      if (isSuccessResponse(response)) {
        handleApiSuccess('Hủy khiếu nại thành công');
        const updatedComplaints = complaints.map((item) =>
          item.key === record.key ? { ...item, status: 'cancelled' } : item
        );
        setComplaints(updatedComplaints);
      } else {
        handleApiError(response, 'Hủy khiếu nại thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    }
  };
  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      align: 'center',
      width: '4%',
      render: (_, record) => {
        return (pagination.page - 1) * pagination.pageSize + record.key;
      },
    },
    {
      title: 'Ảnh',
      dataIndex: 'image_url',
      render: (image_url) => {
        return <Image width={80} height={80} src={image_url} loading="lazy" />;
      },
      width: '100px',
    },
    {
      title: 'Mã đơn hàng',
      render: (_, record) => record?.order_id || record?.consignment_id,
      width: '10%',
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
    },
    {
      title: 'Loại khiếu nại',
      dataIndex: 'type',
      width: '15%',
      render: (type) => APP_RESOURCE.complaintType[type],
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
      render: (_, record) => {
        const isVisible = record.status === 'pending';
        return (
          <>
            {isVisible && (
              <Button
                color="danger"
                variant="filled"
                onClick={() => {
                  Modal.confirm({
                    title: `Xác nhân hủy khiếu nại về đơn hàng ${record.order_id || record.consignment_id}`,
                    content: 'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn hủy?',
                    okText: 'Xác nhận',
                    cancelText: 'Đóng',
                    footer: (_, { OkBtn, CancelBtn }) => (
                      <>
                        <CancelBtn />
                        <OkBtn />
                      </>
                    ),
                    onOk: () => handleCancel(record),
                  });
                }}
              >
                Hủy
              </Button>
            )}
          </>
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
            title: 'Khiếu nại',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-xl)' }}>
        <Title level={3} style={{ margin: 0 }}>
          <WarningOutlined
            style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
          />
          Quản lý khiếu nại
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('new')}
          style={{
            height: 'var(--button-height-lg)',
            fontSize: 'var(--font-size-base)',
            borderRadius: 'var(--radius-md)',
            fontWeight: 'var(--font-weight-medium)',
          }}
        >
          Tạo khiếu nại
        </Button>
      </Flex>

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
              title="Tổng khiếu nại"
              value={pagination.total}
              suffix="khiếu nại"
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
        <Table
          columns={columns}
          dataSource={complaints}
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.handlePageChange,
            showSizeChanger: false,
            showTotal: (total, range) => (
              <Text
                style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}
              >
                Hiển thị {range[0]}-{range[1]} trong tổng {total} khiếu nại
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

export default Complaints;
