import {
  Breadcrumb,
  Button,
  Card,
  Flex,
  notification,
  Popover,
  Space,
  Tag,
  Typography,
  Row,
  Col,
} from 'antd';
import { EnvironmentOutlined, HomeOutlined, SendOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
const { Text, Paragraph, Title } = Typography;

import { Link, useParams } from 'react-router-dom';
import { orderApi } from '@admin/api/orderApi';
import { formatUnit } from '@shared/utils/formatUnit';
import Products from '../components/Products';
import Histories from '@admin/components/Histories';
import formatDate from '@shared/utils/formatDate';
import statusTagMapping from '@shared/components/ui/Tag';
import OrderManagement from '../components/OrderManagement';
import { getData, isSuccess } from '@shared/utils/responseHelper';

const OrderDetail = () => {
  const { order_id } = useParams();
  const [order, setOrder] = useState({});
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [locked, setLocked] = useState(false);
  const [locked1, setLocked1] = useState(false);
  const StatusTag = statusTagMapping[order?.status];
  const statusList = ['cancelled', 'exported'];
  const statusList1 = ['waiting_deposit', 'deposited', 'ordering'];

  useEffect(() => {
    const fetchOrder = async () => {
      const response = await orderApi.getOrderById(order_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setOrder(data?.order || {});
        setProducts(data?.order?.products || []);
        setLocked(statusList.includes(data?.order?.status));
        setLocked1(!statusList1.includes(data?.order?.status));
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    setLoading(true);
    fetchOrder();
  }, [order_id]);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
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
        Thông tin đơn hàng - {order_id}
      </Title>

      <Flex vertical gap="var(--spacing-lg)">
        <Card
          loading={loading}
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
          <Flex justify="space-between">
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Mã đơn hàng: </Text>
                {order.id}
              </div>
              <div className="two-column">
                <Text strong>Khách hàng: </Text>
                {order.customer?.name} - {order.customer_id}
              </div>
              <div className="two-column">
                <Text strong>Tỷ giá áp dụng: </Text>
                {formatUnit.moneyVN(order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Tỷ giá gốc: </Text>
                {formatUnit.moneyVN(order.original_rate)}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(order.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Ngày cập nhật: </Text>
                {formatDate(order.update_at)}
              </div>
              <div className="two-column">
                <Text strong>Kho đích: </Text>
                {order.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 4, color: '#52c41a' }} />
                    {order.destinationWarehouse.name} ({order.destinationWarehouse.code})
                  </span>
                ) : (
                  order.warehouse?.name || '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Kho nguồn: </Text>
                {order.sourceWarehouse ? (
                  <span>
                    <HomeOutlined style={{ marginRight: 4, color: '#1890ff' }} />
                    {order.sourceWarehouse.name} ({order.sourceWarehouse.code})
                  </span>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Vị trí hiện tại: </Text>
                {order.currentWarehouse ? (
                  <Tag color="orange">
                    <EnvironmentOutlined style={{ marginRight: 4 }} />
                    {order.currentWarehouse.name}
                  </Tag>
                ) : (
                  <Tag color="blue">Đang vận chuyển</Tag>
                )}
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? (
                  <Popover
                    content={<Histories data={order.histories} />}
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
              </div>
              <div className="two-column">
                <Text strong>Ghi chú: </Text>
                {order.note}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Tiền hàng: </Text>({formatUnit.moneyTQ(order.commodity_money)}){' '}
                {formatUnit.moneyVN(order.commodity_money * order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Phí ship nội địa: </Text>(
                {formatUnit.moneyTQ(order.china_shipping_fee)}){' '}
                {formatUnit.moneyVN(order.china_shipping_fee * order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Phí mua hàng: </Text>
                {formatUnit.moneyVN(order.purchase_fee)}
              </div>
              <div className="two-column">
                <Text strong>CK phí mua hàng: ({formatUnit.percent(order.purchase_discount)})</Text>
                <Text type="danger">
                  -{formatUnit.moneyVN((order.purchase_discount * order.purchase_fee) / 100)}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Cân nặng: </Text>
                {formatUnit.weight(order.weight)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng: </Text>
                {formatUnit.weightFee(order.weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng gốc: </Text>
                {formatUnit.weightFee(order.original_weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí vận chuyển: </Text>
                {formatUnit.moneyVN(order.shipping_fee)}
              </div>
              <div className="two-column">
                <Text strong>
                  CK phí vận chuyển: ({formatUnit.percent(order.shipping_discount)})
                </Text>
                <Text type="danger">
                  -{formatUnit.moneyVN((order.shipping_discount * order.shipping_fee) / 100)}
                </Text>
              </div>
            </div>
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Số sản phẩm: </Text>
                {formatUnit.number(order?.number_of_product)}
              </div>
              <div className="two-column">
                <Text strong>Phí đóng gói: </Text>
                {formatUnit.moneyVN(order.packing_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí kiểm đếm: </Text>
                {formatUnit.moneyVN(order.counting_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí phát sinh: </Text>
                {formatUnit.moneyVN(order.incurred_fee)}
              </div>
              <div className="two-column">
                <Text strong>Tổng đơn: </Text>
                {formatUnit.moneyVN(order.total_amount)}
              </div>
              <div className="two-column">
                <Text strong>Đã thanh toán: </Text>
                <Text type="success">{formatUnit.moneyVN(order.amount_paid || 0)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Còn nợ: </Text>
                <Text type="danger">{formatUnit.moneyVN(order.outstanding_amount)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Mã hợp đồng: </Text>
                <Paragraph copyable>{order?.contract_code}</Paragraph>
              </div>
              <div className="two-column">
                <Text strong>Mã vận đơn:</Text>
                <Paragraph copyable>{order?.bol?.bol_code}</Paragraph>
              </div>
            </div>
          </Flex>
        </Card>
        <Flex gap="var(--spacing-lg)" wrap="wrap">
          <Card
            loading={loading}
            title="Danh sách sản phẩm"
            style={{
              flex: '1 1 calc(60% - var(--spacing-lg))',
              minWidth: '500px',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <Products
              data={products}
              applicable_rate={order.applicable_rate}
              locked={locked1}
            ></Products>
          </Card>
          <Card
            loading={loading}
            title="Quản lý đơn hàng"
            style={{
              flex: '0 0 450px',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <OrderManagement data={order} locked={locked} />
          </Card>
        </Flex>
      </Flex>
    </div>
  );
};

export default OrderDetail;
