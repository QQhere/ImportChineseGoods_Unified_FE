import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Warehouses from './screens/Warehouses';

function WarehousePage() {
  return (
    <Routes>
      <Route path="/" element={<Warehouses />} />
    </Routes>
  );
}

export default WarehousePage;
