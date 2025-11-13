import { complaintApi } from '@customer/api/complaintApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import { Breadcrumb, Image, Button, Divider, Flex, Select, Table, Modal } from 'antd';
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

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
      />
      <Divider />
      <Button type="primary" onClick={() => navigate('new')}>
        Tạo khiếu nại
      </Button>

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
      <Table
        columns={columns}
        dataSource={complaints}
        bordered
        pagination={{
          current: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onChange: pagination.handlePageChange,
        }}
        loading={loading}
      />
    </div>
  );
}

export default Complaints;
