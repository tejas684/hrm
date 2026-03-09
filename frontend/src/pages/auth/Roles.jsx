import { useRef } from 'react';
import { ProTable, ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-components';
import { Button, Tag, message } from 'antd';
import { authApi } from '../../services/api/authApi';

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
  if (normalized.includes('hr')) {
    return { background: '#fef3c7', borderColor: '#fcd34d', color: '#92400e', fontWeight: 700 };
  }
  return { background: '#f1f5f9', borderColor: '#cbd5e1', color: '#0f172a', fontWeight: 700 };
};

const getPermissionTagStyle = (permissionName) => {
  const name = String(permissionName || '').toUpperCase();
  if (name.startsWith('VIEW_')) {
    return { background: '#e0f2fe', borderColor: '#7dd3fc', color: '#0c4a6e', fontWeight: 700 };
  }
  if (name.startsWith('CREATE_') || name.startsWith('MANAGE_') || name.startsWith('ASSIGN_') || name.startsWith('RUN_')) {
    return { background: '#dcfce7', borderColor: '#86efac', color: '#14532d', fontWeight: 700 };
  }
  if (name.startsWith('APPROVE_')) {
    return { background: '#ede9fe', borderColor: '#c4b5fd', color: '#4c1d95', fontWeight: 700 };
  }
  return { background: '#f8fafc', borderColor: '#cbd5e1', color: '#0f172a', fontWeight: 700 };
};

export default function Roles() {
  const actionRef = useRef();

  const request = async () => {
    try {
      const res = await authApi.listRoles();
      const raw = res?.data ?? res;
      const data = Array.isArray(raw?.items) ? raw.items : (Array.isArray(raw) ? raw : []);
      return { data, success: true };
    } catch (e) {
      message.error(e?.response?.data?.message || 'Failed to load roles');
      return { data: [], success: false };
    }
  };

  const rolesForSelect = async () => {
    const res = await authApi.listRoles();
    const raw = res?.data ?? res;
    const list = Array.isArray(raw?.items) ? raw.items : (Array.isArray(raw) ? raw : []);
    return list.map((r) => ({ label: r.name, value: r.name }));
  };

  return (
    <ProTable
      actionRef={actionRef}
      request={request}
      rowKey="id"
      search={false}
      toolBarRender={() => [
        <ModalForm
          key="role"
          title="Create role"
          trigger={<Button type="primary">Create role</Button>}
          onFinish={async (values) => {
            try {
              await authApi.createRole(values);
              message.success('Role created');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormText name="name" label="Role name" rules={[{ required: true }]} />
        </ModalForm>,
        <ModalForm
          key="perm"
          title="Create permission"
          trigger={<Button>Create permission</Button>}
          onFinish={async (values) => {
            try {
              await authApi.createPermission(values);
              message.success('Permission created');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormText name="name" label="Permission name" rules={[{ required: true }]} />
        </ModalForm>,
        <ModalForm
          key="assign"
          title="Assign permission to role"
          trigger={<Button>Assign permission to role</Button>}
          onFinish={async (values) => {
            try {
              await authApi.assignPermissionToRole({ role_name: values.role_name, permission_name: values.permission_name });
              message.success('Permission assigned');
              actionRef.current?.reload();
              return true;
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
              return false;
            }
          }}
        >
          <ProFormSelect name="role_name" label="Role" request={rolesForSelect} rules={[{ required: true }]} />
          <ProFormText name="permission_name" label="Permission name" rules={[{ required: true }]} />
        </ModalForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        {
          title: 'Name',
          dataIndex: 'name',
          render: (value) => (
            <Tag style={getRoleTagStyle(value)}>
              {value}
            </Tag>
          ),
        },
        { title: 'Description', dataIndex: 'description' },
        {
          title: 'Permissions',
          dataIndex: 'permissions',
          render: (p) =>
            (p || []).map((x) => (
              <Tag key={x.id} style={getPermissionTagStyle(x.name)}>
                {x.name}
              </Tag>
            )),
        },
      ]}
    />
  );
}
