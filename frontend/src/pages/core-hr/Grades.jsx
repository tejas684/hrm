import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDigit, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Grades() {
  const actionRef = useRef();
  const request = useProTableRequest(coreHrApi.listGrades);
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
            title="Add grade"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await coreHrApi.createGrade(values);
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
            <ProFormDigit name="level_order" label="Level order" />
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
                  title="Delete grade?"
                  onConfirm={async () => {
                    try {
                      await coreHrApi.deleteGrade(row.id);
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
        title="Edit grade"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          level_order: editRow.level_order,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await coreHrApi.updateGrade(editRow.id, values);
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
        <ProFormDigit name="level_order" label="Level order" />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
