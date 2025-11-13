import React, { useEffect, useState } from 'react';
import { Breadcrumb, Divider, notification } from 'antd';
import { Link } from 'react-router-dom';
import { getData, isSuccess } from '@shared/utils/responseHelper';

const Cart = ({ productApi, ProductShop, homeRoute }) => {
  const [shopList, setShopList] = useState([]);

  useEffect(() => {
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
      />
      <Divider />

      <div className="shopList">
        {shopList.map((shop) => (
          <ProductShop data={shop} key={shop.shop} onShopEmpty={handleShopEmpty} />
        ))}
      </div>
    </div>
  );
};

export default Cart;
