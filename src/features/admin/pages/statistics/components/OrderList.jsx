import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Table, Button, Typography, Space, Flex, Tag, Drawer, Checkbox, Tooltip } from 'antd';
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
import formatDate from '@shared/utils/formatDate';

const { Text, Link } = Typography;

// Storage key for column settings
const STORAGE_KEY = 'orderList_columnSettings';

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
  const [isProfit, setIsProfit] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Define all available columns with keys
  const allColumnsConfig = useMemo(() => {
    const baseColumns = [
      {
        key: 'stt',
        title: 'STT',
        dataIndex: 'key',
        rowScope: 'row',
        render: (text, record) => {
          const currentPage = page || 1;
          const currentPageSize = pageSize || 1000;
          return (currentPage - 1) * currentPageSize + record.key;
        },
        width: '4%',
        fixed: true, // STT is always fixed
      },
      {
        key: 'id',
        title: 'Mã đơn hàng',
        dataIndex: 'id',
        render: (id) => {
          const handleRedirect = () => {
            if (id.startsWith('DH')) {
              navigate(`/admin/orders/${id}`);
            } else if (id.startsWith('KG')) {
              navigate(`/admin/consignments/${id}`);
            } else {
              navigate('/admin/not-found');
            }
          };
          return <Link onClick={handleRedirect}>{id}</Link>;
        },
      },
      {
        key: 'type',
        title: 'Loại đơn',
        render: (_, record) => {
          return <Text>{record.number_of_product ? 'Đơn đặt hàng' : 'Đơn ký gửi'}</Text>;
        },
      },
      {
        key: 'customer',
        title: 'Khách hàng',
        dataIndex: 'customer',
        render: (_, record) => {
          return (
            <Flex vertical>
              <Text>{record?.name || record.customer?.name}</Text>
              <Text type="secondary">{record.customer_id}</Text>
            </Flex>
          );
        },
      },
      {
        key: 'bol_code',
        title: 'Mã vận đơn',
        render: (_, record) => record.bol?.bol_code || record.bol_code || '-',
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
        dataIndex: 'commodity_money',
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
        key: 'total_amount',
        title: 'Tổng tiền',
        dataIndex: 'total_amount',
        render: (total_amount) => formatUnit.moneyVN(total_amount || 0),
      },
      {
        key: 'profit',
        title: 'Lợi nhuận',
        render: (_, record) => (
          <Text type="success">
            {formatUnit.moneyVN(
              record.total_amount -
                record.actual_payment_amount * record.original_rate -
                record.weight * record.original_weight_fee
            )}
          </Text>
        ),
        profitOnly: true, // Only show in profit view
      },
      {
        key: 'create_at',
        title: 'Ngày tạo',
        dataIndex: 'create_at',
        render: (create_at) => formatDate(create_at),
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
                <Space>
                  <StatusTag />
                </Space>
              ) : (
                <Tag color="default">Không xác định</Tag>
              )}
              <Text>{formatDate(record.update_at)}</Text>
            </Flex>
          );
        },
      },
    ];

    return baseColumns;
  }, [navigate, page, pageSize]);

  // Get column keys excluding fixed and profit-only columns for settings
  const configurableColumnKeys = useMemo(() => {
    return allColumnsConfig
      .filter((col) => !col.fixed && (!col.profitOnly || isProfit))
      .map((col) => col.key);
  }, [allColumnsConfig, isProfit]);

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
    // Default: all columns visible, in original order
    return {
      visibleColumns: configurableColumnKeys,
      columnOrder: configurableColumnKeys,
    };
  });

  // Update column settings when isProfit changes
  useEffect(() => {
    const pathname = window.location.pathname;
    setIsProfit(pathname.endsWith('/profit'));
  }, []);

  // Sync column order with available columns
  useEffect(() => {
    setColumnSettings((prev) => {
      const availableKeys = configurableColumnKeys;
      // Add new columns that aren't in order
      const newOrder = [...prev.columnOrder.filter((key) => availableKeys.includes(key))];
      availableKeys.forEach((key) => {
        if (!newOrder.includes(key)) {
          newOrder.push(key);
        }
      });
      // Filter visible columns to only include available ones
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
    const sttColumn = allColumnsConfig.find((col) => col.fixed);
    const orderedColumns = columnSettings.columnOrder
      .filter((key) => columnSettings.visibleColumns.includes(key))
      .map((key) => allColumnsConfig.find((col) => col.key === key))
      .filter(Boolean)
      .filter((col) => !col.profitOnly || isProfit);

    return [sttColumn, ...orderedColumns].filter(Boolean);
  }, [allColumnsConfig, columnSettings, isProfit]);

  const [orders, setOrders] = useState(data.map((order, index) => ({ ...order, key: index + 1 })));

  useEffect(() => {
    setOrders(data.map((order, index) => ({ ...order, key: index + 1 })));
  }, [data]);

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
      </Drawer>
    </>
  );
};

export default OrdersList;
