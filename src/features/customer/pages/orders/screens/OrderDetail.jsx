import { Breadcrumb, Flex, notification, Typography, Card, Row, Col, Descriptions } from 'antd';
import { FileTextOutlined, ShoppingOutlined, DollarOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
const { Text, Title } = Typography;

import { Link, useParams } from 'react-router-dom';
import { orderApi } from '@customer/api/orderApi';
import { formatUnit } from '@shared/utils/formatUnit';
import Products from '../components/Products';
import BonusOrder from '../components/BonusOrder';
import { getData, isSuccess } from '@shared/utils/responseHelper';

function OrderDetail() {
  const { order_id } = useParams();
  const [order, setOrder] = useState({});
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchOrder = async () => {
      const response = await orderApi.getOrderById(order_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setOrder(data?.order || {});
        setProducts(data?.order?.products || []);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchOrder();
  }, []);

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
              <Descriptions.Item label="Kho nhận hàng">{order.warehouse?.name}</Descriptions.Item>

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
