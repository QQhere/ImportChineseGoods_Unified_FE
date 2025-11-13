import React from 'react';
import ProductShop from './components/ProductShop';
import { productApi } from '@customer/api/productApi';
import Cart from '@customer/components/shopping/Cart';

const CustomerCart = () => {
  return <Cart productApi={productApi} ProductShop={ProductShop} homeRoute="/customer/overview" />;
};

export default CustomerCart;
