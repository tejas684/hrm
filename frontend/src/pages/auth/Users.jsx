import { useEffect, useRef, useState } from 'react';
import { ProTable, ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-components';
import { Button, Tag, Space, message, Popconfirm, Form } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { authApi } from '../../services/api/authApi';
import { useProTableRequest } from '../../components/ProTableRequest';

const getRoleTagStyle = (roleName) => {
  const normalized = String(roleName || '').toLowerCase();

  if (normalized.includes('super admin') || normalized.includes('admin')) {
    return { background: '#fee2e2', borderColor: '#fca5a5', color: '#7f1d1d', fontWeight: 700 };
  }
  if (normalized.includes('manager')) {
    return { background: '#dbeafe', borderColor: '#93c5fd', color: '#1e3a8a', fontWeight: 700 };
  }
  if (normalized.includes('employee')) {
    return { background: '#dcfce7', borderColor: '#86efac', color: '#14532d', fontWeight: 700 };
  }
  return { background: '#f1f5f9', borderColor: '#cbd5e1', color: '#0f172a', fontWeight: 700 };
};

export default function Users() {
  const actionRef = useRef();
  const request = useProTableRequest((params) => authApi.listUsers(params));
  const [assignRoleForm] = Form.useForm();
  const [assignRoleUser, setAssignRoleUser] = useState(null);
  const [rolesOptions, setRolesOptions] = useState([]);
  const [editUser, setEditUser] = useState(null);

  const reload = () => actionRef.current?.reload();

  const openAssignRole = async (row) => {
    setAssignRoleUser(row);
    try {
      const res = await authApi.listRoles();
      const list = res?.data?.items ?? (Array.isArray(res?.data) ? res?.data : []);
      setRolesOptions(list.map((r) => ({ label: r.name, value: r.name })));
    } catch (e) {
      message.error('Failed to load roles');
    }
  };

  useEffect(() => {
    if (assignRoleUser) {
      assignRoleForm.setFieldsValue({
        user_id: assignRoleUser.id,
        role_name: assignRoleUser.roles?.[0]?.name,
      });
      return;
    }
    assignRoleForm.resetFields();
  }, [assignRoleForm, assignRoleUser]);

  return (
    <>
      <ProTable
        actionRef={actionRef}
        request={request}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <ModalForm
            key="invite"
            title="Invite user"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Invite</Button>}
            onFinish={async (values) => {
              try {
                await authApi.createInvite({ email: values.email, role_name: values.role_name });
                message.success('Invite sent');
                reload();
                return true;
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
                return false;
              }
            }}
          >
            <ProFormText name="email" label="Email" rules={[{ required: true, type: 'email' }]} />
            <ProFormText name="role_name" label="Role name" rules={[{ required: true }]} />
          </ModalForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Active', dataIndex: 'is_active', render: (v) => (v ? <Tag color="green">Yes</Tag> : <Tag color="red">No</Tag>) },
          {
            title: 'Roles',
            dataIndex: 'roles',
            render: (roles) =>
              (roles || []).map((r) => (
                <Tag key={r.id} style={getRoleTagStyle(r.name)}>
                  {r.name}
                </Tag>
              )),
          },
          { title: 'Last login', dataIndex: 'last_login', valueType: 'dateTime' },
          {
            title: 'Actions',
            valueType: 'option',
            render: (_, row) => (
              <Space>
                <a onClick={() => openAssignRole(row)}>Assign role</a>
                <a onClick={() => setEditUser(row)}>Edit</a>
                <Popconfirm
                  title="Delete user?"
                  onConfirm={async () => {
                    try {
                      await authApi.deleteUser(row.id);
                      message.success('Deleted');
                      reload();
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
      <ModalForm
        title="Assign role"
        form={assignRoleForm}
        open={!!assignRoleUser}
        onOpenChange={(open) => !open && setAssignRoleUser(null)}
        modalProps={{ destroyOnClose: true }}
        onFinish={async (values) => {
          if (!assignRoleUser) return false;
          try {
            await authApi.assignRole({ user_id: assignRoleUser.id, role_name: values.role_name });
            message.success('Role assigned');
            setAssignRoleUser(null);
            reload();
            return true;
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
            return false;
          }
        }}
      >
        <ProFormText name="user_id" label="User ID" disabled />
        <ProFormSelect name="role_name" label="Role" options={rolesOptions} rules={[{ required: true }]} />
      </ModalForm>
      <ModalForm
        title="Edit user"
        open={!!editUser}
        onOpenChange={(open) => !open && setEditUser(null)}
        initialValues={editUser ? { email: editUser.email, is_active: editUser.is_active } : undefined}
        onFinish={async (values) => {
          if (!editUser) return false;
          try {
            await authApi.updateUser(editUser.id, { email: values.email, is_active: values.is_active });
            message.success('Updated');
            setEditUser(null);
            reload();
            return true;
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
            return false;
          }
        }}
      >
        <ProFormText name="email" label="Email" rules={[{ required: true, type: 'email' }]} />
        <ProFormSelect name="is_active" label="Active" options={[{ label: 'Yes', value: true }, { label: 'No', value: false }]} rules={[{ required: true }]} />
      </ModalForm>
    </>
  );
}
