import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDigit, ProFormSelect, ProFormSwitch, ProFormText } from '@ant-design/pro-components';
import { Button, Popconfirm, Space, Tag, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { payrollApi } from '../../services/api/payrollApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function PayComponents() {
  const actionRef = useRef();
  const request = useProTableRequest(payrollApi.listPayComponents);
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
            title="Add pay component"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await payrollApi.createPayComponent({
                  code: values.code,
                  name: values.name,
                  type: values.type,
                  is_statutory: values.is_statutory,
                  taxable: values.taxable,
                  default_percent: values.default_percent ?? null,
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
            <ProFormSelect name="type" label="Type" rules={[{ required: true }]} options={[{ label: 'Earning', value: 'earning' }, { label: 'Deduction', value: 'deduction' }]} />
            <ProFormSwitch name="is_statutory" label="Statutory component" />
            <ProFormSwitch name="taxable" label="Taxable" initialValue />
            <ProFormDigit name="default_percent" label="Default percent" min={0} />
            <ProFormSwitch name="is_active" label="Active" initialValue />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Name', dataIndex: 'name' },
          { title: 'Type', dataIndex: 'type', render: (v) => (v ? <Tag color={v === 'earning' ? 'green' : 'orange'}>{v}</Tag> : null) },
          {
            title: 'Actions',
            valueType: 'option',
            width: 180,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <Popconfirm
                  title="Delete pay component?"
                  onConfirm={async () => {
                    try {
                      await payrollApi.deletePayComponent(row.id);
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
        title="Edit pay component"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          code: editRow.code,
          name: editRow.name,
          type: editRow.type,
          is_statutory: editRow.is_statutory,
          taxable: editRow.taxable,
          default_percent: editRow.default_percent,
          is_active: editRow.is_active,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await payrollApi.updatePayComponent(editRow.id, values);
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
        <ProFormSelect name="type" label="Type" rules={[{ required: true }]} options={[{ label: 'Earning', value: 'earning' }, { label: 'Deduction', value: 'deduction' }]} />
        <ProFormSwitch name="is_statutory" label="Statutory component" />
        <ProFormSwitch name="taxable" label="Taxable" />
        <ProFormDigit name="default_percent" label="Default percent" min={0} />
        <ProFormSwitch name="is_active" label="Active" />
      </DrawerForm>
    </>
  );
}
