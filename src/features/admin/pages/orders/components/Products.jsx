import React, { useEffect, useState } from 'react';
import { Button, Typography, InputNumber, Table, Input, Image } from 'antd';
import { formatUnit } from '@shared/utils/formatUnit';
import { orderApi } from '@admin/api/orderApi';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';
const { Link } = Typography;

const Products = ({ data, applicable_rate, locked }) => {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [products, setProducts] = useState(
    data.map((product) => ({ ...product, key: product.id }))
  );

  useEffect(() => {
    setProducts(data.map((product) => ({ ...product, key: product.id })));
  }, [data]);

  const handleChange = (key, field, value) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.key === key ? { ...product, [field]: value } : product
      )
    );
  };

  const validatePrice = (price) => {
    if (price === null || price === undefined) return true;
    const decimalPart = String(price).split('.')[1];
    return !decimalPart || decimalPart.length <= 2;
  };

  const updateProducts = async () => {
    for (const product of products) {
      if (!validatePrice(product.price)) {
        notification.error({
          message: 'Dữ liệu không hợp lệ',
          description: `Giá sản phẩm "${product.name}" chỉ được tối đa 2 số thập phân.`,
        });
        return;
      }
    }

    try {
      for (const product of products) {
        const res = await orderApi.updateProductOrder(product.id, {
          quantity: product.quantity,
          price: product.price,
        });
        if (res.status !== 200) {
          notification.error({
            message: 'Cập nhật thất bại',
            description: res?.data?.EM || 'Có lỗi xảy ra khi cập nhật sản phẩm.',
          });
          return;
        }
      }

      notification.success({
        message: 'Cập nhật thành công',
      });
      setTimeout(() => {
        navigate(0);
      }, 1000);
    } catch (error) {
      notification.error({
        message: 'Cập nhật thất bại',
        description: error?.response?.data?.EM || 'Có lỗi xảy ra khi cập nhật sản phẩm.',
      });
    }
  };

  const columns = [
    {
      title: 'Sản phẩm',
      dataIndex: 'name',
      render: (_, record) => (
        <div className="productBox">
          <div>
            <Image width={80} height={80} src={record.image_url} loading="lazy" />
          </div>
          <div>
            <Link href={record.link} target="_blank">
              {record.name}
            </Link>
            <p>Thuộc tính: {record.description}</p>
            <p>Ghi chú: {record.note}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      render: (quantity, record) => (
        <InputNumber
          min={1}
          value={quantity}
          onChange={(value) => handleChange(record.key, 'quantity', value)}
          disabled={locked}
        />
      ),
    },
    {
      title: 'Đơn giá',
      dataIndex: 'price',
      render: (price, record) => {
        const numericPrice = parseFloat(price) || 0;
        return (
          <div>
            <InputNumber
              min={0}
              precision={2}
              value={numericPrice}
              onChange={(value) => handleChange(record.key, 'price', value)}
              disabled={locked}
            />
            <p>({formatUnit.moneyVN(numericPrice * applicable_rate)})</p>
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
            <p>({formatUnit.moneyVN(total * applicable_rate)})</p>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={products}
        bordered
        pagination={false}
        style={{ marginTop: '20px' }}
      />

      <div style={{ marginTop: '20px', textAlign: 'right' }}>
        <Button type="primary" onClick={updateProducts} disabled={locked}>
          Lưu
        </Button>
      </div>
    </div>
  );
};

export default Products;
