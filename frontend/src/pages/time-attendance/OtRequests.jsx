import { useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { ModalForm, ProFormDigit, ProFormDatePicker } from '@ant-design/pro-components';
import { Button, Tag, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function OtRequests() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listOtRequests);

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      toolBarRender={() => [
        <ModalForm
          key="add"
          title="Create OT request"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Request OT</Button>}
          onFinish={async (values) => {
            try {
              const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
              await timeAttendanceApi.createOtRequest({
                employee_id: values.employee_id,
                date: formatDate(values.date),
                requested_minutes: values.requested_minutes,
              });
              message.success('Created');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormDigit name="employee_id" label="Employee ID" rules={[{ required: true }]} />
          <ProFormDatePicker name="date" label="Date" rules={[{ required: true }]} />
          <ProFormDigit name="requested_minutes" label="Requested minutes" rules={[{ required: true }]} />
        </ModalForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
        { title: 'Date', dataIndex: 'date', valueType: 'date' },
        { title: 'Minutes', dataIndex: 'requested_minutes', width: 80 },
        {
          title: 'Status',
          dataIndex: 'status',
          render: (v) => (v ? <Tag color={v === 'approved' ? 'green' : v === 'rejected' ? 'red' : 'blue'}>{v}</Tag> : null),
        },
        {
          title: 'Actions',
          valueType: 'option',
          render: (_, row) => {
            const status = String(row?.status || '').trim().toLowerCase();
            return status === 'pending' ? (
              <Space>
                <a
                  onClick={async () => {
                    try {
                      await timeAttendanceApi.approveOtRequest(row.id);
                      message.success('Approved');
                      actionRef.current?.reload();
                    } catch (e) {
                      message.error(e?.response?.data?.message || 'Failed');
                    }
                  }}
                >
                  Approve
                </a>
                <a
                  onClick={async () => {
                    try {
                      await timeAttendanceApi.rejectOtRequest(row.id);
                      message.success('Rejected');
                      actionRef.current?.reload();
                    } catch (e) {
                      message.error(e?.response?.data?.message || 'Failed');
                    }
                  }}
                >
                  Reject
                </a>
              </Space>
            ) : (
              <span style={{ color: '#999' }}>No actions</span>
            );
          },
        },
      ]}
    />
  );
}
