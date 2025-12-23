import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
        console.error('Lỗi tải danh sách kho:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllWarehouses();
  }, []);

  const selectWarehouse = useCallback((region, warehouse) => {
    setSelectedWarehouse((prev) => ({
      ...prev,
      [region]: warehouse,
    }));

    if (warehouse) {
      localStorage.setItem(
        region === 'china' ? 'selectedChinaWarehouse' : 'selectedVietnamWarehouse',
        warehouse.id.toString()
      );
    }
  }, []);

  const getWarehousesByRegion = useCallback(
    (region) => {
      return warehouses[region] || [];
    },
    [warehouses]
  );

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
