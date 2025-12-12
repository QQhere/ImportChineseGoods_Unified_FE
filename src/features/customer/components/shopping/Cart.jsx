import React, { useEffect, useState } from 'react';
import { Breadcrumb, Typography, Empty, Card } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const { Title } = Typography;

const Cart = ({ productApi, ProductShop, homeRoute }) => {
  const { notification } = useNotification();
  const [shopList, setShopList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    productApi
      .getProducts()
      .then((res) => {
        if (isSuccess(res)) {
          const data = getData(res);
          setShopList(data?.shops || []);
        } else {
          notification.error({
            message: 'Lấy thông tin thất bại',
            description: res?.message ?? 'error',
          });
        }
      })
      .catch((err) => {
        if (import.meta.env.DEV) {
          console.error('Error fetching cart data:', err);
        }
        notification.error({
          message: 'Lấy thông tin thất bại',
          description: err?.message ?? 'error',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, [productApi]);

  const handleShopEmpty = (shopId) => {
    setShopList((prevShops) => prevShops.filter((shop) => shop.shop !== shopId));
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to={homeRoute}>Trang chủ</Link>,
          },
          {
            title: 'Giỏ hàng',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-xl)' }}>
        <ShoppingCartOutlined
          style={{ marginRight: 'var(--spacing-sm)', color: 'var(--customer-primary)' }}
        />
        Giỏ hàng của tôi
      </Title>

      {loading ? (
        <Card
          loading={true}
          style={{
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
            marginBottom: 'var(--spacing-lg)',
          }}
        />
      ) : shopList.length === 0 ? (
        <Card
          style={{
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
          }}
          styles={{
            body: {
              padding: 'var(--spacing-5xl)',
            },
          }}
        >
          <Empty
            description="Giỏ hàng trống"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{
              color: 'var(--color-text-secondary)',
            }}
          >
            <Link
              to="/customer/create-product"
              style={{
                color: 'var(--customer-primary)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 'var(--font-weight-medium)',
              }}
            >
              Thêm sản phẩm ngay →
            </Link>
          </Empty>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
          {shopList.map((shop) => (
            <ProductShop data={shop} key={shop.shop} onShopEmpty={handleShopEmpty} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Cart;
