import { Result, Button, Card, Typography, Spin, Descriptions, Space, Tag } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, LoadingOutlined, ShoppingOutlined, WalletOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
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
        // Backend đã xử lý cập nhật trạng thái trước khi redirect về đây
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
          minHeight: '70vh',
          padding: '24px',
        }}
      >
        <Card
          style={{
            textAlign: 'center',
            padding: '48px 64px',
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          }}
        >
          <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: 'var(--customer-primary)' }} spin />} />
          <Title level={4} style={{ marginTop: 24, marginBottom: 8 }}>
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '70vh',
          padding: '24px',
        }}
      >
        <Card
          style={{
            maxWidth: 600,
            width: '100%',
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          }}
          styles={{ body: { padding: '32px 24px' } }}
        >
          <Result
            status="success"
            icon={
              <div style={{ textAlign: 'center' }}>
                <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 72 }} />
                <div style={{ marginTop: 16 }}>
                  <Text strong style={{ fontSize: 32, color: '#52c41a' }}>
                    {(paymentData?.amount || parseInt(amount) || 0).toLocaleString('vi-VN')}đ
                  </Text>
                </div>
              </div>
            }
            title={<span style={{ fontSize: 24 }}>{getSuccessTitle()}</span>}
            subTitle={<span style={{ fontSize: 16 }}>{getSuccessSubtitle()}</span>}
            extra={
              <Space wrap style={{ justifyContent: 'center' }}>
                {isOrderRelated ? (
                  <>
                    <Button
                      type="primary"
                      size="large"
                      icon={<ShoppingOutlined />}
                      onClick={() => navigate(`/customer/orders/${orderCode}`)}
                    >
                      Xem đơn hàng
                    </Button>
                    <Button size="large" onClick={() => navigate('/customer/orders')}>
                      Danh sách đơn hàng
                    </Button>
                  </>
                ) : (
                  <>
                    <Button type="primary" size="large" onClick={() => navigate('/customer/transactions')}>
                      Xem lịch sử giao dịch
                    </Button>
                    <Button size="large" onClick={() => navigate('/customer/overview')}>
                      Về trang chủ
                    </Button>
                  </>
                )}
              </Space>
            }
          />
          <Card
            style={{
              background: '#f6ffed',
              border: '1px solid #b7eb8f',
              borderRadius: 8,
              marginTop: 16,
            }}
            styles={{ body: { padding: '16px 24px' } }}
          >
            <Descriptions column={1} size="small" labelStyle={{ fontWeight: 500, color: '#666' }}>
              {isOrderRelated && orderCode && (
                <Descriptions.Item label="Mã đơn hàng">
                  <Text strong style={{ color: 'var(--customer-primary)' }}>{orderCode}</Text>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Mã giao dịch">{paymentData?.orderId || orderId}</Descriptions.Item>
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
        </Card>
      </div>
    );
  }

  const getFailedTitle = () => {
    if (isOrderDeposit) return 'Đặt cọc đơn hàng thất bại';
    if (isOrderPayment) return 'Thanh toán đơn hàng thất bại';
    return 'Thanh toán thất bại';
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        padding: '24px',
      }}
    >
      <Card
        style={{
          maxWidth: 600,
          width: '100%',
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}
        styles={{ body: { padding: '32px 24px' } }}
      >
        <Result
          status="error"
          icon={<CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 72 }} />}
          title={<span style={{ fontSize: 24 }}>{getFailedTitle()}</span>}
          subTitle={
            <span style={{ fontSize: 16 }}>
              {paymentData?.message || message || 'Giao dịch không thành công. Vui lòng thử lại.'}
            </span>
          }
          extra={
            <Space wrap style={{ justifyContent: 'center' }}>
              {isOrderRelated && orderCode ? (
                <>
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => navigate(`/customer/orders/${orderCode}/deposit`)}
                  >
                    Thử lại
                  </Button>
                  <Button size="large" onClick={() => navigate(`/customer/orders/${orderCode}`)}>
                    Xem đơn hàng
                  </Button>
                  <Button size="large" onClick={() => navigate('/customer/orders')}>
                    Danh sách đơn hàng
                  </Button>
                </>
              ) : (
                <>
                  <Button type="primary" size="large" onClick={() => navigate('/customer/deposits')}>
                    Thử lại
                  </Button>
                  <Button size="large" onClick={() => navigate('/customer/overview')}>
                    Về trang chủ
                  </Button>
                </>
              )}
            </Space>
          }
        />
        {paymentData?.orderId && (
          <Card
            style={{
              background: '#fff2f0',
              border: '1px solid #ffccc7',
              borderRadius: 8,
              marginTop: 16,
            }}
            styles={{ body: { padding: '16px 24px' } }}
          >
            <Descriptions column={1} size="small" labelStyle={{ fontWeight: 500, color: '#666' }}>
              {isOrderRelated && orderCode && (
                <Descriptions.Item label="Mã đơn hàng">{orderCode}</Descriptions.Item>
              )}
              <Descriptions.Item label="Mã giao dịch">{paymentData?.orderId || orderId}</Descriptions.Item>
              {paymentData?.resultCode && (
                <Descriptions.Item label="Mã lỗi">
                  <Text type="danger">{paymentData.resultCode}</Text>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Trạng thái">
                <Tag color="error">Thất bại</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Card>
    </div>
  );
}

export default PaymentResult;
