import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Modal, Select, Typography, Divider, Spin, Flex, Table, Image, Alert, Input } from 'antd';
import { EnvironmentOutlined, ShopOutlined, FileTextOutlined } from '@ant-design/icons';
import { AuthContext } from '@shared/contexts/authcontext';
import { warehouseApi } from '@shared/api/warehouseApi';
import { formatUnit } from '@shared/utils/formatUnit';
import { isSuccess, getData } from '@shared/utils/responseHelper';

const { Text, Title } = Typography;

const { TextArea } = Input;

const OrderConfirmModal = ({ open, onConfirm, onCancel, selectedProducts, shopName, loading }) => {
  const { applicableRate, auth } = useContext(AuthContext);
  const user = auth?.user;
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  // Calculate totals
  const { commodityMoney, purchaseFee, totalMoney, totalQuantity } = useMemo(() => {
    const rate = parseFloat(applicableRate) || 0;
    let totalQty = 0;
    const total = selectedProducts.reduce((acc, curr) => {
      const price = parseFloat(curr.price) || 0;
      totalQty += curr.quantity;
      return acc + price * curr.quantity;
    }, 0);
    const commodity = total * rate;
    const purchase = Math.round(Math.max(commodity * 0.03, 10000));
    return {
      commodityMoney: commodity,
      purchaseFee: purchase,
      totalMoney: commodity + purchase,
      totalQuantity: totalQty,
    };
  }, [selectedProducts, applicableRate]);

  // Fetch destination warehouses
  useEffect(() => {
    const fetchWarehouses = async () => {
      setLoadingWarehouses(true);
      try {
        const response = await warehouseApi.getDestinationWarehouses();
        if (isSuccess(response)) {
          const data = getData(response);
          setWarehouses(data?.warehouses || []);

          // Set default warehouse from user's default_warehouse_id
          if (user?.default_warehouse_id) {
            setSelectedWarehouse(user.default_warehouse_id);
          } else if (data?.warehouses?.length > 0) {
            setSelectedWarehouse(data.warehouses[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch warehouses:', error);
      } finally {
        setLoadingWarehouses(false);
      }
    };

    if (open) {
      fetchWarehouses();
    }
  }, [open, user?.default_warehouse_id]);

  // Reset note khi modal đóng/mở
  useEffect(() => {
    if (!open) {
      setOrderNote('');
    }
  }, [open]);

  const handleConfirm = () => {
    onConfirm(selectedWarehouse, orderNote);
  };

  const columns = [
    {
      title: 'Sản phẩm',
      dataIndex: 'name',
      render: (_, record) => (
        <Flex gap="small" align="center">
          <Image
            width={50}
            height={50}
            src={record.image_url}
            loading="lazy"
            style={{ borderRadius: 4 }}
          />
          <div>
            <Text ellipsis style={{ maxWidth: 200 }}>
              {record.name}
            </Text>
            {record.description && (
              <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                {record.description}
              </Text>
            )}
          </div>
        </Flex>
      ),
    },
    {
      title: 'SL',
      dataIndex: 'quantity',
      width: 60,
      align: 'center',
    },
    {
      title: 'Đơn giá',
      dataIndex: 'price',
      width: 100,
      align: 'right',
      render: (price) => formatUnit.moneyTQ(parseFloat(price) || 0),
    },
    {
      title: 'Thành tiền',
      width: 120,
      align: 'right',
      render: (_, record) => {
        const total = (parseFloat(record.price) || 0) * record.quantity;
        return formatUnit.moneyVN(total * applicableRate);
      },
    },
  ];

  const selectedWarehouseInfo = warehouses.find((w) => w.id === selectedWarehouse);

  return (
    <Modal
      title={
        <Flex align="center" gap="small">
          <ShopOutlined />
          <span>Xác nhận đơn hàng</span>
        </Flex>
      }
      open={open}
      onOk={handleConfirm}
      onCancel={onCancel}
      okText="Xác nhận đặt hàng"
      cancelText="Hủy"
      confirmLoading={loading}
      width={700}
      okButtonProps={{ disabled: !selectedWarehouse || loadingWarehouses }}
    >
      <Spin spinning={loadingWarehouses}>
        {/* Shop Info */}
        <Flex align="center" gap="small" style={{ marginBottom: 16 }}>
          <ShopOutlined style={{ color: '#1890ff' }} />
          <Text strong>{shopName}</Text>
          <Text type="secondary">({selectedProducts.length} sản phẩm)</Text>
        </Flex>

        {/* Product Table */}
        <Table
          dataSource={selectedProducts.map((p) => ({ ...p, key: p.id }))}
          columns={columns}
          pagination={false}
          size="small"
          scroll={{ y: 200 }}
          style={{ marginBottom: 16 }}
        />

        <Divider />

        {/* Warehouse Selection */}
        <div style={{ marginBottom: 16 }}>
          <Title level={5}>
            <EnvironmentOutlined style={{ marginRight: 8 }} />
            Chọn kho nhận hàng
          </Title>
          <Select
            style={{ width: '100%' }}
            placeholder="Chọn kho nhận hàng tại Việt Nam"
            value={selectedWarehouse}
            onChange={setSelectedWarehouse}
            loading={loadingWarehouses}
            options={warehouses.map((w) => ({
              value: w.id,
              label: (
                <Flex justify="space-between" align="center">
                  <span>
                    <strong>{w.name}</strong> ({w.code})
                  </span>
                </Flex>
              ),
            }))}
          />
          {selectedWarehouseInfo && (
            <Alert
              type="info"
              showIcon
              icon={<EnvironmentOutlined />}
              message={
                <Text>
                  <strong>Địa chỉ kho:</strong> {selectedWarehouseInfo.address}
                </Text>
              }
              style={{ marginTop: 8 }}
            />
          )}
        </div>

        {/* Order Note */}
        <div style={{ marginBottom: 16 }}>
          <Title level={5}>
            <FileTextOutlined style={{ marginRight: 8 }} />
            Ghi chú đơn hàng
          </Title>
          <TextArea
            placeholder="Nhập ghi chú cho đơn hàng (tùy chọn)"
            value={orderNote}
            onChange={(e) => setOrderNote(e.target.value)}
            rows={3}
            maxLength={500}
            showCount
          />
        </div>

        <Divider />

        {/* Order Summary */}
        <Flex vertical gap="small">
          <Flex justify="space-between">
            <Text>Số lượng sản phẩm:</Text>
            <Text strong>{totalQuantity}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text>Tiền hàng:</Text>
            <Text strong>{formatUnit.moneyVN(commodityMoney)}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text>Phí mua hàng (3%, tối thiểu 10.000đ):</Text>
            <Text strong>{formatUnit.moneyVN(purchaseFee)}</Text>
          </Flex>
          <Divider style={{ margin: '8px 0' }} />
          <Flex justify="space-between">
            <Text strong style={{ fontSize: 16 }}>
              Tổng tiền tạm tính:
            </Text>
            <Text strong type="danger" style={{ fontSize: 18 }}>
              {formatUnit.moneyVN(totalMoney)}
            </Text>
          </Flex>
        </Flex>

        <Alert
          type="warning"
          showIcon
          message="Lưu ý: Đây là giá tạm tính. Giá cuối cùng có thể thay đổi tùy thuộc vào phí vận chuyển và cân nặng thực tế."
          style={{ marginTop: 16 }}
        />
      </Spin>
    </Modal>
  );
};

export default OrderConfirmModal;
