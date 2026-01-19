import { getData } from '@customer/api/getDataApi';
import { transactionApi } from '@customer/api/transactionApi';
import { BANK_OPTIONS } from '@shared/constants/bankOption';
import { formatUnit } from '@shared/utils/formatUnit';
import { getData as getDataFromResponse, isSuccess } from '@shared/utils/responseHelper';
import {
  Breadcrumb,
  Button,
  Typography,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Card,
  Row,
  Col,
  Statistic,
  Alert,
} from 'antd';
import { WalletOutlined, BankOutlined, DollarOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TransactionHistory from './components/TransactionHistory';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

function Withdraws() {
  const [form] = Form.useForm();
  const { notification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchBalance = async () => {
      const res = await getData.orderDepositData();
      if (isSuccess(res)) {
        const data = getDataFromResponse(res);
        setBalance(data?.customer?.balance || 0);
      }
    };
    fetchBalance();
  }, []);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      const query = {
        category: ['withdraw'],
      };
      const res = await transactionApi.queryTransaction(query, page, pageSize);
      if (isSuccess(res)) {
        const data = getDataFromResponse(res);
        setTransactions(data?.transactions?.rows || []);
        setTotal(data?.transactions?.count || 0);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: res?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    fetchTransactions();
  }, [balance, page, pageSize]);

  const handleSubmit = async (values) => {
    if (values.value > balance) {
      notification.error({ message: 'Số dư không đủ!' });
      return;
    }

    setLoading(true);
    try {
      const res = await transactionApi.withdraw(values);
      if (isSuccess(res)) {
        const data = getDataFromResponse(res);
        setBalance(data?.transaction?.balance_after || 0);
        notification.success({
          message: 'Rút tiền thành công!',
          description:
            res?.message || 'Yêu cầu rút tiền của bạn đã được gửi đi, vui lòng chờ xác nhận!',
        });
        form.resetFields();
      } else {
        const errorData = getDataFromResponse(res);
        let errorDescription = res?.message || 'Có lỗi xảy ra, vui lòng thử lại sau!';

        if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          errorDescription = errorData.errors.map((err) => err.message).join('\n');
        }

        notification.error({
          message: 'Rút tiền thất bại!',
          description: errorDescription,
        });
      }
    } catch (error) {
      notification.error({
        message: 'Rút tiền thất bại!',
        description: 'Có lỗi xảy ra, vui lòng thử lại sau!',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage, newPageSize) => {
    setPage(newPage);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };

  const handlePageSizeChange = (value) => {
    setPageSize(Number(value));
    setPage(1);
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
          },
          {
            title: 'Rút tiền',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <WalletOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Yêu cầu rút tiền
      </Title>

      <Card
        style={{
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: 'none',
          marginBottom: 'var(--spacing-xl)',
        }}
        styles={{
          body: {
            padding: 'var(--spacing-xl)',
          },
        }}
      >
        <Statistic
          title={
            <Text
              style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)' }}
            >
              Số dư hiện tại
            </Text>
          }
          value={balance}
          formatter={(value) => formatUnit.moneyVN(value)}
          valueStyle={{
            fontSize: 'var(--font-size-3xl)',
            color: 'var(--customer-primary)',
            fontWeight: 'var(--font-weight-bold)',
          }}
          prefix={<DollarOutlined />}
        />
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <BankOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Thông tin rút tiền
              </span>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
              height: '100%',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-xl)',
              },
            }}
          >
            <Form
              form={form}
              onFinish={handleSubmit}
              layout="vertical"
              size="large"
              requiredMark="optional"
            >
              <Form.Item
                label="Ngân hàng"
                name="bank"
                rules={[{ required: true, message: 'Hãy chọn ngân hàng!' }]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Select
                  showSearch
                  placeholder="Chọn ngân hàng"
                  optionFilterProp="label"
                  options={BANK_OPTIONS}
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Số tài khoản"
                name="bank_account"
                rules={[
                  { required: true, message: 'Hãy nhập số tài khoản!' },
                  {
                    pattern: /^[0-9]{6,20}$/,
                    message: 'Số tài khoản phải là số, từ 6 đến 20 chữ số!',
                  },
                ]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <Input
                  placeholder="Nhập số tài khoản"
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Form.Item
                label="Tên chủ sở hữu"
                name="bank_owner"
                rules={[
                  { required: true, message: 'Hãy điền tên chủ sở hữu!' },
                  {
                    pattern: /^[a-zA-ZÀ-ỹ\s]+$/,
                    message: 'Tên chỉ được chứa chữ cái và khoảng trắng!',
                  },
                ]}
                style={{ marginBottom: 'var(--spacing-base)' }}
                tooltip="Nhập chính xác tên trên thẻ ngân hàng"
              >
                <Input placeholder="NGUYEN VAN A" style={{ borderRadius: 'var(--radius-md)' }} />
              </Form.Item>

              <Form.Item
                label="Số tiền"
                name="value"
                rules={[
                  { required: true, message: 'Hãy nhập số tiền muốn rút!' },
                  { type: 'integer', min: 1, message: 'Số tiền cần rút là số nguyên lớn hơn 0!' },
                ]}
                style={{ marginBottom: 'var(--spacing-base)' }}
              >
                <InputNumber
                  style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                  suffix="VNĐ"
                  placeholder="Nhập số tiền"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/,/g, '')}
                />
              </Form.Item>

              <Form.Item
                label="Ghi chú"
                name="note"
                rules={[
                  {
                    max: 200,
                    message: 'Ghi chú không được vượt quá 200 ký tự!',
                  },
                ]}
                style={{ marginBottom: 'var(--spacing-xl)' }}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Ghi chú (tùy chọn)"
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </Form.Item>

              <Alert
                message="Lưu ý"
                description="Tiền sẽ được chuyển về tài khoản trong vòng 24h kể từ khi được duyệt"
                type="warning"
                showIcon
                style={{ marginBottom: 'var(--spacing-xl)', borderRadius: 'var(--radius-md)' }}
              />

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{
                    height: 'var(--button-height-lg)',
                    fontSize: 'var(--font-size-base)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 'var(--font-weight-medium)',
                  }}
                >
                  Gửi yêu cầu rút tiền
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Lịch sử rút tiền"
            extra={
              <Select
                value={pageSize.toString()}
                style={{
                  width: 120,
                  borderRadius: 'var(--radius-md)',
                }}
                size="small"
                onChange={handlePageSizeChange}
                options={[
                  { value: '10', label: '10 / trang' },
                  { value: '20', label: '20 / trang' },
                  { value: '50', label: '50 / trang' },
                ]}
              />
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
              height: '100%',
            }}
            styles={{
              header: {
                borderBottom: `2px solid var(--customer-primary-lighter)`,
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 0,
              },
            }}
          >
            <TransactionHistory
              data={transactions}
              total={total}
              loading={loading}
              page={page}
              pageSize={pageSize}
              onPageChange={handlePageChange}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Withdraws;
