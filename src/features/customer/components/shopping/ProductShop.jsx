import React, { useContext, useState, useMemo, useCallback } from 'react';
import {
    Button,
    Typography,
    InputNumber,
    Space,
    Table,
    Input,
    Image,
    notification,
    Flex,
    Divider,
} from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';
import { PauseOutlined } from '@ant-design/icons';
import { formatUnit } from '@shared/utils/formatUnit';
import { isSuccess } from '@shared/utils/responseHelper';
import OrderConfirmModal from './OrderConfirmModal';

const { Link } = Typography;

const ProductShop = ({ data, onShopEmpty, productApi, orderApi }) => {
    const { applicableRate } = useContext(AuthContext);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [note, setNote] = useState('');
    const [products, setProducts] = useState(
        data.products.map((product) => ({ ...product, key: product.id }))
    );
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [orderLoading, setOrderLoading] = useState(false);

    // Memoize calculated values instead of using state
    const { commodityMoney, purchaseFee, totalMoney } = useMemo(() => {
        const rate = parseFloat(applicableRate) || 0;
        const total = selectedRows.reduce((acc, curr) => {
            const price = parseFloat(curr.price) || 0;
            const total = price * curr.quantity;
            return acc + total;
        }, 0);
        const commodity = total * rate;
        const purchase = Math.round(Math.max(commodity * 0.03, 10000));
        const totalMoney = commodity + purchase;
        return {
            commodityMoney: commodity,
            purchaseFee: purchase,
            totalMoney: totalMoney,
        };
    }, [selectedRows, applicableRate]);

    const handleQuantityChange = useCallback(
        (value, record) => {
            const updatedProducts = products.map((item) =>
                item.key === record.key ? { ...item, quantity: value } : item
            );
            setProducts(updatedProducts);
        },
        [products]
    );

    const handleNoteChange = useCallback(
        (value, record) => {
            const updatedProducts = products.map((item) =>
                item.key === record.key ? { ...item, note: value.target.value } : item
            );
            setProducts(updatedProducts);
        },
        [products]
    );

    const handleSave = useCallback(
        async (record) => {
            const productToUpdate = products.find((item) => item.key === record.key);
            const response = await productApi.updateProduct(productToUpdate);
            if (isSuccess(response)) {
                notification.success({
                    message: 'Lưu thành công',
                    description: response?.message || '',
                });
            } else {
                notification.error({
                    message: 'Lưu thất bại',
                    description: response?.message || '',
                });
            }
        },
        [products, productApi]
    );

    const handleDelete = useCallback(
        async (record) => {
            const productToDelete = products.find((item) => item.key === record.key);

            const response = await productApi.deleteProduct(productToDelete);
            if (isSuccess(response)) {
                notification.success({
                    message: 'Xóa thành công',
                    description: response?.message || '',
                });
                const newProducts = products.filter((item) => item.key !== record.key);
                setProducts(newProducts);
            } else {
                notification.error({
                    message: 'Xóa thất bại',
                    description: response?.message || '',
                });
            }
        },
        [products, productApi]
    );

    // Mở modal xác nhận đơn hàng
    const handleOpenOrderModal = useCallback(() => {
        if (selectedRows.length === 0) {
            notification.error({
                message: 'Không có sản phẩm nào được chọn',
                description: 'Vui lòng chọn sản phẩm trước khi đặt hàng',
            });
            return;
        }
        setIsModalOpen(true);
    }, [selectedRows]);

    // Xác nhận đặt hàng với kho đích
    const handleConfirmOrder = useCallback(
        async (destinationWarehouseId) => {
            setOrderLoading(true);
            try {
                const dataToSend = {
                    note: note,
                    products: selectedRows,
                    destination_warehouse_id: destinationWarehouseId,
                };

                const response = await orderApi.createOrder(dataToSend);
                if (isSuccess(response)) {
                    notification.success({
                        message: 'Đặt hàng thành công',
                        description: response?.message || 'Đơn hàng của bạn đã được tạo',
                    });

                    // Cập nhật danh sách sản phẩm
                    const remainingProducts = products.filter(
                        (item) => !selectedRows.some((selected) => selected.key === item.key)
                    );
                    setProducts(remainingProducts);
                    setSelectedRowKeys([]);
                    setSelectedRows([]);
                    setIsModalOpen(false);

                    // Kiểm tra nếu không còn sản phẩm, gọi hàm onShopEmpty
                    if (remainingProducts.length === 0) {
                        onShopEmpty(data.shop);
                    }
                } else {
                    notification.error({
                        message: 'Đặt hàng thất bại',
                        description: response?.message || 'Có lỗi xảy ra, vui lòng thử lại',
                    });
                }
            } catch (error) {
                notification.error({
                    message: 'Đặt hàng thất bại',
                    description: 'Có lỗi xảy ra, vui lòng thử lại',
                });
            } finally {
                setOrderLoading(false);
            }
        },
        [selectedRows, note, products, onShopEmpty, data.shop, orderApi]
    );

    const columns = useMemo(
        () => [
            {
                title: 'Sản phẩm',
                dataIndex: 'name',
                render: (_, record) => (
                    <div className="productBox">
                        <div>
                            <Image width={80} height={80} src={record.image_url} loading="lazy" />
                        </div>
                        <div>
                            <Link href={record.link} target="_blank" rel="noopener noreferrer">
                                {record.name}
                            </Link>
                            <p>Thuộc tính: {record.description}</p>
                            <Input
                                placeholder="Ghi chú"
                                defaultValue={record.note}
                                onChange={(value) => handleNoteChange(value, record)}
                            />
                        </div>
                    </div>
                ),
            },
            {
                title: 'Số lượng',
                dataIndex: 'quantity',
                render: (_, record) => (
                    <InputNumber
                        min={1}
                        defaultValue={record.quantity}
                        onChange={(value) => handleQuantityChange(value, record)}
                    />
                ),
            },
            {
                title: 'Đơn giá',
                dataIndex: 'price',
                render: (price) => {
                    const numericPrice = parseFloat(price) || 0;
                    return (
                        <div>
                            <p>{formatUnit.moneyTQ(numericPrice)}</p>
                            <p>({formatUnit.moneyVN(numericPrice * applicableRate)})</p>
                        </div>
                    );
                },
            },
            {
                title: 'Thành tiền',
                dataIndex: 'money',
                render: (_, record) => {
                    const price = parseFloat(record.price) || 0;
                    const total = price * record.quantity;
                    return (
                        <div>
                            <p>{formatUnit.moneyTQ(total)}</p>
                            <p>({formatUnit.moneyVN(total * applicableRate)})</p>
                        </div>
                    );
                },
            },
            {
                title: 'Hành động',
                key: 'action',
                render: (_, record) => (
                    <Space size="middle" style={{ display: 'flex', flexDirection: 'column' }}>
                        <Button color="primary" variant="filled" onClick={() => handleSave(record)}>
                            Lưu
                        </Button>
                        <Button
                            color="danger"
                            variant="filled"
                            onClick={() => handleDelete(record)}
                        >
                            Xóa
                        </Button>
                    </Space>
                ),
            },
        ],
        [handleNoteChange, handleQuantityChange, handleSave, handleDelete, applicableRate]
    );

    return (
        <div>
            <Flex justify="space-around" align="center" className="shopOrder">
                <Flex vertical gap="small">
                    <Flex gap="middle" align="center">
                        <p>Đã chọn: {selectedRowKeys.length || 0}</p>
                        <PauseOutlined />
                        <p>Tiền hàng: {formatUnit.moneyVN(commodityMoney)}</p>
                        <PauseOutlined />
                        <p>Phí mua hàng: {formatUnit.moneyVN(purchaseFee)}</p>
                        <PauseOutlined />
                        <p>Tổng tiền tạm tính: {formatUnit.moneyVN(totalMoney)}</p>
                    </Flex>
                    <Input placeholder="Ghi chú" onChange={(value) => setNote(value.target.value)} />
                </Flex>

                <Button type="primary" size="large" onClick={handleOpenOrderModal}>
                    Đặt hàng
                </Button>
            </Flex>
            <Table
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                        setSelectedRows(selectedRows);
                    },
                }}
                columns={columns}
                dataSource={products}
                bordered
                pagination={false}
                title={() => `${data.shop}`}
            />
            <Divider />

            {/* Order Confirmation Modal */}
            <OrderConfirmModal
                open={isModalOpen}
                onConfirm={handleConfirmOrder}
                onCancel={() => setIsModalOpen(false)}
                selectedProducts={selectedRows}
                shopName={data.shop}
                note={note}
                loading={orderLoading}
            />
        </div>
    );
};

export default ProductShop;
