import React from 'react';
import { Select, Space, Typography, Flex, Card, Spin } from 'antd';
import { HomeOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useWarehouse } from '@admin/contexts/WarehouseContext';

const { Text } = Typography;

/**
 * Warehouse selector component - can be used in sidebar or pages
 * @param {string} region - 'china' | 'vietnam' | 'both'
 * @param {boolean} compact - compact mode for sidebar
 * @param {function} onChange - callback when warehouse changes
 */
function WarehouseSelector({ region = 'both', compact = false, onChange }) {
  const {
    chinaWarehouses,
    vietnamWarehouses,
    selectedChinaWarehouse,
    selectedVietnamWarehouse,
    selectWarehouse,
    loading,
  } = useWarehouse();

  const handleChange = (warehouseRegion, value) => {
    const warehouses = warehouseRegion === 'china' ? chinaWarehouses : vietnamWarehouses;
    const warehouse = warehouses.find((w) => w.id === value);
    selectWarehouse(warehouseRegion, warehouse);
    if (onChange) {
      onChange(warehouseRegion, warehouse);
    }
  };

  if (loading) {
    return <Spin size="small" />;
  }

  if (compact) {
    // Compact mode for sidebar
    return (
      <Flex vertical gap="small" style={{ padding: '8px 16px' }}>
        {(region === 'china' || region === 'both') && chinaWarehouses.length > 0 && (
          <Flex vertical gap={4}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              <HomeOutlined /> Kho TQ
            </Text>
            <Select
              size="small"
              style={{ width: '100%' }}
              value={selectedChinaWarehouse?.id}
              onChange={(value) => handleChange('china', value)}
              options={chinaWarehouses.map((w) => ({
                value: w.id,
                label: w.code,
              }))}
            />
          </Flex>
        )}
        {(region === 'vietnam' || region === 'both') && vietnamWarehouses.length > 0 && (
          <Flex vertical gap={4}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              <EnvironmentOutlined /> Kho VN
            </Text>
            <Select
              size="small"
              style={{ width: '100%' }}
              value={selectedVietnamWarehouse?.id}
              onChange={(value) => handleChange('vietnam', value)}
              options={vietnamWarehouses.map((w) => ({
                value: w.id,
                label: w.code,
              }))}
            />
          </Flex>
        )}
      </Flex>
    );
  }

  // Full mode for pages
  return (
    <Space size="middle">
      {(region === 'china' || region === 'both') && chinaWarehouses.length > 0 && (
        <Space>
          <Text>
            <HomeOutlined style={{ color: '#fa8c16', marginRight: 4 }} />
            Kho TQ:
          </Text>
          <Select
            style={{ minWidth: 180 }}
            value={selectedChinaWarehouse?.id}
            onChange={(value) => handleChange('china', value)}
            options={chinaWarehouses.map((w) => ({
              value: w.id,
              label: `${w.code} - ${w.name}`,
            }))}
          />
        </Space>
      )}
      {(region === 'vietnam' || region === 'both') && vietnamWarehouses.length > 0 && (
        <Space>
          <Text>
            <EnvironmentOutlined style={{ color: '#1890ff', marginRight: 4 }} />
            Kho VN:
          </Text>
          <Select
            style={{ minWidth: 180 }}
            value={selectedVietnamWarehouse?.id}
            onChange={(value) => handleChange('vietnam', value)}
            options={vietnamWarehouses.map((w) => ({
              value: w.id,
              label: `${w.code} - ${w.name}`,
            }))}
          />
        </Space>
      )}
    </Space>
  );
}

/**
 * Warehouse info card - shows selected warehouse details
 */
export function WarehouseInfoCard({ region, style }) {
  const { selectedChinaWarehouse, selectedVietnamWarehouse } = useWarehouse();

  const warehouse = region === 'china' ? selectedChinaWarehouse : selectedVietnamWarehouse;
  const Icon = region === 'china' ? HomeOutlined : EnvironmentOutlined;
  const color = region === 'china' ? '#fa8c16' : '#1890ff';
  const bgGradient =
    region === 'china'
      ? 'linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%)'
      : 'linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)';
  const borderColor = region === 'china' ? '#ffd591' : '#91d5ff';

  if (!warehouse) return null;

  return (
    <Card
      size="small"
      style={{
        background: bgGradient,
        border: `1px solid ${borderColor}`,
        ...style,
      }}
    >
      <Flex justify="space-between" align="center">
        <Space>
          <Icon style={{ color }} />
          <Text strong>{warehouse.name}</Text>
          <Text type="secondary">({warehouse.code})</Text>
        </Space>
        <Text type="secondary">{warehouse.address}</Text>
      </Flex>
    </Card>
  );
}

export default WarehouseSelector;
