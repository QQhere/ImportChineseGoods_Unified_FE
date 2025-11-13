import React from 'react';
import { productApi } from '@customer/api/productApi';
import { orderApi } from '@customer/api/orderApi';
import ProductShop from '@customer/components/shopping/ProductShop';

const CustomerProductShop = ({ data, onShopEmpty }) => {
  return (
    <ProductShop
      data={data}
      onShopEmpty={onShopEmpty}
      productApi={productApi}
      orderApi={orderApi}
    />
  );
};

export default CustomerProductShop;
