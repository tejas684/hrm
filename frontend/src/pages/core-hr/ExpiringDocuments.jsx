import { useMemo, useRef, useState } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { Button, InputNumber, Space, Typography } from 'antd';
import { FileSearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function ExpiringDocuments() {
  const actionRef = useRef();
  const requestBase = useProTableRequest(coreHrApi.listExpiringDocuments);
  const [days, setDays] = useState(30);

  const request = useMemo(() => {
    return async (params) => requestBase({ ...params, days });
  }, [requestBase, days]);

  return (
    <>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        Expiring documents
      </Typography.Title>
      <ProTable
        actionRef={actionRef}
        request={request}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <Space key="filters">
            <span>Next</span>
            <InputNumber min={1} max={365} value={days} onChange={(v) => setDays(v ?? 30)} />
            <span>days</span>
            <Button
              icon={<FileSearchOutlined />}
              onClick={() => actionRef.current?.reload()}
              type="primary"
            >
              Apply
            </Button>
            <Button icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
              Refresh
            </Button>
          </Space>,
        ]}
        columns={[
          { title: 'Expiry date', dataIndex: 'expiry_date', valueType: 'date', width: 140 },
          { title: 'Type', dataIndex: 'document_type', width: 160 },
          { title: 'Name', dataIndex: 'document_name' },
          { title: 'Employee code', dataIndex: ['employee', 'employee_code'], width: 140 },
          {
            title: 'Employee',
            render: (_, row) => {
              const e = row?.employee;
              if (!e) return '-';
              return `${e.first_name || ''} ${e.last_name || ''}`.trim() || `#${e.id}`;
            },
          },
          { title: 'Email', dataIndex: ['employee', 'email'] },
        ]}
      />
    </>
  );
}

