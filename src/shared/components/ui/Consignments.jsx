import React, { useEffect, useState, useContext, useMemo, useCallback } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Tag,
  Flex,
  Drawer,
  Checkbox,
  Tooltip,
  Typography,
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
import { useNavigate } from 'react-router-dom';
import statusTagMapping from './Tag';
import { AuthContext } from '@shared/contexts/authcontext';
import { isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Text } = Typography;

// Storage key for column settings
const STORAGE_KEY = 'consignmentList_columnSettings';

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

const ConsignmentsList = ({
  data,
  total,
  loading,
  page,
  pageSize,
  onPageChange,
  consignmentApi,
  headerExtra,
}) => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const { notification } = useNotification();
  const prefix = auth.userType === 'customer' ? '/customer' : '/admin';
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [consignments, setConsignments] = useState(
    data ? data.map((consignment, index) => ({ ...consignment, key: index + 1 })) : []
  );

  useEffect(() => {
    setConsignments(data.map((consignment, index) => ({ ...consignment, key: index + 1 })));
  }, [data]);

  const handleDelete = async (record) => {
    const consignmentToDelete = consignments.find((item) => item.key === record.key);

    const response = await consignmentApi.deleteConsignment(consignmentToDelete);
    if (isSuccess(response)) {
      notification.success({
        message: 'Xóa thành công',
        description: response?.message || '',
      });
      const newConsignments = consignments.filter((item) => item.key !== record.key);
      setConsignments(newConsignments);
    } else {
      notification.error({
        message: 'Xóa thất bại',
        description: response?.message || '',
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
        align: 'center',
        render: (text, record) => (currentPage - 1) * currentPageSize + record.key,
        fixed: true,
      },
      {
        key: 'id',
        title: 'Mã đơn hàng',
        dataIndex: 'id',
      },
      {
        key: 'customer',
        title: 'Khách hàng',
        render: (_, record) => (
          <Flex vertical>
            <Text>{record.customer?.name}</Text>
            <Text type="secondary">{record.customer_id}</Text>
          </Flex>
        ),
      },
      {
        key: 'bol_code',
        title: 'Mã vận đơn',
        render: (_, record) => record.bol?.bol_code || record.bol_code || '-',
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
        render: (shipping_fee) =>
          shipping_fee ? new Intl.NumberFormat('vi-VN').format(shipping_fee) + ' đ' : '-',
      },
      {
        key: 'total_amount',
        title: 'Tổng tiền',
        dataIndex: 'total_amount',
        render: (total_amount) =>
          total_amount ? new Intl.NumberFormat('vi-VN').format(total_amount) + ' đ' : '-',
      },
      {
        key: 'outstanding_amount',
        title: 'Còn nợ',
        dataIndex: 'outstanding_amount',
        render: (outstanding_amount) =>
          outstanding_amount ? (
            <Text type="danger">{new Intl.NumberFormat('vi-VN').format(outstanding_amount)} đ</Text>
          ) : (
            '-'
          ),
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
        render: (status) => {
          const StatusTag = statusTagMapping[status];
          return StatusTag ? <StatusTag /> : null;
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
        render: (_, record) => {
          const isVisible = record.status === 'shop_shipping';
          return (
            <Space size="middle">
              <Button
                color="primary"
                variant="filled"
                onClick={() => navigate(`${prefix}/consignments/${record.id}`)}
              >
                Xem
              </Button>

              {isVisible && (
                <Button
                  color="danger"
                  variant="filled"
                  onClick={() => {
                    Modal.confirm({
                      title: `Xác nhận xóa đơn hàng ${record.id}`,
                      content:
                        'Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn xóa đơn hàng này?',
                      okText: 'Xác nhận',
                      cancelText: 'Đóng',
                      rootClassName: 'admin-modal-confirm',
                      onOk: async () => {
                        await handleDelete(record);
                      },
                    });
                  }}
                >
                  Xóa
                </Button>
              )}
            </Space>
          );
        },
        fixed: true,
      },
    ];
  }, [navigate, page, pageSize, prefix]);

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
        dataSource={consignments}
        bordered
        pagination={{
          current: page,
          pageSize: pageSize || 1000,
          total: total,
          onChange: (newPage, newPageSize) => onPageChange(newPage, newPageSize),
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

export default ConsignmentsList;
