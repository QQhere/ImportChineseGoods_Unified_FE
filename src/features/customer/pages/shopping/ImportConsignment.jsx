import React from 'react';
import { consignmentApi } from '@customer/api/consignmentApi';
import ImportConsignment from '@customer/components/shopping/ImportConsignment';

const CustomerImportConsignment = () => {
  return <ImportConsignment consignmentApi={consignmentApi} homeRoute="/customer/overview" />;
};

export default CustomerImportConsignment;
