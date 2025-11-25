import { Breadcrumb, Flex, notification, Typography, Card, Row, Col, Descriptions, Tag, Select, Button, Spin, Space } from 'antd';
import {
  FileTextOutlined,
  ShoppingOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  SendOutlined,
  HomeOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
const { Text, Title } = Typography;

import { Link, useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '@customer/api/orderApi';
import { warehouseApi } from '@shared/api/warehouseApi';
import { formatUnit } from '@shared/utils/formatUnit';
import Products from '../components/Products';
import BonusOrder from '../components/BonusOrder';
import { getData, isSuccess } from '@shared/utils/responseHelper';

function OrderDetail() {
  const { order_id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState({});
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [updatingWarehouse, setUpdatingWarehouse] = useState(false);
  const [isEditingWarehouse, setIsEditingWarehouse] = useState(false);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);

  // Các trạng thái cho phép thay đổi kho đích
  const allowedStatusesForWarehouseUpdate = ['waiting_deposit', 'deposited', 'ordering'];
  const canUpdateWarehouse = allowedStatusesForWarehouseUpdate.includes(order.status);

  useEffect(() => {
    const fetchOrder = async () => {
      const response = await orderApi.getOrderById(order_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setOrder(data?.order || {});
        setProducts(data?.order?.products || []);
        setSelectedWarehouseId(data?.order?.destination_warehouse_id);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchOrder();
  }, [order_id]);

  // Fetch danh sách kho đích khi bắt đầu chỉnh sửa
  useEffect(() => {
    const fetchWarehouses = async () => {
      if (!isEditingWarehouse) return;

      setLoadingWarehouses(true);
      try {
        const response = await warehouseApi.getDestinationWarehouses();
        if (isSuccess(response)) {
          const data = getData(response);
          setWarehouses(data?.warehouses || []);
        }
      } catch (error) {
        notification.error({
          message: 'Lỗi khi lấy danh sách kho',
        });
      } finally {
        setLoadingWarehouses(false);
      }
    };
    fetchWarehouses();
  }, [isEditingWarehouse]);

  const handleUpdateDestinationWarehouse = async () => {
    if (!selectedWarehouseId || selectedWarehouseId === order.destination_warehouse_id) {
      setIsEditingWarehouse(false);
      return;
    }

    setUpdatingWarehouse(true);
    try {
      const response = await orderApi.updateDestinationWarehouse(order.id, selectedWarehouseId);
      if (isSuccess(response)) {
        notification.success({
          message: 'Cập nhật kho nhận hàng thành công',
        });
        setIsEditingWarehouse(false);
        // Reload trang để cập nhật thông tin
        setTimeout(() => {
          navigate(0);
        }, 1000);
      } else {
        notification.error({
          message: 'Lỗi khi cập nhật kho nhận hàng',
          description: response?.EM || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi kết nối',
        description: 'Không thể kết nối đến server.',
      });
    } finally {
      setUpdatingWarehouse(false);
    }
  };

  const handleCancelEditWarehouse = () => {
    setIsEditingWarehouse(false);
    setSelectedWarehouseId(order.destination_warehouse_id);
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/orders">Đơn đặt hàng</Link>,
          },
          {
            title: order_id,
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        <FileTextOutlined style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }} />
        Chi tiết đơn hàng #{order.id}
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <span>
                <ShoppingOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Thông tin đơn hàng
              </span>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
              marginBottom: 'var(--spacing-base)',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
                padding: 'var(--spacing-base) var(--spacing-lg)',
              },
              body: {
                padding: 'var(--spacing-base)',
              },
            }}
          >
            <Descriptions
              column={{ xs: 1, sm: 2, md: 3 }}
              bordered
              size="small"
              labelStyle={{
                fontWeight: 'var(--font-weight-medium)',
                backgroundColor: 'var(--color-background-light)',
                padding: 'var(--spacing-sm) var(--spacing-base)',
              }}
              contentStyle={{
                padding: 'var(--spacing-sm) var(--spacing-base)',
              }}
            >
              <Descriptions.Item label="Cân nặng">{formatUnit.weight(order.weight)}</Descriptions.Item>
              <Descriptions.Item label="Tỷ giá">{formatUnit.moneyVN(order.applicable_rate)}</Descriptions.Item>

              <Descriptions.Item label="Phí cân nặng">{formatUnit.weightFee(order.weight_fee)}</Descriptions.Item>
              <Descriptions.Item label="Phí phát sinh">{formatUnit.moneyVN(order.incurred_fee)}</Descriptions.Item>

              <Descriptions.Item label="Phí vận chuyển">{formatUnit.moneyVN(order.shipping_fee)}</Descriptions.Item>
              <Descriptions.Item label="Phí ship nội địa">
                ({formatUnit.moneyTQ(order.china_shipping_fee)}){' '}
                {formatUnit.moneyVN(order.china_shipping_fee * order.applicable_rate)}
              </Descriptions.Item>

              <Descriptions.Item label={`CK phí VC (${formatUnit.percent(order.shipping_discount)})`}>
                <Text style={{ color: 'var(--color-error)' }}>
                  -{formatUnit.moneyVN((order.shipping_discount * order.shipping_fee) / 100)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Tiền hàng">
                ({formatUnit.moneyTQ(order.commodity_money)}){' '}
                {formatUnit.moneyVN(order.commodity_money * order.applicable_rate)}
              </Descriptions.Item>

              <Descriptions.Item label="Phí mua hàng">{formatUnit.moneyVN(order.purchase_fee)}</Descriptions.Item>
              <Descriptions.Item label="Kho nhận hàng">
                {order.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 4, color: 'var(--color-success)' }} />
                    {order.destinationWarehouse.name} ({order.destinationWarehouse.code})
                  </span>
                ) : (
                  order.warehouse?.name || '-'
                )}
              </Descriptions.Item>

              <Descriptions.Item label={`CK phí mua hàng (${formatUnit.percent(order.purchase_discount)})`}>
                <Text style={{ color: 'var(--color-error)' }}>
                  -{formatUnit.moneyVN((order.purchase_discount * order.purchase_fee) / 100)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Mã vận đơn">
                <Text mark>{order?.bol?.bol_code}</Text>
              </Descriptions.Item>

              <Descriptions.Item label="Phí đóng gói">{formatUnit.moneyVN(order.packing_fee)}</Descriptions.Item>
              <Descriptions.Item label="Phí kiểm đếm">{formatUnit.moneyVN(order.counting_fee)}</Descriptions.Item>

              <Descriptions.Item label="Ghi chú" span={2}>
                {order.note || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Thông tin kho vận */}
          <Card
            title={
              <span>
                <SendOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Thông tin kho vận
              </span>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
              marginBottom: 'var(--spacing-base)',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
                padding: 'var(--spacing-base) var(--spacing-lg)',
              },
              body: {
                padding: 'var(--spacing-base)',
              },
            }}
          >
            <Row gutter={[16, 16]}>
              {/* Kho nguồn (Trung Quốc) */}
              <Col xs={24} md={8}>
                <Card
                  size="small"
                  style={{
                    backgroundColor: 'var(--color-background-light)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <Flex align="center" gap="small" style={{ marginBottom: 8 }}>
                    <HomeOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                    <Text strong>Kho nguồn (TQ)</Text>
                  </Flex>
                  {order.sourceWarehouse ? (
                    <>
                      <Text>{order.sourceWarehouse.name}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Mã: {order.sourceWarehouse.code}
                      </Text>
                      {order.sourceWarehouse.address && (
                        <>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {order.sourceWarehouse.address}
                          </Text>
                        </>
                      )}
                    </>
                  ) : (
                    <Text type="secondary">Chưa xác định</Text>
                  )}
                </Card>
              </Col>

              {/* Kho hiện tại */}
              <Col xs={24} md={8}>
                <Card
                  size="small"
                  style={{
                    backgroundColor: order.currentWarehouse
                      ? 'var(--color-warning-bg)'
                      : 'var(--color-background-light)',
                    borderRadius: 'var(--radius-md)',
                    border: order.currentWarehouse
                      ? '1px solid var(--color-warning)'
                      : '1px solid var(--color-border)',
                  }}
                >
                  <Flex align="center" gap="small" style={{ marginBottom: 8 }}>
                    <EnvironmentOutlined
                      style={{ color: order.currentWarehouse ? '#fa8c16' : '#bfbfbf', fontSize: 16 }}
                    />
                    <Text strong>Vị trí hiện tại</Text>
                    {order.currentWarehouse && <Tag color="orange">Đang ở đây</Tag>}
                  </Flex>
                  {order.currentWarehouse ? (
                    <>
                      <Text>{order.currentWarehouse.name}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Mã: {order.currentWarehouse.code}
                      </Text>
                      {order.currentWarehouse.address && (
                        <>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {order.currentWarehouse.address}
                          </Text>
                        </>
                      )}
                    </>
                  ) : (
                    <Text type="secondary">Đang vận chuyển</Text>
                  )}
                </Card>
              </Col>

              {/* Kho đích (Việt Nam) */}
              <Col xs={24} md={8}>
                <Card
                  size="small"
                  style={{
                    backgroundColor: canUpdateWarehouse
                      ? 'linear-gradient(135deg, #f6ffed 0%, #fff 100%)'
                      : 'var(--color-background-light)',
                    background: canUpdateWarehouse ? 'linear-gradient(135deg, #f6ffed 0%, #fff 100%)' : undefined,
                    borderRadius: 'var(--radius-md)',
                    border: canUpdateWarehouse ? '1px solid #52c41a' : '1px solid var(--color-border)',
                  }}
                >
                  <Flex align="center" justify="space-between" style={{ marginBottom: 8 }}>
                    <Space>
                      <HomeOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                      <Text strong style={{ color: canUpdateWarehouse ? '#389e0d' : undefined }}>
                        Kho nhận hàng (VN)
                      </Text>
                    </Space>
                    {canUpdateWarehouse && !isEditingWarehouse && (
                      <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => setIsEditingWarehouse(true)}
                        style={{ padding: 0, color: '#52c41a' }}
                      >
                        Đổi kho
                      </Button>
                    )}
                  </Flex>

                  <Spin spinning={loadingWarehouses || updatingWarehouse}>
                    {isEditingWarehouse ? (
                      <Flex vertical gap="var(--spacing-sm)">
                        <Select
                          placeholder="Chọn kho nhận hàng mới"
                          style={{ width: '100%' }}
                          value={selectedWarehouseId}
                          onChange={setSelectedWarehouseId}
                          options={warehouses.map((w) => ({
                            value: w.id,
                            label: `${w.code} - ${w.name}`,
                          }))}
                        />
                        <Flex gap="var(--spacing-xs)" justify="flex-end">
                          <Button size="small" icon={<CloseOutlined />} onClick={handleCancelEditWarehouse}>
                            Hủy
                          </Button>
                          <Button
                            type="primary"
                            size="small"
                            icon={<CheckOutlined />}
                            onClick={handleUpdateDestinationWarehouse}
                            style={{ background: '#52c41a', borderColor: '#52c41a' }}
                          >
                            Lưu
                          </Button>
                        </Flex>
                      </Flex>
                    ) : order.destinationWarehouse ? (
                      <>
                        {canUpdateWarehouse ? (
                          <Tag
                            color="green"
                            style={{
                              padding: '4px 12px',
                              fontSize: 14,
                              borderRadius: 'var(--radius-sm)',
                              marginBottom: 8,
                            }}
                          >
                            <HomeOutlined style={{ marginRight: 6 }} />
                            {order.destinationWarehouse.code} - {order.destinationWarehouse.name}
                          </Tag>
                        ) : (
                          <Text>{order.destinationWarehouse.name}</Text>
                        )}
                        {!canUpdateWarehouse && (
                          <>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              Mã: {order.destinationWarehouse.code}
                            </Text>
                          </>
                        )}
                        {order.destinationWarehouse.address && (
                          <>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {order.destinationWarehouse.address}
                            </Text>
                          </>
                        )}
                      </>
                    ) : (
                      <Text type="secondary" italic>
                        Chưa xác định
                      </Text>
                    )}
                  </Spin>
                </Card>
              </Col>
            </Row>
          </Card>

          <Card
            title={
              <span>
                <DollarOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Tổng kết thanh toán
              </span>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
              marginBottom: 'var(--spacing-base)',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
                padding: 'var(--spacing-base) var(--spacing-lg)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <Flex vertical gap="small">
              <Flex justify="space-between" align="center">
                <Text style={{ fontSize: 'var(--font-size-base)', fontWeight: 'var(--font-weight-medium)' }}>
                  Tổng đơn:
                </Text>
                <Text
                  style={{
                    fontSize: 'var(--font-size-xl)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--customer-primary)',
                  }}
                >
                  {formatUnit.moneyVN(order.total_amount)}
                </Text>
              </Flex>
              <Flex justify="space-between" align="center">
                <Text style={{ fontSize: 'var(--font-size-base)', fontWeight: 'var(--font-weight-medium)' }}>
                  Đã thanh toán:
                </Text>
                <Text
                  style={{
                    fontSize: 'var(--font-size-lg)',
                    fontWeight: 'var(--font-weight-semibold)',
                    color: 'var(--color-success)',
                  }}
                >
                  {formatUnit.moneyVN(order.amount_paid || 0)}
                </Text>
              </Flex>
              <Flex justify="space-between" align="center">
                <Text style={{ fontSize: 'var(--font-size-base)', fontWeight: 'var(--font-weight-medium)' }}>
                  Còn nợ:
                </Text>
                <Text
                  style={{
                    fontSize: 'var(--font-size-lg)',
                    fontWeight: 'var(--font-weight-semibold)',
                    color: 'var(--color-error)',
                  }}
                >
                  {formatUnit.moneyVN(order.outstanding_amount)}
                </Text>
              </Flex>
            </Flex>
          </Card>

          <Card
            title="Danh sách sản phẩm"
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
                padding: 'var(--spacing-base) var(--spacing-lg)',
              },
              body: {
                padding: 0,
              },
            }}
          >
            <Products data={products} applicable_rate={order.applicable_rate} />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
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
            <BonusOrder data={order} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default OrderDetail;
