import {
    Breadcrumb,
    Input,
    Button,
    Form,
    notification,
    Typography,
    Card,
    Row,
    Col,
    Select,
    Spin,
    Alert,
} from 'antd';
import {
    FileTextOutlined,
    BarcodeOutlined,
    FileAddOutlined,
    EnvironmentOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import Consignments from '@shared/components/ui/Consignments';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { warehouseApi } from '@shared/api/warehouseApi';
import { AuthContext } from '@shared/contexts/authcontext';

const { Title, Text } = Typography;

function ImportConsignment({ consignmentApi, homeRoute }) {
    const [form] = Form.useForm();
    const [consignments, setConsignments] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loadingWarehouses, setLoadingWarehouses] = useState(false);
    const [selectedWarehouseInfo, setSelectedWarehouseInfo] = useState(null);
    const { user } = useContext(AuthContext);

    // Fetch destination warehouses on mount
    useEffect(() => {
        const fetchWarehouses = async () => {
            setLoadingWarehouses(true);
            try {
                const response = await warehouseApi.getDestinationWarehouses();
                if (isSuccess(response)) {
                    const data = getData(response);
                    setWarehouses(data?.warehouses || []);

                    // Set default warehouse from user's default_warehouse_id
                    if (user?.default_warehouse_id) {
                        form.setFieldValue('destination_warehouse_id', user.default_warehouse_id);
                        const defaultWarehouse = data?.warehouses?.find(
                            (w) => w.id === user.default_warehouse_id
                        );
                        setSelectedWarehouseInfo(defaultWarehouse || null);
                    } else if (data?.warehouses?.length > 0) {
                        form.setFieldValue('destination_warehouse_id', data.warehouses[0].id);
                        setSelectedWarehouseInfo(data.warehouses[0]);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch warehouses:', error);
            } finally {
                setLoadingWarehouses(false);
            }
        };

        fetchWarehouses();
    }, [form, user?.default_warehouse_id]);

    const handleWarehouseChange = (warehouseId) => {
        const warehouse = warehouses.find((w) => w.id === warehouseId);
        setSelectedWarehouseInfo(warehouse || null);
    };

    const onFinish = async (values) => {
        if (!values.bol) {
            notification.error({
                message: 'Không có mã vận đơn',
                description: 'Vui lòng nhập mã vận đơn trước khi hoàn thành.',
            });
            return;
        }

        if (!values.destination_warehouse_id) {
            notification.error({
                message: 'Chưa chọn kho nhận hàng',
                description: 'Vui lòng chọn kho nhận hàng.',
            });
            return;
        }

        const data = {
            destination_warehouse_id: values.destination_warehouse_id,
            note: values.note || '',
            bol_code: values.bol,
        };

        try {
            const response = await consignmentApi.createConsignment(data);

            if (isSuccess(response)) {
                notification.success({
                    message: 'Tạo đơn ký gửi thành công',
                    description: response?.message || 'Đơn ký gửi đã được tạo.',
                });
                const responseData = getData(response);
                const newConsignment = {
                    ...(responseData?.consignment || {}),
                    bol: { bol_code: values.bol },
                    destinationWarehouse: selectedWarehouseInfo,
                };

                setConsignments((prevConsignments) => [...prevConsignments, newConsignment]);
                form.resetFields(['bol', 'note']); // Keep warehouse selection
            } else {
                notification.error({
                    message: 'Tạo đơn ký gửi thất bại',
                    description: response?.message || 'Vui lòng thử lại.',
                });
            }
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error('Error creating consignment:', error);
            }
            notification.error({
                message: 'Đã xảy ra lỗi',
                description: error?.message || 'Vui lòng thử lại sau.',
            });
        }
    };

    return (
        <div>
            <Breadcrumb
                items={[
                    {
                        title: <Link to={homeRoute}>Trang chủ</Link>,
                    },
                    {
                        title: 'Tạo đơn ký gửi',
                    },
                ]}
                style={{ marginBottom: 'var(--spacing-base)' }}
            />

            <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
                <FileAddOutlined
                    style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
                />
                Tạo đơn ký gửi
            </Title>

            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16}>
                    <Card
                        title={
                            <span>
                                <BarcodeOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                                Bắn mã vận đơn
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
                            },
                            body: {
                                padding: 'var(--spacing-3xl)',
                            },
                        }}
                    >
                        <Spin spinning={loadingWarehouses}>
                            <Form
                                form={form}
                                onFinish={onFinish}
                                layout="vertical"
                                size="large"
                                requiredMark="optional"
                            >
                                <Form.Item
                                    label="Mã vận đơn"
                                    name="bol"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Hãy điền mã vận đơn!',
                                        },
                                    ]}
                                    style={{ marginBottom: 'var(--spacing-base)' }}
                                >
                                    <Input
                                        prefix={
                                            <BarcodeOutlined
                                                style={{ color: 'var(--color-text-tertiary)' }}
                                            />
                                        }
                                        placeholder="Nhập mã vận đơn..."
                                        style={{ borderRadius: 'var(--radius-md)' }}
                                    />
                                </Form.Item>

                                <Form.Item
                                    label="Kho nhận hàng"
                                    name="destination_warehouse_id"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Vui lòng chọn kho nhận hàng!',
                                        },
                                    ]}
                                    style={{ marginBottom: 'var(--spacing-base)' }}
                                >
                                    <Select
                                        placeholder="Chọn kho nhận hàng tại Việt Nam"
                                        loading={loadingWarehouses}
                                        onChange={handleWarehouseChange}
                                        options={warehouses.map((w) => ({
                                            value: w.id,
                                            label: (
                                                <span>
                                                    <EnvironmentOutlined
                                                        style={{ marginRight: 8 }}
                                                    />
                                                    <strong>{w.name}</strong> ({w.code})
                                                </span>
                                            ),
                                        }))}
                                        style={{ borderRadius: 'var(--radius-md)' }}
                                    />
                                </Form.Item>

                                {selectedWarehouseInfo && (
                                    <Alert
                                        type="info"
                                        showIcon
                                        icon={<EnvironmentOutlined />}
                                        message={
                                            <Text>
                                                <strong>Địa chỉ kho:</strong>{' '}
                                                {selectedWarehouseInfo.address}
                                            </Text>
                                        }
                                        style={{ marginBottom: 'var(--spacing-base)' }}
                                    />
                                )}

                                <Form.Item
                                    label="Ghi chú"
                                    name="note"
                                    style={{ marginBottom: 'var(--spacing-xl)' }}
                                    tooltip="Ghi chú thêm cho đơn ký gửi (tùy chọn)"
                                >
                                    <Input.TextArea
                                        rows={3}
                                        placeholder="Ghi chú (tùy chọn)..."
                                        style={{ borderRadius: 'var(--radius-md)' }}
                                    />
                                </Form.Item>

                                <Form.Item style={{ marginBottom: 0 }}>
                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        block
                                        style={{
                                            height: 'var(--button-height-lg)',
                                            fontSize: 'var(--font-size-base)',
                                            borderRadius: 'var(--radius-md)',
                                            fontWeight: 'var(--font-weight-medium)',
                                        }}
                                    >
                                        Hoàn thành
                                    </Button>
                                </Form.Item>
                            </Form>
                        </Spin>
                    </Card>
                </Col>

                <Col xs={24} lg={8}>
                    <Card
                        title="Hướng dẫn"
                        style={{
                            borderRadius: 'var(--radius-lg)',
                            boxShadow: 'var(--shadow-card)',
                            border: 'none',
                        }}
                        styles={{
                            header: {
                                borderBottom: `2px solid var(--customer-primary-lighter)`,
                                fontWeight: 'var(--font-weight-semibold)',
                            },
                        }}
                    >
                        <ul
                            style={{
                                paddingLeft: 'var(--spacing-lg)',
                                lineHeight: 'var(--line-height-relaxed)',
                                margin: 0,
                            }}
                        >
                            <li>Nhập chính xác mã vận đơn từ hệ thống giao hàng</li>
                            <li>Chọn kho nhận hàng tại Việt Nam</li>
                            <li>Mã vận đơn là bắt buộc để tạo đơn ký gửi</li>
                            <li>Ghi chú giúp bộ phận xử lý hiểu rõ hơn về đơn hàng</li>
                            <li>Kiểm tra lại thông tin trước khi hoàn thành</li>
                            <li>Đơn ký gửi sẽ xuất hiện trong danh sách bên dưới sau khi tạo</li>
                        </ul>
                    </Card>
                </Col>
            </Row>

            <Card
                title={
                    <span>
                        <FileTextOutlined style={{ marginRight: 'var(--spacing-sm)' }} />
                        Danh sách đơn ký gửi
                    </span>
                }
                style={{
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-card)',
                    border: 'none',
                    marginTop: 'var(--spacing-xl)',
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
                <Consignments data={consignments} consignmentApi={consignmentApi} />
            </Card>
        </div>
    );
}

export default ImportConsignment;
