import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDatePicker, ProFormDigit, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Holidays() {
  const actionRef = useRef();
  const request = useProTableRequest(timeAttendanceApi.listHolidays);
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
            title="Add holiday"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
                await timeAttendanceApi.createHoliday({
                  location_id: values.location_id || undefined,
                  date: formatDate(values.date),
                  name: values.name,
                  is_optional: values.is_optional,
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
            <ProFormDigit name="location_id" label="Location ID (optional)" />
            <ProFormDatePicker name="date" label="Date" rules={[{ required: true }]} />
            <ProFormText name="name" label="Name" rules={[{ required: true }]} />
            <ProFormSwitch name="is_optional" label="Optional holiday" />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Date', dataIndex: 'date', valueType: 'date' },
          { title: 'Name', dataIndex: 'name' },
          {
            title: 'Actions',
            valueType: 'option',
            width: 140,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete holiday?"
                  onConfirm={async () => {
                    try {
                      await timeAttendanceApi.deleteHoliday(row.id);
                      message.success('Deleted');
                      actionRef.current?.reload();
                    } catch (e) {
                      message.error(e?.response?.data?.message || 'Failed');
                    }
                  }}
                >
                  <a style={{ color: 'red' }}>Delete</a>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <DrawerForm
        title="Edit holiday"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          location_id: editRow.location_id,
          date: editRow.date,
          name: editRow.name,
          is_optional: editRow.is_optional,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            const formatDate = (v) => (v?.format ? v.format('YYYY-MM-DD') : v);
            await timeAttendanceApi.updateHoliday(editRow.id, {
              location_id: values.location_id || undefined,
              date: formatDate(values.date),
              name: values.name,
              is_optional: values.is_optional,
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
        <ProFormDigit name="location_id" label="Location ID (optional)" />
        <ProFormDatePicker name="date" label="Date" rules={[{ required: true }]} />
        <ProFormText name="name" label="Name" rules={[{ required: true }]} />
        <ProFormSwitch name="is_optional" label="Optional holiday" />
      </DrawerForm>
    </>
  );
}
