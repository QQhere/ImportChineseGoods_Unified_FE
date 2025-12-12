import React, { useEffect, useState, useCallback } from 'react';
import { warehouseApi } from '@shared/api/warehouseApi';
import {
  Breadcrumb,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Select,
  Typography,
  Table,
  Tag,
  Space,
  Popconfirm,
  Modal,
  Switch,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import usePagination from '@shared/hooks/usePagination';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { BUSINESS_RULES } from '@shared/constants/businessRules';
import WarehouseForm from '../components/WarehouseForm';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

function Warehouses() {
  const { notification } = useNotification();
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    region: undefined,
    type: undefined,
    is_active: undefined,
  });

  const pagination = usePagination(20);

  const fetchWarehouses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await warehouseApi.getAllWarehouses(
        pagination.page,
        pagination.pageSize,
        filters
      );

      if (isSuccessResponse(response)) {
        const data = getData(response);
        setWarehouses(data?.warehouses?.rows || data?.warehouses || []);
        pagination.setTotal(data?.warehouses?.count || data?.warehouses?.length || 0);
      } else {
        handleApiError(response, 'Lỗi khi lấy dữ liệu kho');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, filters]);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const handleFilter = (values) => {
    setFilters({
      region: values.region,
      type: values.type,
      is_active: values.is_active,
    });
    pagination.resetToFirstPage();
  };

  const handleResetFilter = () => {
    setFilters({
      region: undefined,
      type: undefined,
      is_active: undefined,
    });
    pagination.resetToFirstPage();
  };

  const handleOpenModal = (warehouse = null) => {
    setEditingWarehouse(warehouse);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingWarehouse(null);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      let response;
      if (editingWarehouse) {
        response = await warehouseApi.updateWarehouse(editingWarehouse.id, values);
      } else {
        response = await warehouseApi.createWarehouse(values);
      }

      if (isSuccess(response)) {
        notification.success({
          message: editingWarehouse ? 'Cập nhật kho thành công' : 'Tạo kho thành công',
        });
        handleCloseModal();
        fetchWarehouses();
      } else {
        notification.error({
          message: editingWarehouse ? 'Cập nhật kho thất bại' : 'Tạo kho thất bại',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      handleApiError(error, 'Lỗi khi xử lý');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (warehouse) => {
    try {
      const response = await warehouseApi.toggleWarehouseStatus(warehouse.id);
      if (isSuccess(response)) {
        notification.success({
          message: `Đã ${warehouse.is_active ? 'tắt' : 'bật'} kho ${warehouse.name}`,
        });
        fetchWarehouses();
      } else {
        notification.error({
          message: 'Thao tác thất bại',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      handleApiError(error, 'Lỗi khi thay đổi trạng thái');
    }
  };

  const handleDelete = async (warehouse) => {
    try {
      const response = await warehouseApi.deleteWarehouse(warehouse.id);
      if (isSuccess(response)) {
        notification.success({
          message: `Đã xóa kho ${warehouse.name}`,
        });
        fetchWarehouses();
      } else {
        notification.error({
          message: 'Xóa kho thất bại',
          description: response?.message || 'Kho có thể đang được sử dụng.',
        });
      }
    } catch (error) {
      handleApiError(error, 'Lỗi khi xóa kho');
    }
  };

  const columns = [
    {
      title: 'Mã kho',
      dataIndex: 'code',
      key: 'code',
      width: 120,
      render: (code) => <Text strong>{code}</Text>,
    },
    {
      title: 'Tên kho',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <Flex align="center" gap="small">
          {record.type === 'source' ? (
            <HomeOutlined style={{ color: '#1890ff' }} />
          ) : (
            <EnvironmentOutlined style={{ color: '#52c41a' }} />
          )}
          <Text>{name}</Text>
        </Flex>
      ),
    },
    {
      title: 'Khu vực',
      dataIndex: 'region',
      key: 'region',
      width: 120,
      render: (region) => (
        <Tag color={region === 'china' ? 'red' : 'blue'}>
          {region === 'china' ? 'Trung Quốc' : 'Việt Nam'}
        </Tag>
      ),
    },
    {
      title: 'Loại kho',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type) => (
        <Tag color={type === 'source' ? 'orange' : 'green'}>
          {type === 'source' ? 'Kho nguồn' : 'Kho đích'}
        </Tag>
      ),
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 120,
      render: (isActive, record) => (
        <Switch
          checked={isActive}
          onChange={() => handleToggleStatus(record)}
          checkedChildren="Hoạt động"
          unCheckedChildren="Tắt"
        />
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleOpenModal(record)}
            title="Sửa"
          />
          <Popconfirm
            title="Xóa kho"
            description={`Bạn có chắc muốn xóa kho "${record.name}"?`}
            onConfirm={() => handleDelete(record)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} title="Xóa" />
          </Popconfirm>
        </Space>
      ),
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
            title: 'Quản lý kho',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        <EnvironmentOutlined style={{ marginRight: 8 }} />
        Quản lý kho hàng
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
        <Form layout="vertical" onFinish={handleFilter} initialValues={filters}>
          <Flex gap="middle" wrap="wrap" align="flex-end">
            <Form.Item label="Khu vực" name="region" style={{ marginBottom: 0, minWidth: '150px' }}>
              <Select
                placeholder="Tất cả"
                allowClear
                options={[
                  { value: 'china', label: 'Trung Quốc' },
                  { value: 'vietnam', label: 'Việt Nam' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Loại kho" name="type" style={{ marginBottom: 0, minWidth: '150px' }}>
              <Select
                placeholder="Tất cả"
                allowClear
                options={[
                  { value: 'source', label: 'Kho nguồn' },
                  { value: 'destination', label: 'Kho đích' },
                ]}
              />
            </Form.Item>
            <Form.Item
              label="Trạng thái"
              name="is_active"
              style={{ marginBottom: 0, minWidth: '150px' }}
            >
              <Select
                placeholder="Tất cả"
                allowClear
                options={[
                  { value: 'true', label: 'Hoạt động' },
                  { value: 'false', label: 'Không hoạt động' },
                ]}
              />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Space>
                <Button type="primary" htmlType="submit" icon={<FilterOutlined />}>
                  Lọc
                </Button>
                <Button onClick={handleResetFilter}>Xóa bộ lọc</Button>
              </Space>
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
            Tổng số: <Text strong>{pagination.total}</Text> kho
          </Text>

          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
            Thêm kho mới
          </Button>
        </Flex>

        <Table
          columns={columns}
          dataSource={warehouses}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.setPage,
            onShowSizeChange: (_, size) => {
              pagination.setPageSize(size);
              pagination.resetToFirstPage();
            },
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} kho`,
          }}
        />
      </Card>

      <Modal
        title={editingWarehouse ? 'Cập nhật kho' : 'Thêm kho mới'}
        open={modalVisible}
        onCancel={handleCloseModal}
        footer={null}
        destroyOnHidden
        width={600}
      >
        <WarehouseForm
          initialValues={editingWarehouse}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          loading={submitting}
        />
      </Modal>
    </div>
  );
}

export default Warehouses;
