import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDigit, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function LeaveTypes() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listLeaveTypes);
  const [editRow, setEditRow] = useState(null);

  return (
    <>
      <ProTable
        actionRef={actionRef}
        request={request}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <DrawerForm
            key="add"
            title="Add leave type"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await timeAttendanceApi.createLeaveType(values);
                message.success('Created');
                actionRef.current?.reload();
                return true;
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
                return false;
              }
            }}
          >
            <ProFormText name="code" label="Code" rules={[{ required: true }]} />
            <ProFormText name="name" label="Name" rules={[{ required: true }]} />
            <ProFormSwitch name="is_paid" label="Paid leave" initialValue />
            <ProFormDigit name="max_days_per_year" label="Max days per year" min={0} />
            <ProFormDigit name="carry_forward_days" label="Carry forward days" min={0} initialValue={0} />
            <ProFormSwitch name="encashable" label="Encashable" />
            <ProFormSwitch name="is_active" label="Active" initialValue />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Name', dataIndex: 'name' },
          {
            title: 'Actions',
            valueType: 'option',
            width: 180,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete leave type?"
                  onConfirm={async () => {
                    try {
                      await timeAttendanceApi.deleteLeaveType(row.id);
                      message.success('Deleted');
                      actionRef.current?.reload();
                    } catch (e) {
                      message.error(e?.response?.data?.message || 'Failed');
                    }
                  }}
                >
                  <a style={{ color: 'red' }}><DeleteOutlined /> Delete</a>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <DrawerForm
        title="Edit leave type"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          is_paid: editRow.is_paid,
          max_days_per_year: editRow.max_days_per_year,
          carry_forward_days: editRow.carry_forward_days,
          encashable: editRow.encashable,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await timeAttendanceApi.updateLeaveType(editRow.id, values);
            message.success('Updated');
            setEditRow(null);
            actionRef.current?.reload();
            return true;
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
            return false;
          }
        }}
      >
        <ProFormText name="code" label="Code" rules={[{ required: true }]} />
        <ProFormText name="name" label="Name" rules={[{ required: true }]} />
        <ProFormSwitch name="is_paid" label="Paid leave" />
        <ProFormDigit name="max_days_per_year" label="Max days per year" min={0} />
        <ProFormDigit name="carry_forward_days" label="Carry forward days" min={0} />
        <ProFormSwitch name="encashable" label="Encashable" />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
