import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormText, ProFormDigit, ProFormSelect, ProFormSwitch } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Designations() {
  const actionRef = useRef();
  const request = useProTableRequest(coreHrApi.listDesignations);
  const [editRow, setEditRow] = useState(null);
  const extractItems = (res) => res?.data?.items ?? (Array.isArray(res?.data) ? res.data : []);
  const loadDepartmentsOptions = async () => {
    const res = await coreHrApi.listDepartments({ page: 1, limit: 200 });
    return extractItems(res).map((d) => ({ value: d.id, label: `${d.code} - ${d.name}` }));
  };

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
            title="Add designation"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await coreHrApi.createDesignation({
                  code: values.code,
                  title: values.title,
                  department_id: values.department_id || undefined,
                  level_rank: values.level_rank || undefined,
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
            <ProFormText name="title" label="Title" rules={[{ required: true }]} />
            <ProFormSelect name="department_id" label="Department" showSearch allowClear request={loadDepartmentsOptions} />
            <ProFormDigit name="level_rank" label="Level rank" />
            <ProFormSwitch name="is_active" label="Active" initialValue />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Title', dataIndex: 'title' },
          { title: 'Department ID', dataIndex: 'department_id', width: 120 },
          {
            title: 'Actions',
            valueType: 'option',
            width: 180,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete designation?"
                  onConfirm={async () => {
                    try {
                      await coreHrApi.deleteDesignation(row.id);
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
        title="Edit designation"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          title: editRow.title,
          department_id: editRow.department_id,
          level_rank: editRow.level_rank,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await coreHrApi.updateDesignation(editRow.id, {
              code: values.code,
              title: values.title,
              department_id: values.department_id || undefined,
              level_rank: values.level_rank || undefined,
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
        <ProFormText name="title" label="Title" rules={[{ required: true }]} />
        <ProFormSelect name="department_id" label="Department" showSearch allowClear request={loadDepartmentsOptions} />
        <ProFormDigit name="level_rank" label="Level rank" />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
