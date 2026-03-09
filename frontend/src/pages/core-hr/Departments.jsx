import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormText, ProFormSelect, ProFormSwitch } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Departments() {
  const actionRef = useRef();
  const request = useProTableRequest(coreHrApi.listDepartments);
  const [editRow, setEditRow] = useState(null);
  const extractItems = (res) => res?.data?.items ?? (Array.isArray(res?.data) ? res.data : []);
  const toOption = (value, label) => ({ value, label });
  const loadDepartmentsOptions = async () => {
    const res = await coreHrApi.listDepartments({ page: 1, limit: 200 });
    return extractItems(res).map((d) => toOption(d.id, `${d.code} - ${d.name}`));
  };
  const loadLocationsOptions = async () => {
    const res = await coreHrApi.listLocations({ page: 1, limit: 200 });
    return extractItems(res).map((l) => toOption(l.id, `${l.code} - ${l.name}`));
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
            title="Add department"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await coreHrApi.createDepartment({
                  code: values.code,
                  name: values.name,
                  parent_department_id: values.parent_department_id || undefined,
                  location_id: values.location_id || undefined,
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
            <ProFormSelect name="parent_department_id" label="Parent department" showSearch allowClear request={loadDepartmentsOptions} />
            <ProFormSelect name="location_id" label="Location" showSearch allowClear request={loadLocationsOptions} />
            <ProFormSwitch name="is_active" label="Active" initialValue />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Name', dataIndex: 'name' },
          { title: 'Parent ID', dataIndex: 'parent_department_id', width: 100 },
          { title: 'Location ID', dataIndex: 'location_id', width: 100 },
          {
            title: 'Actions',
            valueType: 'option',
            width: 180,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete department?"
                  onConfirm={async () => {
                    try {
                      await coreHrApi.deleteDepartment(row.id);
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
        title="Edit department"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          parent_department_id: editRow.parent_department_id,
          location_id: editRow.location_id,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await coreHrApi.updateDepartment(editRow.id, values);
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
        <ProFormSelect name="parent_department_id" label="Parent department" showSearch allowClear request={loadDepartmentsOptions} />
        <ProFormSelect name="location_id" label="Location" showSearch allowClear request={loadLocationsOptions} />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
