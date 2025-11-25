import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notification } from 'antd';
import { warehouseApi } from '@shared/api/warehouseApi';
import { getData, isSuccess } from '@shared/utils/responseHelper';

const WarehouseContext = createContext(null);

export function WarehouseProvider({ children }) {
  const [warehouses, setWarehouses] = useState({
    china: [],
    vietnam: [],
  });
  const [selectedWarehouse, setSelectedWarehouse] = useState({
    china: null,
    vietnam: null,
  });
  const [loading, setLoading] = useState(true);

  // Fetch warehouses on mount
  useEffect(() => {
    const fetchAllWarehouses = async () => {
      try {
        const [chinaRes, vietnamRes] = await Promise.all([
          warehouseApi.getWarehousesByRegion('china'),
          warehouseApi.getWarehousesByRegion('vietnam'),
        ]);

        let chinaWarehouses = [];
        let vietnamWarehouses = [];

        if (isSuccess(chinaRes)) {
          const data = getData(chinaRes);
          chinaWarehouses = (data?.warehouses || []).filter((w) => w.is_active);
        }

        if (isSuccess(vietnamRes)) {
          const data = getData(vietnamRes);
          vietnamWarehouses = (data?.warehouses || []).filter((w) => w.is_active);
        }

        setWarehouses({
          china: chinaWarehouses,
          vietnam: vietnamWarehouses,
        });

        // Load saved selection from localStorage or select first warehouse
        const savedChina = localStorage.getItem('selectedChinaWarehouse');
        const savedVietnam = localStorage.getItem('selectedVietnamWarehouse');

        const chinaWarehouse = savedChina
          ? chinaWarehouses.find((w) => w.id === parseInt(savedChina))
          : chinaWarehouses[0];

        const vietnamWarehouse = savedVietnam
          ? vietnamWarehouses.find((w) => w.id === parseInt(savedVietnam))
          : vietnamWarehouses[0];

        setSelectedWarehouse({
          china: chinaWarehouse || chinaWarehouses[0] || null,
          vietnam: vietnamWarehouse || vietnamWarehouses[0] || null,
        });
      } catch (error) {
        notification.error({
          message: 'Lỗi tải danh sách kho',
          description: 'Không thể tải danh sách kho hàng',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAllWarehouses();
  }, []);

  // Select warehouse by region
  const selectWarehouse = useCallback((region, warehouse) => {
    setSelectedWarehouse((prev) => ({
      ...prev,
      [region]: warehouse,
    }));

    // Save to localStorage
    if (warehouse) {
      localStorage.setItem(
        region === 'china' ? 'selectedChinaWarehouse' : 'selectedVietnamWarehouse',
        warehouse.id.toString()
      );
    }
  }, []);

  // Get warehouses by region
  const getWarehousesByRegion = useCallback(
    (region) => {
      return warehouses[region] || [];
    },
    [warehouses]
  );

  // Get selected warehouse by region
  const getSelectedWarehouse = useCallback(
    (region) => {
      return selectedWarehouse[region];
    },
    [selectedWarehouse]
  );

  const value = {
    warehouses,
    selectedWarehouse,
    loading,
    selectWarehouse,
    getWarehousesByRegion,
    getSelectedWarehouse,
    // Shortcuts
    chinaWarehouses: warehouses.china,
    vietnamWarehouses: warehouses.vietnam,
    selectedChinaWarehouse: selectedWarehouse.china,
    selectedVietnamWarehouse: selectedWarehouse.vietnam,
  };

  return <WarehouseContext.Provider value={value}>{children}</WarehouseContext.Provider>;
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
}

export default WarehouseContext;
