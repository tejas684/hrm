import { useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { ModalForm, ProFormDatePicker, ProFormDigit, ProFormTextArea } from '@ant-design/pro-components';
import { Button, Tag, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function LeaveApplications() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listLeaveApplications);

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      toolBarRender={() => [
        <ModalForm
          key="add"
          title="Apply leave"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Apply</Button>}
          onFinish={async (values) => {
            try {
              const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
              await timeAttendanceApi.createLeaveApplication({
                employee_id: values.employee_id,
                leave_type_id: values.leave_type_id,
                from_date: formatDate(values.from_date),
                to_date: formatDate(values.to_date),
                total_days: values.total_days,
                reason: values.reason || undefined,
              });
              message.success('Applied');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormDigit name="employee_id" label="Employee ID" rules={[{ required: true }]} />
          <ProFormDigit name="leave_type_id" label="Leave type ID" rules={[{ required: true }]} />
          <ProFormDatePicker name="from_date" label="From date" rules={[{ required: true }]} />
          <ProFormDatePicker name="to_date" label="To date" rules={[{ required: true }]} />
          <ProFormDigit name="total_days" label="Total days" rules={[{ required: true }]} />
          <ProFormTextArea name="reason" label="Reason" />
        </ModalForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
        { title: 'Leave type ID', dataIndex: 'leave_type_id', width: 100 },
        { title: 'From', dataIndex: 'from_date', valueType: 'date' },
        { title: 'To', dataIndex: 'to_date', valueType: 'date' },
        { title: 'Days', dataIndex: 'total_days', width: 80 },
        {
          title: 'Status',
          dataIndex: 'status',
          render: (v) => (v ? <Tag color={v === 'approved' ? 'green' : v === 'rejected' ? 'red' : 'blue'}>{v}</Tag> : null),
        },
        {
          title: 'Actions',
          valueType: 'option',
          render: (_, row) => {
            const normalizedStatus = String(row?.status || '').trim().toLowerCase();

            return normalizedStatus === 'pending' ? (
              <Space>
                <a
                  onClick={async () => {
                    try {
                      await timeAttendanceApi.approveLeaveApplication(row.id);
                      message.success('Approved');
                      actionRef.current?.reload();
                    } catch (e) {
                      const apiMessage = e?.response?.data?.message || 'Failed';
                      if (String(apiMessage).toLowerCase().includes('leave balance')) {
                        message.error(`${apiMessage} Please initialize leave balance first.`);
                      } else {
                        message.error(apiMessage);
                      }
                    }
                  }}
                >
                  Approve
                </a>
                <a
                  onClick={async () => {
                    try {
                      await timeAttendanceApi.rejectLeaveApplication(row.id);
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
