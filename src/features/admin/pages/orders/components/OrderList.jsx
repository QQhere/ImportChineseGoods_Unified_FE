import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Table,
  Button,
  Typography,
  Image,
  Space,
  Flex,
  Popover,
  Modal,
  Tag,
  Drawer,
  Checkbox,
  Tooltip,
} from 'antd';
import { SettingOutlined, HolderOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import statusTagMapping from '@shared/components/ui/Tag';
import { useNavigate } from 'react-router-dom';
import { formatUnit } from '@shared/utils/formatUnit';
import { orderApi } from '@admin/api/orderApi';
import Histories from '@admin/components/Histories';
import formatDate from '@shared/utils/formatDate';
import { useNotification } from '@shared/hooks/useNotification';

const { Text } = Typography;

// Storage key for column settings
const STORAGE_KEY = 'adminOrderList_columnSettings';

// Sortable item component for drag-drop
const SortableItem = ({ id, children, disabled }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: disabled ? 'default' : 'grab',
    padding: 'var(--spacing-sm) var(--spacing-md)',
    borderRadius: 'var(--radius-md)',
    backgroundColor: isDragging ? 'var(--color-bg-hover)' : 'transparent',
    marginBottom: 'var(--spacing-xs)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {!disabled && (
        <HolderOutlined
          {...listeners}
          style={{ cursor: 'grab', color: 'var(--color-text-tertiary)' }}
        />
      )}
      {children}
    </div>
  );
};

const OrdersList = ({ data, total, loading, page, pageSize, onPageChange, headerExtra }) => {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [orders, setOrders] = useState(data.map((order, index) => ({ ...order, key: index + 1 })));

  useEffect(() => {
    setOrders(data.map((order, index) => ({ ...order, key: index + 1 })));
  }, [data]);

  const handleCancel = async (record) => {
    const response = await orderApi.cancelOrder(record.id);
    if (response.status === 200) {
      notification.success({
        message: 'Hủy đơn hàng thành công',
        description: response?.RM || '',
      });
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === record.id ? { ...order, status: 'cancelled' } : order
        )
      );
    } else {
      notification.error({
        message: 'Hủy đơn hàng thất bại',
        description: response?.RM || '',
      });
    }
  };

  const approveOrder = async (record) => {
    const response = await orderApi.approveOrder(record.id);
    if (response.status === 200) {
      notification.success({
        message: 'Duyệt đơn hàng thành công',
        description: response?.RM || '',
      });
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === record.id ? { ...order, status: 'ordered' } : order
        )
      );
    } else {
      notification.error({
        message: 'Duyệt đơn hàng thất bại',
        description: response?.RM || '',
      });
    }
  };

  // Define all available columns with keys
  const allColumnsConfig = useMemo(() => {
    const currentPage = page || 1;
    const currentPageSize = pageSize || 1000;

    return [
      {
        key: 'stt',
        title: 'STT',
        dataIndex: 'key',
        rowScope: 'row',
        render: (text, record) => (currentPage - 1) * currentPageSize + record.key,
        width: '4%',
        fixed: true,
      },
      {
        key: 'image',
        title: 'Ảnh',
        dataIndex: 'products',
        render: (products) => (
          <Image width={80} height={80} src={products[0]?.image_url} loading="lazy" />
        ),
        width: '100px',
      },
      {
        key: 'id',
        title: 'Mã đơn hàng',
        dataIndex: 'id',
      },
      {
        key: 'customer',
        title: 'Khách hàng',
        dataIndex: 'customer',
        render: (customer) => (
          <Flex vertical>
            <Text>{customer?.name}</Text>
            <Text type="secondary">{customer?.id}</Text>
          </Flex>
        ),
      },
      {
        key: 'bol_code',
        title: 'Mã vận đơn',
        render: (_, record) => record.bol?.bol_code || '-',
      },
      {
        key: 'contract_code',
        title: 'Mã hợp đồng',
        dataIndex: 'contract_code',
        render: (contract_code) => contract_code || '-',
      },
      {
        key: 'commodity_money',
        title: 'Tiền hàng',
        render: (_, record) =>
          record.commodity_money ? (
            <Flex vertical>
              <Text>{formatUnit.moneyTQ(record.commodity_money)}</Text>
              <Text type="secondary">
                ({formatUnit.moneyVN(record.commodity_money * record.applicable_rate)})
              </Text>
            </Flex>
          ) : (
            '-'
          ),
      },
      {
        key: 'weight',
        title: 'Cân nặng',
        dataIndex: 'weight',
        render: (weight) => (weight ? `${weight} kg` : '-'),
        align: 'center',
      },
      {
        key: 'shipping_fee',
        title: 'Phí vận chuyển',
        dataIndex: 'shipping_fee',
        render: (shipping_fee) => formatUnit.moneyVN(shipping_fee || 0),
      },
      {
        key: 'finance',
        title: 'Thông tin tài chính',
        render: (_, record) => (
          <Flex justify="space-between">
            <Flex vertical>
              <p>Tổng đơn:</p>
              <Text type="success">Đã thanh toán:</Text>
              <Text type="danger">Còn nợ:</Text>
            </Flex>
            <Flex vertical justify="flex-end" style={{ textAlign: 'end' }}>
              <Text>{formatUnit.moneyVN(record.total_amount || 0)}</Text>
              <Text type="success">{formatUnit.moneyVN(record.amount_paid || 0)}</Text>
              <Text type="danger">{formatUnit.moneyVN(record.outstanding_amount || 0)}</Text>
            </Flex>
          </Flex>
        ),
      },
      {
        key: 'create_at',
        title: 'Ngày tạo',
        dataIndex: 'create_at',
        render: (create_at) => formatDate(create_at),
      },
      {
        key: 'note',
        title: 'Ghi chú',
        dataIndex: 'note',
        render: (note) => note || '-',
      },
      {
        key: 'status',
        title: 'Trạng thái',
        dataIndex: 'status',
        render: (_, record) => {
          const StatusTag = statusTagMapping[record.status];
          return (
            <Flex vertical>
              {StatusTag ? (
                <Popover
                  content={<Histories data={record.histories} />}
                  trigger="hover"
                  placement="bottom"
                >
                  <Space>
                    <StatusTag />
                  </Space>
                </Popover>
              ) : (
                <Tag color="default">Không xác định</Tag>
              )}
              <Text>{formatDate(record.update_at)}</Text>
            </Flex>
          );
        },
      },
      {
        key: 'payment_status',
        title: 'Thanh toán',
        dataIndex: 'payment_status',
        align: 'center',
        render: (payment_status) => {
          const PaymentStatusTag = statusTagMapping[payment_status];
          return PaymentStatusTag ? <PaymentStatusTag /> : <Tag color="default">-</Tag>;
        },
        width: 140,
      },
      {
        key: 'action',
        title: 'Thao tác',
        width: '100px',
        render: (_, record) => {
          const visibleStatus = ['waiting_deposit', 'deposited'];
          const isVisible = visibleStatus.includes(record.status);
          const isOrdering = record.status === 'ordering';
          return (
            <Space size="middle">
              <Button
                color="primary"
                variant="filled"
                onClick={() => navigate(`/admin/orders/${record.id}`)}
              >
                Xem
              </Button>

              {isVisible && (
                <Button
                  color="danger"
                  variant="filled"
                  onClick={() => {
                    Modal.confirm({
                      title: `Xác nhân hủy đơn hàng ${record.id}`,
                      content:
                        'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn hủy đơn hàng này?',
                      okText: 'Xác nhận',
                      cancelText: 'Đóng',
                      rootClassName: 'admin-modal-confirm',
                      onOk: () => handleCancel(record),
                    });
                  }}
                >
                  Hủy
                </Button>
              )}
              {isOrdering && (
                <Button
                  type="primary"
                  onClick={() => {
                    Modal.confirm({
                      title: `Xác nhận đặt hàng đơn ${record.id}`,
                      content: 'Thao tác này không thể hoàn tác.',
                      okText: 'Xác nhận',
                      cancelText: 'Đóng',
                      rootClassName: 'admin-modal-confirm',
                      onOk: () => approveOrder(record),
                    });
                  }}
                >
                  Duyệt
                </Button>
              )}
            </Space>
          );
        },
        fixed: true, // Action column is always visible
      },
    ];
  }, [navigate, page, pageSize, notification]);

  // Get configurable column keys (excluding fixed columns)
  const configurableColumnKeys = useMemo(() => {
    return allColumnsConfig.filter((col) => !col.fixed).map((col) => col.key);
  }, [allColumnsConfig]);

  // Initialize column settings from localStorage
  const [columnSettings, setColumnSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore parse errors
    }
    return {
      visibleColumns: configurableColumnKeys,
      columnOrder: configurableColumnKeys,
    };
  });

  // Sync column order with available columns
  useEffect(() => {
    setColumnSettings((prev) => {
      const availableKeys = configurableColumnKeys;
      const newOrder = [...prev.columnOrder.filter((key) => availableKeys.includes(key))];
      availableKeys.forEach((key) => {
        if (!newOrder.includes(key)) {
          newOrder.push(key);
        }
      });
      const newVisible = prev.visibleColumns.filter((key) => availableKeys.includes(key));

      return {
        visibleColumns: newVisible.length > 0 ? newVisible : availableKeys,
        columnOrder: newOrder,
      };
    });
  }, [configurableColumnKeys]);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(columnSettings));
  }, [columnSettings]);

  // Build final columns array
  const columns = useMemo(() => {
    const sttColumn = allColumnsConfig.find((col) => col.key === 'stt');
    const actionColumn = allColumnsConfig.find((col) => col.key === 'action');
    const orderedColumns = columnSettings.columnOrder
      .filter((key) => columnSettings.visibleColumns.includes(key))
      .map((key) => allColumnsConfig.find((col) => col.key === key))
      .filter(Boolean);

    return [sttColumn, ...orderedColumns, actionColumn].filter(Boolean);
  }, [allColumnsConfig, columnSettings]);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end
  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setColumnSettings((prev) => {
        const oldIndex = prev.columnOrder.indexOf(active.id);
        const newIndex = prev.columnOrder.indexOf(over.id);

        return {
          ...prev,
          columnOrder: arrayMove(prev.columnOrder, oldIndex, newIndex),
        };
      });
    }
  }, []);

  // Toggle column visibility
  const toggleColumnVisibility = useCallback((columnKey) => {
    setColumnSettings((prev) => {
      const isVisible = prev.visibleColumns.includes(columnKey);
      return {
        ...prev,
        visibleColumns: isVisible
          ? prev.visibleColumns.filter((key) => key !== columnKey)
          : [...prev.visibleColumns, columnKey],
      };
    });
  }, []);

  // Reset to default
  const resetToDefault = useCallback(() => {
    setColumnSettings({
      visibleColumns: configurableColumnKeys,
      columnOrder: configurableColumnKeys,
    });
  }, [configurableColumnKeys]);

  // Get column title by key
  const getColumnTitle = useCallback(
    (key) => {
      const col = allColumnsConfig.find((c) => c.key === key);
      return col?.title || key;
    },
    [allColumnsConfig]
  );

  // Settings button component
  const settingsButton = (
    <Tooltip title="Cài đặt cột hiển thị">
      <Button
        type="text"
        icon={<SettingOutlined />}
        onClick={() => setSettingsOpen(true)}
        style={{ color: 'var(--color-text-secondary)' }}
      />
    </Tooltip>
  );

  return (
    <>
      {/* Header with extra content and settings button */}
      {headerExtra && (
        <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-md)' }}>
          {headerExtra}
          {settingsButton}
        </Flex>
      )}

      {/* Show settings button alone if no headerExtra */}
      {!headerExtra && (
        <Flex justify="flex-end" style={{ marginBottom: 'var(--spacing-sm)' }}>
          {settingsButton}
        </Flex>
      )}

      <Table
        columns={columns}
        dataSource={orders}
        bordered
        pagination={{
          current: page,
          pageSize: pageSize || 1000,
          total: total,
          onChange: (newPage) => onPageChange(newPage),
        }}
        loading={loading}
        scroll={{ x: 'max-content' }}
      />

      <Drawer
        title="Cài đặt cột hiển thị"
        placement="right"
        onClose={() => setSettingsOpen(false)}
        open={settingsOpen}
        width={320}
        extra={
          <Button size="small" onClick={resetToDefault}>
            Đặt lại
          </Button>
        }
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 'var(--spacing-md)' }}>
          Kéo thả để sắp xếp thứ tự cột. Tick để hiển thị/ẩn cột.
        </Text>

        <div
          style={{
            padding: 'var(--spacing-sm)',
            backgroundColor: 'var(--color-bg-container)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--spacing-md)',
            border: '1px solid var(--color-border)',
          }}
        >
          <Flex align="center" gap="small" style={{ padding: 'var(--spacing-sm)' }}>
            <Checkbox checked disabled />
            <Text strong>STT</Text>
            <Tag color="blue" style={{ marginLeft: 'auto' }}>
              Cố định
            </Tag>
          </Flex>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={columnSettings.columnOrder}
            strategy={verticalListSortingStrategy}
          >
            {columnSettings.columnOrder.map((key) => (
              <SortableItem key={key} id={key}>
                <Checkbox
                  checked={columnSettings.visibleColumns.includes(key)}
                  onChange={() => toggleColumnVisibility(key)}
                />
                <Text>{getColumnTitle(key)}</Text>
              </SortableItem>
            ))}
          </SortableContext>
        </DndContext>

        <div
          style={{
            padding: 'var(--spacing-sm)',
            backgroundColor: 'var(--color-bg-container)',
            borderRadius: 'var(--radius-md)',
            marginTop: 'var(--spacing-md)',
            border: '1px solid var(--color-border)',
          }}
        >
          <Flex align="center" gap="small" style={{ padding: 'var(--spacing-sm)' }}>
            <Checkbox checked disabled />
            <Text strong>Thao tác</Text>
            <Tag color="blue" style={{ marginLeft: 'auto' }}>
              Cố định
            </Tag>
          </Flex>
        </div>
      </Drawer>
    </>
  );
};

export default OrdersList;
