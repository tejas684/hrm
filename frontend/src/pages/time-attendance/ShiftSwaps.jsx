import { useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { ModalForm, ProFormDigit, ProFormDatePicker } from '@ant-design/pro-components';
import { Button, Tag, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function ShiftSwaps() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listShiftSwapRequests);

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      toolBarRender={() => [
        <ModalForm
          key="add"
          title="Request shift swap"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Request</Button>}
          onFinish={async (values) => {
            try {
              const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
              await timeAttendanceApi.createShiftSwapRequest({
                employee_id: values.employee_id,
                from_date: formatDate(values.from_date),
                to_date: formatDate(values.to_date),
                requested_shift_id: values.requested_shift_id,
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
          <ProFormDatePicker name="from_date" label="From date" rules={[{ required: true }]} />
          <ProFormDatePicker name="to_date" label="To date" rules={[{ required: true }]} />
          <ProFormDigit name="requested_shift_id" label="Requested shift ID" rules={[{ required: true }]} />
        </ModalForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
        { title: 'From date', dataIndex: 'from_date', valueType: 'date' },
        { title: 'To date', dataIndex: 'to_date', valueType: 'date' },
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
                      await timeAttendanceApi.approveShiftSwapRequest(row.id);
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
                      await timeAttendanceApi.rejectShiftSwapRequest(row.id);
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
