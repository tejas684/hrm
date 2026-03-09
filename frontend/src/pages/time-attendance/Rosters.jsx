import { useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { ModalForm, ProFormDigit, ProFormDatePicker } from '@ant-design/pro-components';
import { Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Rosters() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listShiftRosters);

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      toolBarRender={() => [
        <ModalForm
          key="add"
          title="Assign shift roster"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Assign</Button>}
          onFinish={async (values) => {
            try {
              const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
              await timeAttendanceApi.assignShiftRoster({
                employee_id: values.employee_id,
                shift_id: values.shift_id,
                effective_from: formatDate(values.effective_from),
              });
              message.success('Assigned');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormDigit name="employee_id" label="Employee ID" rules={[{ required: true }]} />
          <ProFormDigit name="shift_id" label="Shift ID" rules={[{ required: true }]} />
          <ProFormDatePicker name="effective_from" label="Effective from" rules={[{ required: true }]} />
        </ModalForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
        { title: 'Shift ID', dataIndex: 'shift_id', width: 80 },
        { title: 'Effective from', dataIndex: 'effective_from', valueType: 'date' },
      ]}
    />
  );
}
