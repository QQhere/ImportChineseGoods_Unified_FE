import { consignmentApi } from '@customer/api/consignmentApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Breadcrumb, Flex, notification, Timeline, Typography, Card, Row, Col, Descriptions } from 'antd';
import { FileTextOutlined, InboxOutlined, DollarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
const { Text, Title } = Typography;

function ConsignmentDetail() {
  const { consignment_id } = useParams();
  const [consignment, setConsignment] = useState({});
  const [histories, setHistories] = useState([]);

  useEffect(() => {
    const fetchConsignment = async () => {
      const response = await consignmentApi.getConsignmentById(consignment_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setConsignment(data?.consignment || {});
        setHistories(data?.consignment?.histories || []);
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
    };
    fetchConsignment();
  }, []);

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/customer/overview">Trang chủ</Link>,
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
        <FileTextOutlined style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }} />
        Chi tiết đơn ký gửi #{consignment.id}
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <span>
                <InboxOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Thông tin đơn ký gửi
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
              <Descriptions.Item label="Cân nặng">{formatUnit.weight(consignment.weight)}</Descriptions.Item>
              <Descriptions.Item label="Kho nhận hàng">{consignment.warehouse?.name}</Descriptions.Item>

              <Descriptions.Item label="Phí cân nặng">
                {formatUnit.weightFee(consignment.weight_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Mã vận đơn">
                <Text mark>{consignment?.bol?.bol_code}</Text>
              </Descriptions.Item>

              <Descriptions.Item label="Phí vận chuyển">
                {formatUnit.moneyVN(consignment.shipping_fee)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí phát sinh">
                {formatUnit.moneyVN(consignment.incurred_fee)}
              </Descriptions.Item>

              <Descriptions.Item label={`CK phí VC (${formatUnit.percent(consignment.shipping_discount)})`}>
                <Text style={{ color: 'var(--color-error)' }}>
                  -{formatUnit.moneyVN((consignment.shipping_discount * consignment.shipping_fee) / 100)}
                </Text>
              </Descriptions.Item>

              <Descriptions.Item label="Ghi chú" span={1}>
                {consignment.note || '-'}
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
                  {formatUnit.moneyVN(consignment.total_amount)}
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
                  {formatUnit.moneyVN(consignment.amount_paid || 0)}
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
                  {formatUnit.moneyVN(consignment.outstanding_amount)}
                </Text>
              </Flex>
            </Flex>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <span>
                <ClockCircleOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                Lịch sử đơn hàng
              </span>
            }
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
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <Timeline
              mode="left"
              items={histories.map((history) => {
                const StatusTag = statusTagMapping[history.status];
                return {
                  key: history.id,
                  label: (
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                      {formatDate(history.create_at)}
                      <br />
                      {history?.employee ? `by ${history.employee.name}` : ''}
                    </div>
                  ),
                  children: <StatusTag />,
                };
              })}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default ConsignmentDetail;
