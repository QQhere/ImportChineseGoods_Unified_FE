import React from 'react';
import { productApi } from '@customer/api/productApi';
import CreateProduct from '@customer/components/shopping/CreateProduct';

const CustomerCreateProduct = () => {
  return <CreateProduct productApi={productApi} homeRoute="/customer/overview" />;
};

export default CustomerCreateProduct;
