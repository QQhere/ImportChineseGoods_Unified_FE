import {
  Breadcrumb,
  Flex,
  Typography,
  Card,
  Row,
  Col,
  Descriptions,
  Tag,
  Select,
  Button,
  Spin,
  Space,
  Modal,
  Form,
  Input,
  Upload,
  Table,
  InputNumber,
  Radio,
} from 'antd';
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
  WarningOutlined,
  PlusOutlined,
  HistoryOutlined,
  RollbackOutlined,
  WalletOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
const { Text, Title } = Typography;
const { TextArea } = Input;

import { Link, useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '@customer/api/orderApi';
import { complaintApi } from '@customer/api/complaintApi';
import { warehouseApi } from '@shared/api/warehouseApi';
import { paymentApi } from '@customer/api/paymentApi';
import { formatUnit } from '@shared/utils/formatUnit';
import formatDate from '@shared/utils/formatDate';
import Products from '../components/Products';
import BonusOrder from '../components/BonusOrder';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import uploadImageToCloudinary from '@shared/utils/uploadImage';
import { sanitizeInput } from '@shared/utils/sanitize';
import { COMPLAINT_OPTIONS, APP_RESOURCE } from '@shared/constants/AppResource';
import statusTagMapping from '@shared/components/ui/Tag';
import { useNotification } from '@shared/hooks/useNotification';

function OrderDetail() {
  const { order_id } = useParams();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [order, setOrder] = useState({});
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [updatingWarehouse, setUpdatingWarehouse] = useState(false);
  const [isEditingWarehouse, setIsEditingWarehouse] = useState(false);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [complaintLoading, setComplaintLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [complaintForm] = Form.useForm();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [orderReturns, setOrderReturns] = useState([]);
  const [loadingReturns, setLoadingReturns] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('balance');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [depositMethod, setDepositMethod] = useState('balance');
  const [depositInfo, setDepositInfo] = useState(null);
  const [depositLoading, setDepositLoading] = useState(false);
  const [loadingDepositInfo, setLoadingDepositInfo] = useState(false);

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

  useEffect(() => {
    const fetchPaymentHistory = async () => {
      if (!order_id) return;
      setLoadingPayments(true);
      try {
        const response = await orderApi.getPaymentHistory(order_id);
        if (isSuccess(response)) {
          const data = getData(response);
          setPaymentHistory(data?.transactions || []);
        }
      } catch (error) {
        console.error('Error fetching payment history:', error);
      } finally {
        setLoadingPayments(false);
      }
    };
    fetchPaymentHistory();
  }, [order_id]);

  useEffect(() => {
    const fetchOrderReturns = async () => {
      if (!order_id) return;
      setLoadingReturns(true);
      try {
        const response = await orderApi.getOrderReturns(order_id);
        if (isSuccess(response)) {
          const data = getData(response);
          const filtered = (data?.returns || []).filter((r) => r.order_id === order_id);
          setOrderReturns(filtered);
        }
      } catch (error) {
        console.error('Error fetching order returns:', error);
      } finally {
        setLoadingReturns(false);
      }
    };
    fetchOrderReturns();
  }, [order_id]);

  useEffect(() => {
    const fetchComplaints = async () => {
      if (!order_id) return;
      setComplaintsLoading(true);
      try {
        const response = await complaintApi.getComplaintsByOrderId(order_id);
        if (isSuccess(response)) {
          const data = getData(response);
          setComplaints(data?.complaints || []);
        }
      } catch (error) {
        console.error('Error fetching complaints:', error);
      } finally {
        setComplaintsLoading(false);
      }
    };
    fetchComplaints();
  }, [order_id]);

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

  const handleSubmitComplaint = async (values) => {
    setComplaintLoading(true);
    let imageUrl = null;

    if (fileList.length > 0) {
      try {
        const image = await uploadImageToCloudinary(fileList[0]);
        if (image.url) {
          imageUrl = image.url;
        }
      } catch (error) {
        notification.error({
          message: 'Có lỗi khi upload ảnh!',
          description: error.message || 'Đã xảy ra lỗi khi upload ảnh.',
        });
        setComplaintLoading(false);
        return;
      }
    }

    try {
      const sanitizedData = {
        type: sanitizeInput(values.type),
        order_id: order_id,
        consignment_id: null,
        description: sanitizeInput(values.description),
        image_url: imageUrl,
      };

      const res = await complaintApi.create(sanitizedData);

      if (res.status === 200) {
        notification.success({
          message: 'Tạo khiếu nại thành công',
          description: 'Chúng tôi sẽ xử lý khiếu nại của bạn trong thời gian sớm nhất.',
        });
        setComplaintModalOpen(false);
        setFileList([]);
        complaintForm.resetFields();
      } else {
        notification.error({
          message: 'Có lỗi xảy ra khi tạo khiếu nại!',
          description: res?.EM || res?.RM || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.',
      });
    } finally {
      setComplaintLoading(false);
    }
  };

  const openPaymentModal = () => {
    setPaymentAmount(order.outstanding_amount || 0);
    setPaymentMethod('balance');
    setPaymentModalOpen(true);
  };

  const openDepositModal = async () => {
    setLoadingDepositInfo(true);
    setDepositModalOpen(true);
    try {
      const response = await orderApi.getDepositInfo(order.id);
      if (isSuccess(response)) {
        const data = getData(response);
        setDepositInfo(data);
      } else {
        notification.error({
          message: 'Lỗi',
          description: response?.message || 'Không thể lấy thông tin đặt cọc.',
        });
        setDepositModalOpen(false);
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Đã xảy ra lỗi khi lấy thông tin đặt cọc.',
      });
      setDepositModalOpen(false);
    } finally {
      setLoadingDepositInfo(false);
    }
  };

  const handleDeposit = async () => {
    if (!depositInfo) return;

    const depositAmount = depositInfo.remainingDeposit;

    if (depositAmount <= 0) {
      notification.info({
        message: 'Đơn hàng đã đủ cọc',
        description: 'Không cần đặt cọc thêm.',
      });
      setDepositModalOpen(false);
      return;
    }

    setDepositLoading(true);

    try {
      if (depositMethod === 'momo') {
        if (depositAmount < 10000) {
          notification.error({
            message: 'Số tiền tối thiểu',
            description: 'Thanh toán qua Momo yêu cầu tối thiểu 10,000đ.',
          });
          setDepositLoading(false);
          return;
        }

        const response = await paymentApi.createMomoPayment(
          depositAmount,
          'order_deposit',
          order.id,
          `Đặt cọc đơn hàng ${order.id}`
        );

        if (isSuccess(response)) {
          const responseData = getData(response);
          if (responseData?.payUrl) {
            window.location.href = responseData.payUrl;
          } else {
            notification.error({
              message: 'Lỗi thanh toán',
              description: 'Không nhận được link thanh toán từ Momo.',
            });
          }
        } else {
          notification.error({
            message: 'Lỗi thanh toán',
            description: response?.message || 'Không thể tạo yêu cầu thanh toán Momo.',
          });
        }
      } else {
        if (!depositInfo.canDepositFromBalance) {
          notification.error({
            message: 'Số dư không đủ',
            description: 'Số dư ví không đủ để đặt cọc. Vui lòng nạp thêm tiền hoặc chọn thanh toán qua Momo.',
          });
          setDepositLoading(false);
          return;
        }

        const response = await orderApi.depositFromBalance(order.id, depositAmount);

        if (isSuccess(response)) {
          notification.success({
            message: 'Đặt cọc thành công',
            description: `Đã đặt cọc ${formatUnit.moneyVN(depositAmount)} cho đơn hàng.`,
          });
          setDepositModalOpen(false);
          setTimeout(() => {
            navigate(0);
          }, 1000);
        } else {
          notification.error({
            message: 'Đặt cọc thất bại',
            description: response?.message || 'Không thể đặt cọc từ ví. Vui lòng kiểm tra số dư.',
          });
        }
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: error.message || 'Đã xảy ra lỗi khi đặt cọc.',
      });
    } finally {
      setDepositLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!paymentAmount || paymentAmount <= 0) {
      notification.error({
        message: 'Số tiền không hợp lệ',
        description: 'Vui lòng nhập số tiền thanh toán lớn hơn 0.',
      });
      return;
    }

    if (paymentAmount > order.outstanding_amount) {
      notification.error({
        message: 'Số tiền vượt quá',
        description: 'Số tiền thanh toán không được vượt quá số tiền còn nợ.',
      });
      return;
    }

    setPaymentLoading(true);

    try {
      if (paymentMethod === 'momo') {
        if (paymentAmount < 10000) {
          notification.error({
            message: 'Số tiền tối thiểu',
            description: 'Thanh toán qua Momo yêu cầu tối thiểu 10,000đ.',
          });
          setPaymentLoading(false);
          return;
        }

        const response = await paymentApi.createMomoPayment(
          paymentAmount,
          'order_payment',
          order.id,
          `Thanh toán đơn hàng ${order.id}`
        );

        if (isSuccess(response)) {
          const responseData = getData(response);
          if (responseData?.payUrl) {
            window.location.href = responseData.payUrl;
          } else {
            notification.error({
              message: 'Lỗi thanh toán',
              description: 'Không nhận được link thanh toán từ Momo.',
            });
          }
        } else {
          notification.error({
            message: 'Lỗi thanh toán',
            description: response?.message || 'Không thể tạo yêu cầu thanh toán Momo.',
          });
        }
      } else {
        const response = await orderApi.payFromBalance(order.id, paymentAmount);

        if (isSuccess(response)) {
          notification.success({
            message: 'Thanh toán thành công',
            description: `Đã thanh toán ${formatUnit.moneyVN(paymentAmount)} từ ví.`,
          });
          setPaymentModalOpen(false);
          setTimeout(() => {
            navigate(0);
          }, 1000);
        } else {
          notification.error({
            message: 'Thanh toán thất bại',
            description: response?.message || 'Không thể thanh toán từ ví. Vui lòng kiểm tra số dư.',
          });
        }
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: error.message || 'Đã xảy ra lỗi khi thanh toán.',
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  const paymentColumns = [
    {
      title: 'Thời gian',
      dataIndex: 'record_date',
      key: 'record_date',
      render: (text) => formatDate(text),
      width: 150,
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      key: 'value',
      render: (value) => (
        <Text style={{ color: 'var(--color-success)', fontWeight: 'var(--font-weight-medium)' }}>
          +{formatUnit.moneyVN(value)}
        </Text>
      ),
      width: 150,
    },
    {
      title: 'Nội dung',
      dataIndex: 'content',
      key: 'content',
    },
  ];

  const getReturnStatusTag = (status) => {
    const statusMap = {
      pending: { color: 'default', text: 'Chờ xử lý' },
      approved: { color: 'blue', text: 'Đã duyệt' },
      shipping: { color: 'orange', text: 'Đang gửi hàng' },
      received: { color: 'cyan', text: 'Đã nhận hàng' },
      inspecting: { color: 'purple', text: 'Đang kiểm tra' },
      inspection_done: { color: 'geekblue', text: 'Đã kiểm tra' },
      refunded: { color: 'green', text: 'Đã hoàn tiền' },
      completed: { color: 'green', text: 'Hoàn thành' },
      cancelled: { color: 'red', text: 'Đã hủy' },
      rejected: { color: 'red', text: 'Từ chối' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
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

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          <FileTextOutlined
            style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
          />
          Chi tiết đơn hàng #{order.id}
        </Title>
        <Button
          type="primary"
          danger
          icon={<WarningOutlined />}
          onClick={() => setComplaintModalOpen(true)}
        >
          Khiếu nại
        </Button>
      </Flex>

      <Modal
        title={
          <span>
            <WarningOutlined style={{ color: '#faad14', marginRight: 8 }} />
            Tạo khiếu nại cho đơn hàng #{order_id}
          </span>
        }
        open={complaintModalOpen}
        onCancel={() => {
          setComplaintModalOpen(false);
          setFileList([]);
          complaintForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={complaintForm}
          onFinish={handleSubmitComplaint}
          layout="vertical"
          style={{ marginTop: 16 }}
        >
          <Form.Item
            label="Loại khiếu nại"
            name="type"
            rules={[{ required: true, message: 'Hãy chọn loại khiếu nại!' }]}
          >
            <Select placeholder="Chọn loại khiếu nại" options={COMPLAINT_OPTIONS} />
          </Form.Item>

          <Form.Item
            label="Mô tả chi tiết"
            name="description"
            rules={[{ required: true, message: 'Hãy nhập mô tả khiếu nại!' }]}
          >
            <TextArea rows={4} placeholder="Mô tả chi tiết về vấn đề khiếu nại..." />
          </Form.Item>

          <Form.Item label="Hình ảnh minh chứng (tùy chọn)">
            <Upload
              listType="picture-card"
              beforeUpload={(file) => {
                setFileList([file]);
                return false;
              }}
              onRemove={() => setFileList([])}
              maxCount={1}
              fileList={fileList.map((file) => ({
                uid: file.uid || '-1',
                name: file.name,
                status: 'done',
                originFileObj: file,
              }))}
            >
              {fileList.length === 0 && (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button
                onClick={() => {
                  setComplaintModalOpen(false);
                  setFileList([]);
                  complaintForm.resetFields();
                }}
              >
                Hủy
              </Button>
              <Button type="primary" htmlType="submit" loading={complaintLoading}>
                Gửi khiếu nại
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <span>
            <CreditCardOutlined style={{ color: 'var(--customer-primary)', marginRight: 8 }} />
            Thanh toán đơn hàng #{order.id}
          </span>
        }
        open={paymentModalOpen}
        onCancel={() => setPaymentModalOpen(false)}
        footer={null}
        width={500}
      >
        <Flex vertical gap="var(--spacing-lg)" style={{ marginTop: 16 }}>
          <Card size="small" style={{ backgroundColor: 'var(--color-background-light)' }}>
            <Flex justify="space-between">
              <Text>Còn nợ:</Text>
              <Text strong style={{ color: 'var(--color-error)', fontSize: 16 }}>
                {formatUnit.moneyVN(order.outstanding_amount)}
              </Text>
            </Flex>
          </Card>

          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              Số tiền thanh toán:
            </Text>
            <InputNumber
              style={{ width: '100%' }}
              size="large"
              min={1000}
              max={order.outstanding_amount}
              value={paymentAmount}
              onChange={(value) => setPaymentAmount(value)}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              addonAfter="VNĐ"
            />
            <Flex gap="small" style={{ marginTop: 8 }}>
              <Button
                size="small"
                onClick={() => setPaymentAmount(Math.min(100000, order.outstanding_amount))}
              >
                100k
              </Button>
              <Button
                size="small"
                onClick={() => setPaymentAmount(Math.min(500000, order.outstanding_amount))}
              >
                500k
              </Button>
              <Button
                size="small"
                onClick={() => setPaymentAmount(Math.min(1000000, order.outstanding_amount))}
              >
                1M
              </Button>
              <Button size="small" type="primary" onClick={() => setPaymentAmount(order.outstanding_amount)}>
                Tất cả
              </Button>
            </Flex>
          </div>

          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              Phương thức thanh toán:
            </Text>
            <Radio.Group
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Radio.Button
                  value="balance"
                  style={{
                    width: '100%',
                    height: 'auto',
                    padding: '12px 16px',
                    borderRadius: 8,
                  }}
                >
                  <Flex align="center" gap="small">
                    <WalletOutlined style={{ fontSize: 20, color: 'var(--customer-primary)' }} />
                    <div>
                      <Text strong>Thanh toán từ ví</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Trừ tiền trực tiếp từ số dư ví của bạn
                      </Text>
                    </div>
                  </Flex>
                </Radio.Button>
                <Radio.Button
                  value="momo"
                  style={{
                    width: '100%',
                    height: 'auto',
                    padding: '12px 16px',
                    borderRadius: 8,
                  }}
                >
                  <Flex align="center" gap="small">
                    <img
                      src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png"
                      alt="Momo"
                      style={{ width: 24, height: 24 }}
                    />
                    <div>
                      <Text strong>Thanh toán qua Momo</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Chuyển hướng đến ứng dụng Momo (tối thiểu 10,000đ)
                      </Text>
                    </div>
                  </Flex>
                </Radio.Button>
              </Space>
            </Radio.Group>
          </div>

          <Flex gap="small" justify="flex-end">
            <Button onClick={() => setPaymentModalOpen(false)}>Hủy</Button>
            <Button type="primary" onClick={handlePayment} loading={paymentLoading}>
              {paymentMethod === 'momo' ? 'Thanh toán với Momo' : 'Xác nhận thanh toán'}
            </Button>
          </Flex>
        </Flex>
      </Modal>

      <Modal
        title={
          <span>
            <DollarOutlined style={{ color: '#fa8c16', marginRight: 8 }} />
            Đặt cọc đơn hàng #{order.id}
          </span>
        }
        open={depositModalOpen}
        onCancel={() => {
          setDepositModalOpen(false);
          setDepositInfo(null);
        }}
        footer={null}
        width={500}
      >
        <Spin spinning={loadingDepositInfo}>
          {depositInfo && (
            <Flex vertical gap="var(--spacing-lg)" style={{ marginTop: 16 }}>
              <Card size="small" style={{ backgroundColor: 'var(--color-background-light)' }}>
                <Flex vertical gap="small">
                  <Flex justify="space-between">
                    <Text>Tiền cọc tối thiểu:</Text>
                    <Text strong style={{ color: 'var(--customer-primary)', fontSize: 16 }}>
                      {formatUnit.moneyVN(depositInfo.minDeposit)}
                    </Text>
                  </Flex>
                  <Flex justify="space-between">
                    <Text>Đã cọc:</Text>
                    <Text style={{ color: 'var(--color-success)' }}>
                      {formatUnit.moneyVN(depositInfo.amountPaid)}
                    </Text>
                  </Flex>
                  <Flex justify="space-between">
                    <Text>Còn phải cọc:</Text>
                    <Text strong style={{ color: '#fa8c16', fontSize: 18 }}>
                      {formatUnit.moneyVN(depositInfo.remainingDeposit)}
                    </Text>
                  </Flex>
                  <Flex justify="space-between" style={{ borderTop: '1px dashed var(--color-border)', paddingTop: 8 }}>
                    <Text type="secondary">Số dư ví của bạn:</Text>
                    <Text style={{ color: depositInfo.canDepositFromBalance ? 'var(--color-success)' : 'var(--color-error)' }}>
                      {formatUnit.moneyVN(depositInfo.customerBalance)}
                    </Text>
                  </Flex>
                </Flex>
              </Card>

              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  Phương thức đặt cọc:
                </Text>
                <Radio.Group
                  value={depositMethod}
                  onChange={(e) => setDepositMethod(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Radio.Button
                      value="balance"
                      style={{
                        width: '100%',
                        height: 'auto',
                        padding: '12px 16px',
                        borderRadius: 8,
                      }}
                      disabled={!depositInfo.canDepositFromBalance}
                    >
                      <Flex align="center" gap="small">
                        <WalletOutlined style={{ fontSize: 20, color: depositInfo.canDepositFromBalance ? 'var(--customer-primary)' : '#bfbfbf' }} />
                        <div>
                          <Text strong style={{ color: depositInfo.canDepositFromBalance ? undefined : '#bfbfbf' }}>
                            Đặt cọc từ ví
                          </Text>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {depositInfo.canDepositFromBalance
                              ? 'Trừ tiền trực tiếp từ số dư ví của bạn'
                              : 'Số dư không đủ để đặt cọc'}
                          </Text>
                        </div>
                      </Flex>
                    </Radio.Button>
                    <Radio.Button
                      value="momo"
                      style={{
                        width: '100%',
                        height: 'auto',
                        padding: '12px 16px',
                        borderRadius: 8,
                      }}
                    >
                      <Flex align="center" gap="small">
                        <img
                          src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png"
                          alt="Momo"
                          style={{ width: 24, height: 24 }}
                        />
                        <div>
                          <Text strong>Đặt cọc qua Momo</Text>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            Chuyển hướng đến ứng dụng Momo (tối thiểu 10,000đ)
                          </Text>
                        </div>
                      </Flex>
                    </Radio.Button>
                  </Space>
                </Radio.Group>
              </div>

              <Flex gap="small" justify="flex-end">
                <Button onClick={() => {
                  setDepositModalOpen(false);
                  setDepositInfo(null);
                }}>
                  Hủy
                </Button>
                <Button
                  type="primary"
                  onClick={handleDeposit}
                  loading={depositLoading}
                  style={{ backgroundColor: '#fa8c16', borderColor: '#fa8c16' }}
                >
                  {depositMethod === 'momo' ? 'Đặt cọc với Momo' : 'Xác nhận đặt cọc'}
                </Button>
              </Flex>
            </Flex>
          )}
        </Spin>
      </Modal>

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
              <Descriptions.Item label="Cân nặng">
                {formatUnit.weight(order.weight)}
              </Descriptions.Item>
              <Descriptions.Item label="Tỷ giá">
                {formatUnit.moneyVN(order.applicable_rate)}
              </Descriptions.Item>

              <Descriptions.Item label="Phí cân nặng">
                {formatUnit.weightFee(order.weight_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí phát sinh">
                {formatUnit.moneyVN(order.incurred_fee)}
              </Descriptions.Item>

              <Descriptions.Item label="Phí vận chuyển">
                {formatUnit.moneyVN(order.shipping_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí ship nội địa">
                ({formatUnit.moneyTQ(order.china_shipping_fee)}){' '}
                {formatUnit.moneyVN(order.china_shipping_fee * order.applicable_rate)}
              </Descriptions.Item>

              <Descriptions.Item
                label={`CK phí VC (${formatUnit.percent(order.shipping_discount)})`}
              >
                <Text style={{ color: 'var(--color-error)' }}>
                  -{formatUnit.moneyVN((order.shipping_discount * order.shipping_fee) / 100)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Tiền hàng">
                ({formatUnit.moneyTQ(order.commodity_money)}){' '}
                {formatUnit.moneyVN(order.commodity_money * order.applicable_rate)}
              </Descriptions.Item>

              <Descriptions.Item label="Phí mua hàng">
                {formatUnit.moneyVN(order.purchase_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Kho nhận hàng">
                {order.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined
                      style={{ marginRight: 4, color: 'var(--color-success)' }}
                    />
                    {order.destinationWarehouse.name} ({order.destinationWarehouse.code})
                  </span>
                ) : (
                  order.warehouse?.name || '-'
                )}
              </Descriptions.Item>

              <Descriptions.Item
                label={`CK phí mua hàng (${formatUnit.percent(order.purchase_discount)})`}
              >
                <Text style={{ color: 'var(--color-error)' }}>
                  -{formatUnit.moneyVN((order.purchase_discount * order.purchase_fee) / 100)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Mã vận đơn">
                <Text mark>{order?.bol?.bol_code}</Text>
              </Descriptions.Item>

              <Descriptions.Item label="Phí đóng gói">
                {formatUnit.moneyVN(order.packing_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí kiểm đếm">
                {formatUnit.moneyVN(order.counting_fee)}
              </Descriptions.Item>

              <Descriptions.Item label="Ghi chú" span={2}>
                {order.note || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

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
                      style={{
                        color: order.currentWarehouse ? '#fa8c16' : '#bfbfbf',
                        fontSize: 16,
                      }}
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

              <Col xs={24} md={8}>
                <Card
                  size="small"
                  style={{
                    backgroundColor: canUpdateWarehouse
                      ? 'linear-gradient(135deg, #f6ffed 0%, #fff 100%)'
                      : 'var(--color-background-light)',
                    background: canUpdateWarehouse
                      ? 'linear-gradient(135deg, #f6ffed 0%, #fff 100%)'
                      : undefined,
                    borderRadius: 'var(--radius-md)',
                    border: canUpdateWarehouse
                      ? '1px solid #52c41a'
                      : '1px solid var(--color-border)',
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
                          <Button
                            size="small"
                            icon={<CloseOutlined />}
                            onClick={handleCancelEditWarehouse}
                          >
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
                Thông tin thanh toán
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
            <Flex vertical gap="small" style={{ marginBottom: 'var(--spacing-lg)' }}>
              <Flex justify="space-between" align="center">
                <Text
                  style={{
                    fontSize: 'var(--font-size-base)',
                    fontWeight: 'var(--font-weight-medium)',
                  }}
                >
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
                <Text
                  style={{
                    fontSize: 'var(--font-size-base)',
                    fontWeight: 'var(--font-weight-medium)',
                  }}
                >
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
                <Text
                  style={{
                    fontSize: 'var(--font-size-base)',
                    fontWeight: 'var(--font-weight-medium)',
                  }}
                >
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

              {order.status === 'waiting_deposit' && (
                <Button
                  type="primary"
                  icon={<DollarOutlined />}
                  onClick={openDepositModal}
                  style={{ marginTop: 'var(--spacing-base)', backgroundColor: '#fa8c16', borderColor: '#fa8c16' }}
                  block
                >
                  Đặt cọc ngay
                </Button>
              )}

              {order.outstanding_amount > 0 && order.status !== 'waiting_deposit' && (
                <Button
                  type="primary"
                  icon={<CreditCardOutlined />}
                  onClick={openPaymentModal}
                  style={{ marginTop: 'var(--spacing-base)' }}
                  block
                >
                  Thanh toán ngay
                </Button>
              )}
            </Flex>

            {paymentHistory.length > 0 && (
              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: 'var(--spacing-base)',
                  marginTop: 'var(--spacing-sm)',
                }}
              >
                <Text strong style={{ display: 'block', marginBottom: 'var(--spacing-sm)' }}>
                  <HistoryOutlined style={{ marginRight: 'var(--spacing-xs)' }} />
                  Lịch sử thanh toán
                </Text>
                <Table
                  columns={paymentColumns}
                  dataSource={paymentHistory.map((item, index) => ({
                    ...item,
                    key: item.id || index,
                  }))}
                  pagination={false}
                  size="small"
                />
              </div>
            )}
          </Card>

          <Card
            title="Danh sách sản phẩm"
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
                padding: 0,
              },
            }}
          >
            <Products data={products} applicable_rate={order.applicable_rate} />
          </Card>

          {orderReturns.length > 0 && (
            <Card
              title={
                <span>
                  <RollbackOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                  Thông tin trả hàng/hoàn tiền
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
              <Flex vertical gap="var(--spacing-base)">
                {orderReturns.map((returnItem) => (
                  <Card
                    key={returnItem.id}
                    size="small"
                    style={{
                      backgroundColor: 'var(--color-background-light)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <Flex justify="space-between" align="start">
                      <div>
                        <Text strong>Mã đơn: {returnItem.return_code}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Ngày tạo: {formatDate(returnItem.create_at)}
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Loại:{' '}
                          {returnItem.type === 'refund_only'
                            ? 'Hoàn tiền'
                            : returnItem.type === 'return_refund'
                              ? 'Trả hàng & hoàn tiền'
                              : returnItem.type}
                        </Text>
                        {returnItem.reason && (
                          <>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              Lý do: {returnItem.reason}
                            </Text>
                          </>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {getReturnStatusTag(returnItem.status)}
                        <br />
                        <Text
                          style={{
                            color: 'var(--color-success)',
                            fontWeight: 'var(--font-weight-semibold)',
                            fontSize: 16,
                          }}
                        >
                          {formatUnit.moneyVN(
                            returnItem.final_refund_amount || returnItem.refund_amount
                          )}
                        </Text>
                      </div>
                    </Flex>
                  </Card>
                ))}
              </Flex>
            </Card>
          )}

          {complaints.length > 0 && (
            <Card
              title={
                <span>
                  <WarningOutlined style={{ marginRight: 'var(--spacing-sm)', color: '#faad14' }} />
                  Lịch sử khiếu nại ({complaints.length})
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
                  borderBottom: '2px solid rgba(250, 173, 20, 0.3)',
                  fontWeight: 'var(--font-weight-semibold)',
                  padding: 'var(--spacing-base) var(--spacing-lg)',
                },
                body: {
                  padding: 'var(--spacing-base)',
                },
              }}
              loading={complaintsLoading}
            >
              <Flex vertical gap="var(--spacing-sm)">
                {complaints.map((complaint) => {
                  const ComplaintStatusTag = statusTagMapping[complaint.status];
                  return (
                    <Card
                      key={complaint.id}
                      size="small"
                      style={{
                        backgroundColor: 'var(--color-background-light)',
                        borderRadius: 'var(--radius-md)',
                        borderLeft: `4px solid ${
                          complaint.status === 'completed'
                            ? '#52c41a'
                            : complaint.status === 'processing'
                              ? '#1890ff'
                              : complaint.status === 'cancelled'
                                ? '#ff4d4f'
                                : '#d9d9d9'
                        }`,
                      }}
                    >
                      <Flex justify="space-between" align="start">
                        <div style={{ flex: 1 }}>
                          <Flex gap="small" align="center" style={{ marginBottom: 8 }}>
                            <Text strong style={{ color: '#fa8c16' }}>
                              {APP_RESOURCE.complaintType[complaint.type] || complaint.type}
                            </Text>
                            {ComplaintStatusTag ? (
                              <ComplaintStatusTag />
                            ) : (
                              <Tag>{complaint.status}</Tag>
                            )}
                          </Flex>
                          <Text style={{ display: 'block', marginBottom: 4 }}>
                            {complaint.description}
                          </Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            Ngày tạo: {formatDate(complaint.create_at)}
                          </Text>
                          {complaint.employee && (
                            <>
                              <br />
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Nhân viên xử lý: {complaint.employee.name}
                              </Text>
                            </>
                          )}
                          {complaint.note && (
                            <>
                              <br />
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Ghi chú: {complaint.note}
                              </Text>
                            </>
                          )}
                        </div>
                      </Flex>
                    </Card>
                  );
                })}
              </Flex>
            </Card>
          )}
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
