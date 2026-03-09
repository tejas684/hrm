import { useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Attendance() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listAttendance);

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
        { title: 'Date', dataIndex: 'date', valueType: 'date' },
        { title: 'Check in', dataIndex: 'check_in' },
        { title: 'Check out', dataIndex: 'check_out' },
      ]}
    />
  );
}
