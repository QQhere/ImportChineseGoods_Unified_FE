import { consignmentApi } from '@admin/api/consignmentApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import {
  Breadcrumb,
  Flex,
  notification,
  Tag,
  Card,
  Typography,
  Popover,
  Space,
} from 'antd';
import { EnvironmentOutlined, HomeOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ConsignmentManagement from '../components/ConsignmentManagement';
import Histories from '@admin/components/Histories';
import { getData, isSuccess } from '@shared/utils/responseHelper';
const { Text, Paragraph, Title } = Typography;

function ConsignmentDetail() {
  const { consignment_id } = useParams();
  const [consignment, setConsignment] = useState({});
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);

  const StatusTag = statusTagMapping[consignment?.status];
  const statusList = ['exported', 'cancelled'];

  useEffect(() => {
    const fetchConsignment = async () => {
      const response = await consignmentApi.getConsignmentById(consignment_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setConsignment(data?.consignment || {});
        setLocked(statusList.includes(data?.consignment?.status));
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    setLoading(true);
    fetchConsignment();
  }, []);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/consignments">Đơn ký gửi</Link>,
          },
          {
            title: consignment_id,
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Thông tin đơn ký gửi - {consignment_id}
      </Title>

      <Flex gap="var(--spacing-lg)" wrap="wrap">
        <Card
          loading={loading}
          style={{
            flex: '1 1 calc(60% - var(--spacing-lg))',
            minWidth: '500px',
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
          <Flex gap="40px" justify="space-between">
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Mã đơn hàng: </Text>
                {consignment.id}
              </div>
              <div className="two-column">
                <Text strong>Khách hàng: </Text>
                {consignment.customer?.name} - {consignment.customer_id}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(consignment.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Ngày cập nhật: </Text>
                {formatDate(consignment.update_at)}
              </div>
              <div className="two-column">
                <Text strong>Kho đích: </Text>
                {consignment.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 4, color: '#52c41a' }} />
                    {consignment.destinationWarehouse.name} ({consignment.destinationWarehouse.code})
                  </span>
                ) : (
                  consignment.warehouse?.name || '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Kho nguồn: </Text>
                {consignment.sourceWarehouse ? (
                  <span>
                    <HomeOutlined style={{ marginRight: 4, color: '#1890ff' }} />
                    {consignment.sourceWarehouse.name} ({consignment.sourceWarehouse.code})
                  </span>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Vị trí hiện tại: </Text>
                {consignment.currentWarehouse ? (
                  <Tag color="orange">
                    <EnvironmentOutlined style={{ marginRight: 4 }} />
                    {consignment.currentWarehouse.name}
                  </Tag>
                ) : (
                  <Tag color="blue">Đang vận chuyển</Tag>
                )}
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? (
                  <Popover
                    content={<Histories data={consignment.histories} />}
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
                <Text strong>Mã vận đơn:</Text>
                <Paragraph copyable>{consignment.bol?.bol_code}</Paragraph>
              </div>
              <div className="two-column">
                <Text strong>Ghi chú: </Text>
                {consignment.note}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Cân nặng: </Text>
                {formatUnit.weight(consignment.weight)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng: </Text>
                {formatUnit.weightFee(consignment.weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng gốc: </Text>
                {formatUnit.weightFee(consignment.original_weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí vận chuyển: </Text>
                {formatUnit.moneyVN(consignment.shipping_fee)}
              </div>
              <div className="two-column">
                <Text strong>
                  CK phí vận chuyển: ({formatUnit.percent(consignment.shipping_discount)})
                </Text>
                <Text type="danger">
                  -
                  {formatUnit.moneyVN(
                    (consignment.shipping_discount * consignment.shipping_fee) / 100
                  )}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Phí phát sinh: </Text>
                {formatUnit.moneyVN(consignment.incurred_fee)}
              </div>
              <div className="two-column">
                <Text strong>Tổng đơn: </Text>
                {formatUnit.moneyVN(consignment.total_amount)}
              </div>
              <div className="two-column">
                <Text strong>Đã thanh toán: </Text>
                <Text type="success">{formatUnit.moneyVN(consignment.amount_paid || 0)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Còn nợ: </Text>
                <Text type="danger">{formatUnit.moneyVN(consignment.outstanding_amount)}</Text>
              </div>
            </div>
          </Flex>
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
          <ConsignmentManagement data={consignment} locked={locked} />
        </Card>
      </Flex>
    </div>
  );
}

export default ConsignmentDetail;
