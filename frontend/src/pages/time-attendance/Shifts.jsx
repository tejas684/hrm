import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDigit, ProFormSwitch, ProFormText, ProFormTimePicker } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

const timeToStr = (t) => {
  if (!t) return '';
  if (typeof t === 'string') return t;
  if (t.format) return t.format('HH:mm:ss');
  if (t.$d) return t.$d.toTimeString?.()?.slice(0, 8) ?? '';
  return String(t);
};

export default function Shifts() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listShifts);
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
            title="Add shift"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await timeAttendanceApi.createShift({
                  code: values.code,
                  name: values.name,
                  start_time: timeToStr(values.start_time),
                  end_time: timeToStr(values.end_time),
                  break_minutes: values.break_minutes ?? 0,
                  grace_in_minutes: values.grace_in_minutes ?? 0,
                  grace_out_minutes: values.grace_out_minutes ?? 0,
                  is_night_shift: values.is_night_shift,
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
            <ProFormTimePicker name="start_time" label="Start time" rules={[{ required: true }]} />
            <ProFormTimePicker name="end_time" label="End time" rules={[{ required: true }]} />
            <ProFormDigit name="break_minutes" label="Break minutes" min={0} initialValue={0} />
            <ProFormDigit name="grace_in_minutes" label="Grace in minutes" min={0} initialValue={0} />
            <ProFormDigit name="grace_out_minutes" label="Grace out minutes" min={0} initialValue={0} />
            <ProFormSwitch name="is_night_shift" label="Night shift" />
            <ProFormSwitch name="is_active" label="Active" initialValue />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Name', dataIndex: 'name' },
          { title: 'Start time', dataIndex: 'start_time' },
          { title: 'End time', dataIndex: 'end_time' },
          {
            title: 'Actions',
            valueType: 'option',
            width: 180,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete shift?"
                  onConfirm={async () => {
                    try {
                      await timeAttendanceApi.deleteShift(row.id);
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
        title="Edit shift"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          break_minutes: editRow.break_minutes,
          grace_in_minutes: editRow.grace_in_minutes,
          grace_out_minutes: editRow.grace_out_minutes,
          is_night_shift: editRow.is_night_shift,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await timeAttendanceApi.updateShift(editRow.id, {
              code: values.code,
              name: values.name,
              start_time: timeToStr(values.start_time) || editRow.start_time,
              end_time: timeToStr(values.end_time) || editRow.end_time,
              break_minutes: values.break_minutes,
              grace_in_minutes: values.grace_in_minutes,
              grace_out_minutes: values.grace_out_minutes,
              is_night_shift: values.is_night_shift,
              is_active: values.is_active,
            });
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
        <ProFormTimePicker name="start_time" label="Start time" />
        <ProFormTimePicker name="end_time" label="End time" />
        <ProFormDigit name="break_minutes" label="Break minutes" min={0} />
        <ProFormDigit name="grace_in_minutes" label="Grace in minutes" min={0} />
        <ProFormDigit name="grace_out_minutes" label="Grace out minutes" min={0} />
        <ProFormSwitch name="is_night_shift" label="Night shift" />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
