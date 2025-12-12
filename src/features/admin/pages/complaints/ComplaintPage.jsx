import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Complaints from './screens/Complaints';
import ComplaintDetail from './screens/ComplaintDetail';

const ComplaintsPage = () => {
  return (
    <Routes>
      <Route path="/" element={<Complaints />} />
      <Route path="/:id" element={<ComplaintDetail />} />
    </Routes>
  );
};

export default ComplaintsPage;
