import { transactionApi } from '@customer/api/transactionApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import { Button, Table } from 'antd';
import React, { useEffect, useState } from 'react';
import { isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';

const TransactionHistory = ({ data, total, loading, page, pageSize, onPageChange }) => {
  const { notification } = useNotification();
  const [transations, setTransactions] = useState(
    data.map((transation, index) => ({ ...transation, key: index + 1 }))
  );
  useEffect(() => {
    setTransactions(data.map((transation, index) => ({ ...transation, key: index + 1 })));
  }, [data]);

  const handleCancel = async (record) => {
    const response = await transactionApi.cancelTransaction(record.id);
    if (isSuccess(response)) {
      notification.success({
        message: 'Hủy yêu cầu rút tiền thành công',
        description: response?.message || '',
      });
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction.id === record.id ? { ...transaction, status: 'cancelled' } : transaction
        )
      );
    } else {
      notification.error({
        message: 'Hủy yêu cầu rút tiền thất bại',
        description: response?.message || '',
      });
    }
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'key',
      rowScope: 'row',
      align: 'center',
      render: (text, record) => {
        page = page || 1;
        pageSize = pageSize || 1000;
        return (page - 1) * pageSize + record.key;
      },
      width: '4%',
    },
    {
      title: 'Mã giao dịch',
      dataIndex: 'id',
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'create_at',
      render: (create_at) => formatDate(create_at),
    },
    {
      title: 'Số tiền',
      dataIndex: 'value',
      render: (value) => formatUnit.moneyVN(value),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => {
        const StatusTag = statusTagMapping[status];
        return StatusTag ? <StatusTag /> : null;
      },
    },
    {
      title: 'Thao tác',
      width: '100px',
      key: 'action',
      render: (_, record) => {
        const visibleStatus = ['processing'];
        const isVisible = visibleStatus.includes(record.status);
        return (
          <div>
            {isVisible && (
              <Button color="danger" variant="filled" onClick={() => handleCancel(record)}>
                Hủy
              </Button>
            )}
          </div>
        );
      },
    },
  ];
  return (
    <Table
      columns={columns}
      dataSource={transations}
      bordered
      pagination={{
        current: page,
        pageSize: pageSize || 1000,
        total: total,
        onChange: (newPage, newPageSize) => onPageChange(newPage, newPageSize),
      }}
      loading={loading}
    />
  );
};

export default TransactionHistory;
