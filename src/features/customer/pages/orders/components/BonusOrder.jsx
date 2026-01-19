import { Button, Divider, Flex, Modal, Timeline, Typography, Radio, Space } from 'antd';
import { WalletOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
const { Text } = Typography;

import { useParams, useLocation, useNavigate } from 'react-router-dom';
import formatDate from '@shared/utils/formatDate';

import statusTagMapping from '@shared/components/ui/Tag';
import { formatUnit } from '@shared/utils/formatUnit';
import { getData } from '@customer/api/getDataApi';
import { transactionApi } from '@customer/api/transactionApi';
import { getData as getDataFromResponse, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

function BonusOrder({ data }) {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const location = useLocation();
  const [histories, setHistories] = useState([]);
  const [user, setUser] = useState({});
  const [isDeposited, setIsDeposited] = useState(data?.status === 'waiting_deposit');
  const [paymentMethod, setPaymentMethod] = useState('balance');
  const [loading, setLoading] = useState(false);
  const { order_id } = useParams();

  const isVisible = !location.pathname.endsWith('/deposit');

  useEffect(() => {
    const fetchUser = async () => {
      const response = await getData.orderDepositData();
      if (isSuccess(response)) {
        const data = getDataFromResponse(response);
        setUser(data?.customer || {});
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    setHistories(
      data.histories?.map((history) => {
        const StatusTag = statusTagMapping[history?.status];
        return {
          key: history.id,
          label: `${formatDate(history.create_at)} ${history?.employee ? `by ${history.employee.name}` : ''}`,
          children: StatusTag ? <StatusTag /> : history?.status,
        };
      })
    );
    setIsDeposited(data?.status === 'waiting_deposit');
  }, [data, data.histories]);

  const handleDeposit = async () => {
    setLoading(true);
    try {
      const response = await transactionApi.depositOrder(value, order_id, paymentMethod);
      if (isSuccess(response)) {
        const responseData = getDataFromResponse(response);

        // Nếu thanh toán qua Momo, redirect đến trang thanh toán
        if (responseData?.paymentMethod === 'e_wallet' && responseData?.payUrl) {
          notification.info({
            message: 'Chuyển hướng thanh toán',
            description: 'Đang chuyển đến trang thanh toán MoMo...',
          });
          window.location.href = responseData.payUrl;
          return;
        }

        // Thanh toán qua số dư ví thành công
        notification.success({
          message: 'Đặt cọc thành công',
          description: 'Đơn hàng của bạn đã được đặt cọc.',
        });
        setIsDeposited(false);
        setTimeout(() => navigate(`/customer/orders/${order_id}`), 1000);
      } else {
        notification.error({
          message: 'Lỗi khi đặt cọc',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const value = Math.round(
    (data.commodity_money * data.applicable_rate * user.deposit_rate) / 100 - data.amount_paid
  );
  const isBalance = user.balance >= value;

  return isVisible ? (
    <Flex vertical>
      <div>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Lịch sử đơn hàng</h2>
        <Timeline mode="right" items={histories} style={{ width: '100%' }} />
      </div>

      {isDeposited && (
        <Button
          color="primary"
          variant="solid"
          onClick={() => navigate(`/customer/orders/${order_id}/deposit`)}
        >
          Đặt cọc
        </Button>
      )}
    </Flex>
  ) : (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Chi tiết đặt cọc</h2>
      <Flex vertical gap="small">
        <p className="two-column">
          <Text strong>Tỷ giá: </Text>
          {formatUnit.moneyVN(data.applicable_rate)}
        </p>
        <p className="two-column">
          <Text strong>Kho nhận hàng: </Text>
          {data.warehouse?.name}
        </p>
        <p className="two-column">
          <Text strong>Tổng đơn: </Text>
          {formatUnit.moneyVN(data.total_amount)}
        </p>
        <p className="two-column">
          <Text strong>Tiền hàng: </Text>({formatUnit.moneyTQ(data.commodity_money)}){' '}
          {formatUnit.moneyVN(data.commodity_money * data.applicable_rate)}
        </p>
        <p className="two-column">
          <Text strong>Đã thanh toán: </Text>
          <Text type="success">{formatUnit.moneyVN(data.amount_paid || 0)}</Text>
        </p>

        <Divider />
        <h3 className="two-column">
          <Text strong>Số tiền đặt cọc: ({formatUnit.percent(user.deposit_rate)}) </Text>
          <Text type="danger">{formatUnit.moneyVN(value)}</Text>
        </h3>

        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>
            Phương thức thanh toán:
          </Text>
          <Radio.Group
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            style={{ width: '100%' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Radio value="balance" disabled={!isBalance}>
                <Space>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 22,
                      height: 22,
                      backgroundColor: '#fff',
                      border: '1px solid #d9d9d9',
                      borderRadius: 4,
                      color: '#1890ff',
                      fontSize: 14,
                    }}
                  >
                    <WalletOutlined />
                  </span>
                  <span>Số dư ví ({formatUnit.moneyVN(user.balance || 0)})</span>
                  {!isBalance && <Text type="danger">(Không đủ số dư)</Text>}
                </Space>
              </Radio>
              <Radio value="e_wallet">
                <Space>
                  <img
                    src="https://developers.momo.vn/v3/assets/images/square-8c08a00f550e40a2efafea4a005b1232.png"
                    alt="MoMo"
                    style={{
                      width: 24,
                      height: 24,
                      objectFit: 'contain',
                      borderRadius: 4,
                    }}
                  />
                  <span>Thanh toán bằng MoMo</span>
                </Space>
              </Radio>
            </Space>
          </Radio.Group>
        </div>

        <Button
          type="primary"
          block
          loading={loading}
          disabled={paymentMethod === 'balance' && !isBalance}
          onClick={() => {
            Modal.confirm({
              title: `Xác nhận đặt cọc đơn hàng ${data.id}`,
              content: (
                <div>
                  <p>Số tiền: {formatUnit.moneyVN(value)}</p>
                  <p>
                    Phương thức: {paymentMethod === 'balance' ? 'Số dư ví' : 'MoMo'}
                  </p>
                </div>
              ),
              okText: 'Xác nhận',
              cancelText: 'Đóng',
              onOk: () => handleDeposit(),
            });
          }}
        >
          {paymentMethod === 'e_wallet' ? 'Thanh toán qua MoMo' : 'Đặt cọc'}
        </Button>
      </Flex>
    </div>
  );
}

export default BonusOrder;
