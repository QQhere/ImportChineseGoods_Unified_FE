import { Flex, Timeline } from 'antd';
import { useEffect, useState } from 'react';

import formatDate from '@shared/utils/formatDate';
import statusTagMapping from '@shared/components/ui/Tag';

function BonusOrder({ data }) {
  const [histories, setHistories] = useState([]);

  useEffect(() => {
    setHistories(
      data.histories?.map((history) => {
        const StatusTag = statusTagMapping[history?.status];
        return {
          key: history.id,
          label: `${formatDate(history.create_at)} ${history?.employee ? `by ${history.employee.name}` : ''}`,
          children: StatusTag ? <StatusTag /> : history?.status,
        };
      })
    );
  }, [data, data.histories]);

  return (
    <Flex vertical>
      <div>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Lịch sử đơn hàng</h2>
        <Timeline mode="right" items={histories} style={{ width: '100%' }} />
      </div>
    </Flex>
  );
}

export default BonusOrder;
