import { PrinterOutlined, ExportOutlined, DollarOutlined } from '@ant-design/icons';
import { deliveryApi } from '@admin/api/deliveryNoteApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import {
  Breadcrumb,
  Button,
  Card,
  Divider,
  Flex,
  Space,
  Table,
  Tag,
  Typography,
  Modal,
  DatePicker,
} from 'antd';
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

function DeliveryDetail() {
  const { delivery_id } = useParams();
  const navigation = useNavigate();
  const { notification } = useNotification();
  const printRef = useRef(null);
  const [delivery, setDelivery] = useState({});
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [waitingExport, setWaitingExport] = useState();
  const [exported, setExported] = useState();
  const [exportDate, setExportDate] = useState();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [recordDate, setRecordDate] = useState(dayjs());
  const [paymentLoading, setPaymentLoading] = useState(false);

  const StatusTag = delivery?.status ? statusTagMapping[delivery.status] : null;

  useEffect(() => {
    const fetchDelivery = async () => {
      const response = await deliveryApi.getDeliveryById(delivery_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setDelivery(data?.deliveryNote || {});
        setOrders(
          data?.deliveryNote?.type === 'order'
            ? data?.deliveryNote?.orders || []
            : data?.deliveryNote?.consignments || []
        );
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    setLoading(true);
    fetchDelivery();
  }, [delivery_id]);

  useEffect(() => {
    setWaitingExport(
      delivery?.histories?.find((item) => item.status === 'waiting_export' && item.employee)
        ?.employee.name || null
    );

    setExported(
      delivery?.histories?.find((item) => item.status === 'exported' && item.employee)?.employee
        .name || null
    );

    setExportDate(
      delivery?.histories?.find((item) => item.status === 'exported' && item.update_at)
        ?.update_at || null
    );
  }, [delivery]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      width: '4%',
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      width: '10%',
    },
    {
      title: 'Mã vận đơn',
      render: (_, record) => record.bol.bol_code,
      width: '10%',
    },
    {
      title: 'Cân nặng (kg)',
      dataIndex: 'weight',
      render: (weight) => formatUnit.weight(weight),
      width: '10%',
    },
  ];

  const handleExport = async () => {
    const response = await deliveryApi.exportDelivery(delivery_id);
    if (isSuccess(response)) {
      notification.success({
        message: 'Xuất kho thành công',
      });
      setTimeout(() => {
        navigation(0);
      }, 1000);
    } else {
      notification.error({
        message: 'Lỗi khi xuất kho',
        description: response?.EM || 'Vui lòng thử lại.',
      });
    }
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    const response = await deliveryApi.payDelivery(delivery_id, {
      record_date: recordDate.format('YYYY-MM-DD HH:mm:ss'),
    });
    setPaymentLoading(false);

    if (isSuccess(response)) {
      notification.success({
        message: 'Thanh toán thành công',
      });
      setPaymentModalOpen(false);
      setTimeout(() => {
        navigation(0);
      }, 1000);
    } else {
      notification.error({
        message: 'Lỗi khi thanh toán',
        description: response?.EM || 'Vui lòng thử lại.',
      });
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
  });

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/delivery-notes">Phiếu xuất kho</Link>,
          },
          {
            title: delivery_id,
          },
        ]}
      />
      <Divider />

      <Flex justify="end" gap="12px" style={{ margin: '10px' }}>
        <Button color="primary" variant="link" onClick={handlePrint}>
          In phiếu <PrinterOutlined />
        </Button>
        {delivery.status === 'waiting_export' && (
          <Button type="primary" icon={<ExportOutlined />} onClick={handleExport}>
            Xuất kho
          </Button>
        )}
        {Number(delivery.outstanding_amount) > 0 && (
          <Button
            type="primary"
            icon={<DollarOutlined />}
            onClick={() => setPaymentModalOpen(true)}
          >
            Thanh toán
          </Button>
        )}
      </Flex>

      <Modal
        title="Thanh toán phiếu xuất kho"
        open={paymentModalOpen}
        onOk={handlePayment}
        onCancel={() => setPaymentModalOpen(false)}
        confirmLoading={paymentLoading}
        okText="Xác nhận thanh toán"
        cancelText="Hủy"
      >
        <Flex vertical gap="16px" style={{ padding: '16px 0' }}>
          <div>
            <Text strong>Số tiền thanh toán: </Text>
            <Text type="danger" style={{ fontSize: '18px' }}>
              {formatUnit.moneyVN(delivery.outstanding_amount)}
            </Text>
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Ngày giờ ghi nhận doanh thu:
            </Text>
            <DatePicker
              value={recordDate}
              onChange={(date) => setRecordDate(date || dayjs())}
              format="DD/MM/YYYY HH:mm:ss"
              showTime={{ defaultValue: dayjs() }}
              style={{ width: '100%' }}
              allowClear={false}
            />
          </div>
        </Flex>
      </Modal>
      <div ref={printRef} className="print-section">
        <Card loading={loading} gap="20px" className="detailBox" style={{ textAlign: 'center' }}>
          <Flex vertical gap="0">
            <Title level={4}>Phiếu xuất kho Việt Nam</Title>
            <Text type="secondary">
              Mã phiếu: {delivery.id} - Cập nhật: {formatDate(delivery.update_at)}
            </Text>
          </Flex>

          <Divider />

          <Flex gap="20px" justify="space-between">
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Tên khách hàng: </Text>
                {delivery.customer?.name}
              </div>
              <div className="two-column">
                <Text strong>Mã khách hàng: </Text>
                {delivery.customer?.id}
              </div>
              <div className="two-column">
                <Text strong>Số điện thoại: </Text>
                {delivery.customer?.phone}
              </div>
              <div className="two-column">
                <Text strong>Kho xuất hàng: </Text>
                Kho Việt Nam
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? <StatusTag /> : <Tag color="default">Không xác định</Tag>}
              </div>
              <div className="two-column">
                <Text strong>Ghi chú: </Text>
                {delivery.note}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Nhân viên tạo: </Text>
                {waitingExport}
              </div>
              <div className="two-column">
                <Text strong>Nhân viên xuất kho: </Text>
                {exported}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(delivery.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Ngày xuất kho: </Text>
                {exportDate ? formatDate(exportDate) : ''}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Số lượng đơn hàng: </Text>
                {delivery.number_of_order}
              </div>
              <div className="two-column">
                <Text strong>Tổng cân nặng: </Text>
                {formatUnit.weight(delivery.total_weight)}
              </div>
              <div className="two-column">
                <Text strong>Phí phát sinh: </Text>
                {formatUnit.moneyVN(delivery.incurred_fee)}
              </div>
              <div className="two-column">
                <Text strong>Tổng tiền: </Text>
                {formatUnit.moneyVN(delivery.total_amount)}
              </div>
              <div className="two-column">
                <Text strong>Đã thanh toán: </Text>
                {formatUnit.moneyVN(delivery.amount_paid)}
              </div>
              <div className="two-column">
                <Text strong>Còn nợ: </Text>
                {formatUnit.moneyVN(delivery.outstanding_amount)}
              </div>
            </div>
          </Flex>

          <Divider />

          <Flex justify="center" align="center">
            <Table
              columns={columns}
              dataSource={orders.map((order, index) => ({ ...order, key: index + 1 }))}
              pagination={false}
              rowKey="id"
              style={{ width: '80%' }}
            />
          </Flex>

          <Divider />

          <Flex justify="space-around" style={{ marginBottom: '100px' }}>
            <Flex vertical gap="10px">
              <Text strong>Người nhận</Text>
              <Text type="secondary">(Ký và ghi rõ họ tên)</Text>
            </Flex>
            <Flex vertical gap="10px">
              <Text strong>Người xuất hàng</Text>
              <Text type="secondary">(Ký và ghi rõ họ tên)</Text>
            </Flex>
          </Flex>
        </Card>
      </div>
    </div>
  );
}

export default DeliveryDetail;
