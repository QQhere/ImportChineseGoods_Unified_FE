import { getData } from '@customer/api/getDataApi';
import { paymentApi } from '@customer/api/paymentApi';
import { AuthContext } from '@shared/contexts/authcontext';
import {
  Typography,
  Breadcrumb,
  Card,
  Divider,
  QRCode,
  Flex,
  Tabs,
  InputNumber,
  Button,
  Space,
  Alert,
} from 'antd';
import { WalletOutlined, BankOutlined, DollarOutlined } from '@ant-design/icons';
import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getData as getDataFromResponse, isSuccess, getMessage } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Text, Title } = Typography;

function Deposits() {
  const { auth } = useContext(AuthContext);
  const { notification } = useNotification();
  const [data, setData] = useState([]);
  const [momoAmount, setMomoAmount] = useState(50000);
  const [momoLoading, setMomoLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('bank');

  useEffect(() => {
    const fetchData = async () => {
      const response = await getData.depositData();
      if (isSuccess(response)) {
        const responseData = getDataFromResponse(response);
        setData(responseData || []);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchData();
  }, []);

  let hotline, bank, bank_account, bank_owner;
  data.forEach((item) => {
    if (item.type === 'hotline') {
      hotline = item.value;
    } else if (item.type === 'bank') {
      bank = item.value;
    } else if (item.type === 'bank_account') {
      bank_account = item.value;
    } else if (item.type === 'bank_owner') {
      bank_owner = item.value;
    }
  });

  const handleMomoPayment = async () => {
    if (momoAmount < 10000) {
      notification.warning({
        message: 'Số tiền không hợp lệ',
        description: 'Số tiền nạp tối thiểu là 10,000đ',
      });
      return;
    }

    if (momoAmount > 50000000) {
      notification.warning({
        message: 'Số tiền không hợp lệ',
        description: 'Số tiền nạp tối đa là 50,000,000đ',
      });
      return;
    }

    setMomoLoading(true);
    try {
      const response = await paymentApi.createMomoPayment(momoAmount, 'deposit');

      if (isSuccess(response)) {
        const responseData = getDataFromResponse(response);

        if (responseData?.payUrl) {
          notification.success({
            message: 'Tạo yêu cầu thanh toán thành công',
            description: 'Đang chuyển hướng đến Momo...',
          });
          window.location.href = responseData.payUrl;
        } else {
          notification.error({
            message: 'Lỗi thanh toán',
            description: 'Không nhận được link thanh toán từ Momo',
          });
        }
      } else {
        notification.error({
          message: 'Tạo yêu cầu thanh toán thất bại',
          description: getMessage(response) || 'Vui lòng thử lại sau.',
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi thanh toán',
        description: error?.message || 'Lỗi kết nối đến server',
      });
    } finally {
      setMomoLoading(false);
    }
  };

  const quickAmounts = [50000, 100000, 200000, 500000, 1000000, 2000000];

  const tabItems = [
    {
      key: 'bank',
      label: (
        <span>
          <BankOutlined /> Chuyển khoản
        </span>
      ),
      children: (
        <Flex vertical className="detailBox" gap="middle">
          <Title level={4}>Thông tin chuyển khoản ngân hàng</Title>
          <Card>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Text>
                Ngân hàng: <Text strong>{bank}</Text>
              </Text>
              <Text>
                Số tài khoản: <Text strong copyable>{bank_account}</Text>
              </Text>
              <Text>
                Chủ tài khoản: <Text strong>{bank_owner}</Text>
              </Text>
              <Divider style={{ margin: '12px 0' }} />
              <Text>
                Nội dung chuyển khoản: <Text keyboard copyable>KHACH HANG {auth.user?.id} NAP TIEN</Text>
              </Text>
            </Space>
          </Card>

          <Card>
            <Flex vertical align="center" gap="middle">
              <Text type="secondary">Quét mã QR để chuyển khoản nhanh</Text>
              <QRCode value={`${bank_account || '-'}`} size={180} />
            </Flex>
          </Card>

          <Alert
            message="Lưu ý"
            description={
              <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Sau khi chuyển tiền thành công, tiền sẽ được nạp vào ví trong vòng 24h</li>
                <li>Vui lòng ghi đúng nội dung chuyển khoản để được xử lý nhanh hơn</li>
                <li>
                  Hotline hỗ trợ: <Text strong>{hotline}</Text>
                </li>
              </ul>
            }
            type="info"
            showIcon
          />
        </Flex>
      ),
    },
    {
      key: 'momo',
      label: (
        <span>
          <WalletOutlined style={{ color: '#A50064' }} /> Ví Momo
        </span>
      ),
      children: (
        <Flex vertical className="detailBox" gap="middle">
          <Title level={4}>Nạp tiền qua Ví Momo</Title>

          <Card>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  Nhập số tiền muốn nạp:
                </Text>
                <InputNumber
                  value={momoAmount}
                  onChange={(value) => setMomoAmount(value)}
                  min={10000}
                  max={50000000}
                  step={10000}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  addonAfter="đ"
                  style={{ width: '100%' }}
                  size="large"
                />
              </div>

              <div>
                <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                  Chọn nhanh:
                </Text>
                <Space wrap>
                  {quickAmounts.map((amount) => (
                    <Button
                      key={amount}
                      type={momoAmount === amount ? 'primary' : 'default'}
                      onClick={() => setMomoAmount(amount)}
                      size="small"
                    >
                      {amount.toLocaleString('vi-VN')}đ
                    </Button>
                  ))}
                </Space>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <Flex justify="space-between" align="center">
                <Text>Số tiền thanh toán:</Text>
                <Text strong style={{ fontSize: 20, color: '#A50064' }}>
                  {momoAmount?.toLocaleString('vi-VN')}đ
                </Text>
              </Flex>

              <Button
                type="primary"
                size="large"
                block
                loading={momoLoading}
                onClick={handleMomoPayment}
                icon={<DollarOutlined />}
                style={{
                  background: '#A50064',
                  borderColor: '#A50064',
                  height: 48,
                }}
              >
                Thanh toán với Momo
              </Button>
            </Space>
          </Card>

          <Alert
            message="Hướng dẫn thanh toán Momo"
            description={
              <ol style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Nhập số tiền muốn nạp vào ví</li>
                <li>Nhấn "Thanh toán với Momo"</li>
                <li>Bạn sẽ được chuyển đến trang thanh toán Momo</li>
                <li>Quét mã QR hoặc đăng nhập ví Momo để thanh toán</li>
                <li>Sau khi thanh toán thành công, tiền sẽ được cộng vào ví ngay lập tức</li>
              </ol>
            }
            type="info"
            showIcon
          />

          <Alert
            message="Lưu ý môi trường Sandbox"
            description="Hệ thống đang sử dụng Momo Sandbox để test. Thanh toán sẽ không trừ tiền thật."
            type="warning"
            showIcon
          />
        </Flex>
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: 'Nạp tiền',
          },
        ]}
      />
      <Divider />

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} size="large" />
    </div>
  );
}

export default Deposits;
