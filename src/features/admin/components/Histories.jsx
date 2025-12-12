import { Button, Divider, Flex, notification, Timeline, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
const { Text } = Typography;

import formatDate from '@shared/utils/formatDate';

import statusTagMapping from '@shared/components/ui/Tag';

function Histories({ data }) {
  const [histories, setHistories] = useState([]);

  useEffect(() => {
    setHistories(
      data?.map((history) => {
        const StatusTag = statusTagMapping[history?.status];
        return {
          key: history.id,
          label: `${formatDate(history.create_at)} ${history?.employee ? `by ${history.employee.name}` : ''}`,
          children: StatusTag ? <StatusTag /> : history?.status,
        };
      })
    );
  }, [data]);

  return (
    <Flex vertical justify="center" style={{ width: '350px', marginTop: '20px' }}>
      <Timeline mode="right" items={histories} style={{ width: '100%' }} />
    </Flex>
  );
}

export default Histories;
