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
  Modal,
  Space,
  Typography,
} from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import React, { useContext, useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { AuthContext } from '@shared/contexts/authcontext';
import NoteColumn from '../components/NoteColumn';
import usePagination from '@shared/hooks/usePagination';
import useFilterQuery from '@shared/hooks/useFilterQuery';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

function Complaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const { auth } = useContext(AuthContext);

  const pagination = usePagination(BUSINESS_RULES.PAGINATION.DEFAULT_PAGE_SIZE);
  const {
    filter,
    query,
    handleFilter: handleFilterChange,
  } = useFilterQuery({
    status: 'all',
    search: '',
  });
  const options = [
    {
      label: 'Chờ xử lý',
      value: 'pending',
    },
    {
      label: 'Đang xử lý',
      value: 'processing',
    },
    {
      label: 'Hoàn thành',
      value: 'completed',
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
    handleFilterChange(values);
    pagination.resetToFirstPage();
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

  const handleConfirm = async (record) => {
    try {
      const response = await complaintApi.confirmProcess(record.id);

      if (isSuccessResponse(response)) {
        handleApiSuccess('Cập nhật khiếu nại thành công');
        setTimeout(() => {
          navigate(0);
        }, 1000);
      } else {
        handleApiError(response, 'Cập nhật khiếu nại thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      const response = await complaintApi.updateComplaint(id, data);

      if (isSuccessResponse(response)) {
        handleApiSuccess('Cập nhật khiếu nại thành công');
      } else {
        handleApiError(response, 'Cập nhật khiếu nại thất bại');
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
      title: 'Khách hàng',
      render: (_, record) => {
        return (
          <Space direction="vertical">
            <p>{record?.customer?.id}</p>
            <p>{record?.customer?.name}</p>
          </Space>
        );
      },
      width: '10%',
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
      title: 'Nhân viên xử lý',
      dataIndex: 'employee',
      render: (employee) => employee?.name,
      width: '10%',
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      render: (_, record) => (
        <NoteColumn
          record={record}
          onUpdate={(id, data) => {
            handleUpdate(id, data);
          }}
        />
      ),
    },

    {
      title: 'Loại khiếu nại',
      dataIndex: 'type',
      width: '10%',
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
        const processing = record.status === 'processing';
        return (
          <>
            {isVisible && (
              <Button
                type="primary"
                onClick={() => {
                  Modal.confirm({
                    title: `Xác nhân xử lý khiếu nại về đơn hàng ${record.order_id || record.consignment_id}`,
                    content: 'Thao tác này không thể hoàn tác',
                    okText: 'Xác nhận',
                    cancelText: 'Đóng',
                    rootClassName: 'admin-modal-confirm',
                    onOk: () => handleConfirm(record),
                  });
                }}
              >
                Xác nhận
              </Button>
            )}

            {processing && (
              <Button
                type="primary"
                onClick={() => {
                  Modal.confirm({
                    title: `Xác nhân xử lý xong khiếu nại về đơn hàng ${record.order_id || record.consignment_id}`,
                    content: 'Thao tác này không thể hoàn tác',
                    okText: 'Xác nhận',
                    cancelText: 'Đóng',
                    rootClassName: 'admin-modal-confirm',
                    onOk: () => handleUpdate(record.id, { status: 'completed' }),
                  });
                }}
              >
                Hoàn thành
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
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: 'Khiếu nại',
          },
        ]}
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
        styles={{
          body: {
            padding: 'var(--spacing-lg)',
          },
        }}
      >
        <Form layout="vertical" onFinish={handleFilter} initialValues={filter}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item label="Trạng thái" name="status" style={{ marginBottom: 0, minWidth: '200px' }}>
              <Select options={options} placeholder="Chọn trạng thái" />
            </Form.Item>
            <Form.Item label="Thời gian" name="dateRange" style={{ marginBottom: 0, minWidth: '300px' }}>
              <RangePicker allowClear={false} presets={rangePresets} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item label="Từ khóa" name="search" style={{ marginBottom: 0, flex: 1, minWidth: '250px' }}>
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
      </Card>
    </div>
  );
}

export default Complaints;
