import { useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormText, ProFormDatePicker, ProFormSelect } from '@ant-design/pro-components';
import { Button, Tag, Space, Drawer, Descriptions, Table, Spin, message } from 'antd';
import { PlusOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { coreHrApi } from '../../services/api/coreHrApi';
import { authApi } from '../../services/api/authApi';
import { useProTableRequest } from '../../components/ProTableRequest';

export default function Employees() {
  const actionRef = useRef();
  const request = useProTableRequest(coreHrApi.listEmployees);
  const [editRow, setEditRow] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [jobHistory, setJobHistory] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  const toOptionalNumber = (value) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    const parsed = Number(value);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return undefined;
    }
    return parsed;
  };

  const toApiDate = (value) => {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    if (typeof value?.format === 'function') return value.format('YYYY-MM-DD');
    return value;
  };

  const extractItems = (res) => res?.data?.items ?? (Array.isArray(res?.data) ? res.data : []);
  const toOption = (value, label) => ({ value, label });
  const loadUsersOptions = async () => {
    const res = await authApi.listUsers({ page: 1, limit: 200 });
    return extractItems(res).map((u) => toOption(u.id, `${u.id} - ${u.email}`));
  };
  const loadDepartmentsOptions = async () => {
    const res = await coreHrApi.listDepartments({ page: 1, limit: 200 });
    return extractItems(res).map((d) => toOption(d.id, `${d.code} - ${d.name}`));
  };
  const loadDesignationsOptions = async () => {
    const res = await coreHrApi.listDesignations({ page: 1, limit: 200 });
    return extractItems(res).map((d) => toOption(d.id, `${d.code} - ${d.title}`));
  };
  const loadGradesOptions = async () => {
    const res = await coreHrApi.listGrades({ page: 1, limit: 200 });
    return extractItems(res).map((g) => toOption(g.id, `${g.code} - ${g.name}`));
  };
  const loadLocationsOptions = async () => {
    const res = await coreHrApi.listLocations({ page: 1, limit: 200 });
    return extractItems(res).map((l) => toOption(l.id, `${l.code} - ${l.name}`));
  };
  const loadCostCentersOptions = async () => {
    const res = await coreHrApi.listCostCenters({ page: 1, limit: 200 });
    return extractItems(res).map((c) => toOption(c.id, `${c.code} - ${c.name}`));
  };
  const loadManagersOptions = async () => {
    const res = await coreHrApi.listEmployees({ page: 1, limit: 200 });
    return extractItems(res).map((e) => toOption(e.id, `${e.employee_code} - ${e.first_name} ${e.last_name}`));
  };

  const openView = async (row) => {
    setViewId(row.id);
    setLoading(true);
    setViewData(null);
    setJobHistory([]);
    setDocuments([]);
    try {
      const [empRes, historyRes, docsRes] = await Promise.all([
        coreHrApi.getEmployeeById(row.id),
        coreHrApi.listEmployeeJobHistory(row.id).catch(() => ({ data: { items: [] } })),
        coreHrApi.listEmployeeDocuments(row.id).catch(() => ({ data: { items: [] } })),
      ]);
      setViewData(empRes?.data ?? empRes);
      setJobHistory(historyRes?.data?.items ?? (Array.isArray(historyRes?.data) ? historyRes?.data : []));
      setDocuments(docsRes?.data?.items ?? (Array.isArray(docsRes?.data) ? docsRes?.data : []));
    } catch (e) {
      message.error(e?.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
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
            title="Add employee"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
            onFinish={async (values) => {
              try {
                await coreHrApi.createEmployee({
                  employee_code: values.employee_code,
                  first_name: values.first_name,
                  last_name: values.last_name,
                  email: values.email,
                  phone: values.phone || undefined,
                  dob: toApiDate(values.dob),
                  join_date: toApiDate(values.join_date),
                  employment_type: values.employment_type || 'full_time',
                  status: values.status || undefined,
                  manager_employee_id: toOptionalNumber(values.manager_employee_id),
                  user_id: toOptionalNumber(values.user_id),
                  department_id: toOptionalNumber(values.department_id),
                  designation_id: toOptionalNumber(values.designation_id),
                  grade_id: toOptionalNumber(values.grade_id),
                  location_id: toOptionalNumber(values.location_id),
                  cost_center_id: toOptionalNumber(values.cost_center_id),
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
            <ProFormText name="employee_code" label="Employee code" rules={[{ required: true }]} />
            <ProFormText name="first_name" label="First name" rules={[{ required: true }]} />
            <ProFormText name="last_name" label="Last name" rules={[{ required: true }]} />
            <ProFormText name="email" label="Email" rules={[{ required: true, type: 'email' }]} />
            <ProFormText name="phone" label="Phone" />
            <ProFormDatePicker name="dob" label="Date of birth" />
            <ProFormDatePicker name="join_date" label="Join date" rules={[{ required: true }]} />
            <ProFormSelect name="employment_type" label="Employment type" initialValue="full_time" options={[{ label: 'Full time', value: 'full_time' }, { label: 'Part time', value: 'part_time' }, { label: 'Contract', value: 'contract' }]} />
            <ProFormSelect name="status" label="Status" initialValue="active" options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Separated', value: 'separated' }]} />
            <ProFormSelect name="department_id" label="Department" showSearch allowClear request={loadDepartmentsOptions} />
            <ProFormSelect name="designation_id" label="Designation" showSearch allowClear request={loadDesignationsOptions} />
            <ProFormSelect name="grade_id" label="Grade" showSearch allowClear request={loadGradesOptions} />
            <ProFormSelect name="location_id" label="Location" showSearch allowClear request={loadLocationsOptions} />
            <ProFormSelect name="cost_center_id" label="Cost center" showSearch allowClear request={loadCostCentersOptions} />
            <ProFormSelect name="manager_employee_id" label="Manager" showSearch allowClear request={loadManagersOptions} />
            <ProFormSelect name="user_id" label="User" showSearch allowClear request={loadUsersOptions} />
          </DrawerForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Code', dataIndex: 'employee_code', width: 120 },
          { title: 'First name', dataIndex: 'first_name' },
          { title: 'Last name', dataIndex: 'last_name' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Join date', dataIndex: 'join_date', valueType: 'date' },
          { title: 'Type', dataIndex: 'employment_type' },
          { title: 'Status', dataIndex: 'status', render: (v) => (v ? <Tag color={v === 'active' ? 'green' : 'default'}>{v}</Tag> : null) },
          { title: 'Department', dataIndex: ['department', 'name'] },
          { title: 'Designation', dataIndex: ['designation', 'title'] },
          {
            title: 'Actions',
            valueType: 'option',
            width: 160,
            render: (_, row) => (
              <Space>
                <a onClick={() => setEditRow(row)}><EditOutlined /> Edit</a>
                <a onClick={() => openView(row)}><EyeOutlined /> View</a>
              </Space>
            ),
          },
        ]}
      />
      <DrawerForm
        title="Edit employee"
        open={!!editRow}
        onOpenChange={(open) => !open && setEditRow(null)}
        initialValues={editRow ? {
          employee_code: editRow.employee_code,
          first_name: editRow.first_name,
          last_name: editRow.last_name,
          email: editRow.email,
          phone: editRow.phone,
          dob: editRow.dob,
          join_date: editRow.join_date,
          employment_type: editRow.employment_type || 'full_time',
          status: editRow.status || 'active',
          department_id: editRow.department_id,
          designation_id: editRow.designation_id,
          grade_id: editRow.grade_id,
          location_id: editRow.location_id,
          cost_center_id: editRow.cost_center_id,
          manager_employee_id: editRow.manager_employee_id,
          user_id: editRow.user_id,
        } : undefined}
        onFinish={async (values) => {
          if (!editRow) return false;
          try {
            await coreHrApi.updateEmployee(editRow.id, {
              employee_code: values.employee_code,
              first_name: values.first_name,
              last_name: values.last_name,
              email: values.email,
              phone: values.phone || undefined,
              dob: toApiDate(values.dob),
              join_date: toApiDate(values.join_date),
              employment_type: values.employment_type,
              status: values.status || undefined,
              department_id: toOptionalNumber(values.department_id),
              designation_id: toOptionalNumber(values.designation_id),
              grade_id: toOptionalNumber(values.grade_id),
              location_id: toOptionalNumber(values.location_id),
              cost_center_id: toOptionalNumber(values.cost_center_id),
              manager_employee_id: toOptionalNumber(values.manager_employee_id),
              user_id: toOptionalNumber(values.user_id),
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
        <ProFormText name="employee_code" label="Employee code" rules={[{ required: true }]} />
        <ProFormText name="first_name" label="First name" rules={[{ required: true }]} />
        <ProFormText name="last_name" label="Last name" rules={[{ required: true }]} />
        <ProFormText name="email" label="Email" rules={[{ required: true, type: 'email' }]} />
        <ProFormText name="phone" label="Phone" />
        <ProFormDatePicker name="dob" label="Date of birth" />
        <ProFormDatePicker name="join_date" label="Join date" rules={[{ required: true }]} />
        <ProFormSelect name="employment_type" label="Employment type" options={[{ label: 'Full time', value: 'full_time' }, { label: 'Part time', value: 'part_time' }, { label: 'Contract', value: 'contract' }]} />
        <ProFormSelect name="status" label="Status" options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Separated', value: 'separated' }]} />
        <ProFormSelect name="department_id" label="Department" showSearch allowClear request={loadDepartmentsOptions} />
        <ProFormSelect name="designation_id" label="Designation" showSearch allowClear request={loadDesignationsOptions} />
        <ProFormSelect name="grade_id" label="Grade" showSearch allowClear request={loadGradesOptions} />
        <ProFormSelect name="location_id" label="Location" showSearch allowClear request={loadLocationsOptions} />
        <ProFormSelect name="cost_center_id" label="Cost center" showSearch allowClear request={loadCostCentersOptions} />
        <ProFormSelect name="manager_employee_id" label="Manager" showSearch allowClear request={loadManagersOptions} />
        <ProFormSelect name="user_id" label="User" showSearch allowClear request={loadUsersOptions} />
      </DrawerForm>
      <Drawer
        title={viewData ? `${viewData.first_name} ${viewData.last_name}` : 'Employee'}
        open={!!viewId}
        onClose={() => setViewId(null)}
        width={640}
      >
        {loading ? (
          <Spin />
        ) : (
          <>
            {viewData && (
              <Descriptions column={1} bordered size="small" style={{ marginBottom: 16 }}>
                <Descriptions.Item label="Code">{viewData.employee_code}</Descriptions.Item>
                <Descriptions.Item label="Email">{viewData.email}</Descriptions.Item>
                <Descriptions.Item label="Join date">{viewData.join_date}</Descriptions.Item>
                <Descriptions.Item label="Status">{viewData.status}</Descriptions.Item>
              </Descriptions>
            )}
            <h4>Job history</h4>
            <Table dataSource={jobHistory} rowKey="id" size="small" columns={[{ title: 'Designation', dataIndex: 'designation' }, { title: 'From', dataIndex: 'start_date' }, { title: 'To', dataIndex: 'end_date' }]} pagination={false} />
            <h4 style={{ marginTop: 16 }}>Documents</h4>
            <Table dataSource={documents} rowKey="id" size="small" columns={[{ title: 'Type', dataIndex: 'document_type' }, { title: 'Expiry', dataIndex: 'expiry_date' }]} pagination={false} />
          </>
        )}
      </Drawer>
    </>
  );
}
