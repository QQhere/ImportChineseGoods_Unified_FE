import { Result, Button, Card, Typography, Spin, Descriptions, Space, Tag } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, LoadingOutlined, ShoppingOutlined, WalletOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentApi } from '@customer/api/paymentApi';
import { isSuccess, getData as getDataFromResponse } from '@shared/utils/responseHelper';

const { Text, Title } = Typography;

function PaymentResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [status, setStatus] = useState('loading');

  const resultCode = searchParams.get('resultCode');
  const orderId = searchParams.get('orderId');
  const message = searchParams.get('message');
  const amount = searchParams.get('amount');
  const transId = searchParams.get('transId');

  const paymentType = searchParams.get('paymentType');
  const isOrderPayment = paymentType === 'order_payment';
  const isOrderDeposit = paymentType === 'order_deposit';
  const isOrderRelated = isOrderPayment || isOrderDeposit;
  const orderCode = searchParams.get('orderCode');

  useEffect(() => {
    const checkPaymentStatus = async () => {
      if (!orderId) {
        setStatus('failed');
        setLoading(false);
        return;
      }

      if (resultCode === '0') {
        setStatus('success');
        setPaymentData({
          orderId,
          amount: parseInt(amount) || 0,
          transId,
          message: message || 'Thanh toán thành công',
        });
        setLoading(false);
        return;
      }

      if (resultCode && resultCode !== '0') {
        setStatus('failed');
        setPaymentData({
          orderId,
          amount: parseInt(amount) || 0,
          message: message || 'Thanh toán thất bại',
          resultCode,
        });
        setLoading(false);
        return;
      }

      try {
        const response = await paymentApi.checkMomoStatus(orderId);

        if (isSuccess(response)) {
          const data = getDataFromResponse(response);
          if (data?.status === 'success') {
            setStatus('success');
            setPaymentData(data);
          } else {
            setStatus('failed');
            setPaymentData(data);
          }
        } else {
          setStatus('failed');
        }
      } catch (error) {
        setStatus('failed');
      } finally {
        setLoading(false);
      }
    };

    checkPaymentStatus();
  }, [orderId, resultCode, amount, message, transId]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <Card style={{ textAlign: 'center', padding: 40 }}>
          <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
          <Title level={4} style={{ marginTop: 24 }}>
            Đang xác nhận thanh toán...
          </Title>
          <Text type="secondary">Vui lòng đợi trong giây lát</Text>
        </Card>
      </div>
    );
  }

  const getSuccessTitle = () => {
    if (isOrderDeposit) return 'Đặt cọc đơn hàng thành công!';
    if (isOrderPayment) return 'Thanh toán đơn hàng thành công!';
    return 'Nạp tiền thành công!';
  };

  const getSuccessSubtitle = () => {
    if (isOrderDeposit) return `Đơn hàng ${orderCode || ''} đã được đặt cọc`;
    if (isOrderPayment) return `Đơn hàng ${orderCode || ''} đã được thanh toán`;
    return `Mã giao dịch: ${paymentData?.orderId || orderId}`;
  };

  const getTransactionTypeTag = () => {
    if (isOrderDeposit) return <Tag icon={<ShoppingOutlined />} color="orange">Đặt cọc đơn hàng</Tag>;
    if (isOrderPayment) return <Tag icon={<ShoppingOutlined />} color="blue">Thanh toán đơn hàng</Tag>;
    return <Tag icon={<WalletOutlined />} color="green">Nạp tiền vào ví</Tag>;
  };

  if (status === 'success') {
    return (
      <div style={{ padding: '24px 0' }}>
        <Result
          status="success"
          icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
          title={getSuccessTitle()}
          subTitle={getSuccessSubtitle()}
          extra={
            isOrderRelated
              ? [
                  <Button
                    type="primary"
                    key="order"
                    icon={<ShoppingOutlined />}
                    onClick={() => navigate(`/customer/orders/${orderCode}`)}
                  >
                    Xem đơn hàng
                  </Button>,
                  <Button key="orders" onClick={() => navigate('/customer/orders')}>
                    Danh sách đơn hàng
                  </Button>,
                ]
              : [
                  <Button type="primary" key="transactions" onClick={() => navigate('/customer/transactions')}>
                    Xem lịch sử giao dịch
                  </Button>,
                  <Button key="home" onClick={() => navigate('/customer/overview')}>
                    Về trang chủ
                  </Button>,
                ]
          }
        >
          <Card style={{ maxWidth: 500, margin: '0 auto' }}>
            <Descriptions column={1} size="small">
              {isOrderRelated && orderCode && (
                <Descriptions.Item label="Mã đơn hàng">
                  <Text strong style={{ color: 'var(--customer-primary)' }}>{orderCode}</Text>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Mã giao dịch">{paymentData?.orderId || orderId}</Descriptions.Item>
              <Descriptions.Item label="Số tiền">
                <Text strong style={{ color: '#52c41a', fontSize: 18 }}>
                  {(paymentData?.amount || parseInt(amount) || 0).toLocaleString('vi-VN')}đ
                </Text>
              </Descriptions.Item>
              {(paymentData?.transId || transId) && (
                <Descriptions.Item label="Mã giao dịch Momo">{paymentData?.transId || transId}</Descriptions.Item>
              )}
              <Descriptions.Item label="Loại giao dịch">
                {getTransactionTypeTag()}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color="success">Thành công</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Result>
      </div>
    );
  }

  const getFailedTitle = () => {
    if (isOrderDeposit) return 'Đặt cọc đơn hàng thất bại';
    if (isOrderPayment) return 'Thanh toán đơn hàng thất bại';
    return 'Thanh toán thất bại';
  };

  const getFailedButtons = () => {
    if (isOrderRelated && orderCode) {
      return [
        <Button
          type="primary"
          key="retry"
          onClick={() => navigate(`/customer/orders/${orderCode}/deposit`)}
        >
          Thử lại
        </Button>,
        <Button key="order" onClick={() => navigate(`/customer/orders/${orderCode}`)}>
          Xem đơn hàng
        </Button>,
        <Button key="orders" onClick={() => navigate('/customer/orders')}>
          Danh sách đơn hàng
        </Button>,
      ];
    }
    return [
      <Button type="primary" key="retry" onClick={() => navigate('/customer/deposits')}>
        Thử lại
      </Button>,
      <Button key="home" onClick={() => navigate('/customer/overview')}>
        Về trang chủ
      </Button>,
    ];
  };

  return (
    <div style={{ padding: '24px 0' }}>
      <Result
        status="error"
        icon={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
        title={getFailedTitle()}
        subTitle={paymentData?.message || message || 'Giao dịch không thành công. Vui lòng thử lại.'}
        extra={getFailedButtons()}
      >
        {paymentData?.orderId && (
          <Card style={{ maxWidth: 500, margin: '0 auto' }}>
            <Descriptions column={1} size="small">
              {isOrderRelated && orderCode && (
                <Descriptions.Item label="Mã đơn hàng">{orderCode}</Descriptions.Item>
              )}
              <Descriptions.Item label="Mã giao dịch">{paymentData?.orderId || orderId}</Descriptions.Item>
              {paymentData?.resultCode && (
                <Descriptions.Item label="Mã lỗi">{paymentData.resultCode}</Descriptions.Item>
              )}
              <Descriptions.Item label="Trạng thái">
                <Tag color="error">Thất bại</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Result>
    </div>
  );
}

export default PaymentResult;
