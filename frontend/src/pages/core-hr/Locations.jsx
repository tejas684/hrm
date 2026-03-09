import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Locations() {
  const actionRef = useRef();
  const request = useProTableRequest(coreHrApi.listLocations);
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
            title="Add location"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await coreHrApi.createLocation(values);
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
            <ProFormText name="address_line1" label="Address line 1" />
            <ProFormText name="city" label="City" />
            <ProFormText name="state" label="State" />
            <ProFormText name="country" label="Country" />
            <ProFormText name="postal_code" label="Postal code" />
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
                  title="Delete location?"
                  onConfirm={async () => {
                    try {
                      await coreHrApi.deleteLocation(row.id);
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
        title="Edit location"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          address_line1: editRow.address_line1,
          city: editRow.city,
          state: editRow.state,
          country: editRow.country,
          postal_code: editRow.postal_code,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await coreHrApi.updateLocation(editRow.id, values);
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
        <ProFormText name="address_line1" label="Address line 1" />
        <ProFormText name="city" label="City" />
        <ProFormText name="state" label="State" />
        <ProFormText name="country" label="Country" />
        <ProFormText name="postal_code" label="Postal code" />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
