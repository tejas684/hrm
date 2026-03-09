import { useRef, useState } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { DrawerForm, ProFormDigit, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function OtRules() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listOtRules);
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
          title="Add OT rule"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
          onFinish={async (values) => {
            try {
              await timeAttendanceApi.createOtRule({
                code: values.code,
                name: values.name,
                multiplier: values.multiplier,
                min_minutes_after_shift: values.min_minutes_after_shift ?? 0,
                is_active: values.is_active,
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
          <ProFormText name="code" label="Code" rules={[{ required: true }]} />
          <ProFormText name="name" label="Name" rules={[{ required: true }]} />
          <ProFormDigit name="multiplier" label="Multiplier" rules={[{ required: true }]} />
          <ProFormDigit name="min_minutes_after_shift" label="Min minutes after shift" min={0} initialValue={0} />
          <ProFormSwitch name="is_active" label="Active" initialValue />
        </DrawerForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Code', dataIndex: 'code' },
        { title: 'Name', dataIndex: 'name' },
        { title: 'Multiplier', dataIndex: 'multiplier', width: 100 },
        {
          title: 'Actions',
          valueType: 'option',
          width: 140,
          render: (_, row) => (
            <Space>
              <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
              <Popconfirm
                title="Delete OT rule?"
                onConfirm={async () => {
                  try {
                    await timeAttendanceApi.deleteOtRule(row.id);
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
        title="Edit OT rule"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          multiplier: editRow.multiplier,
          min_minutes_after_shift: editRow.min_minutes_after_shift,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await timeAttendanceApi.updateOtRule(editRow.id, values);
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
        <ProFormDigit name="multiplier" label="Multiplier" rules={[{ required: true }]} />
        <ProFormDigit name="min_minutes_after_shift" label="Min minutes after shift" min={0} />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
