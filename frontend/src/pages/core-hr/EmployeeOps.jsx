import { useEffect, useState } from 'react';
import {
  Button, Card, Descriptions, Form, Input, Modal, Popconfirm, Select, Space, Table, Tag, message,
} from 'antd';
import { coreHrApi } from '../../services/api/coreHrApi';

export default function EmployeeOps() {
  const [employeeId, setEmployeeId] = useState();
  const [statusData, setStatusData] = useState(null);
  const [jobHistory, setJobHistory] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [docEdit, setDocEdit] = useState(null);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [designationOptions, setDesignationOptions] = useState([]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [deptRes, desigRes] = await Promise.all([
          coreHrApi.listDepartments({ page: 1, limit: 200 }),
          coreHrApi.listDesignations({ page: 1, limit: 200 }),
        ]);
        const departments = deptRes?.data?.items ?? (Array.isArray(deptRes?.data) ? deptRes.data : []);
        const designations = desigRes?.data?.items ?? (Array.isArray(desigRes?.data) ? desigRes.data : []);
        setDepartmentOptions(departments.map((d) => ({ value: d.id, label: `${d.code} - ${d.name}` })));
        setDesignationOptions(designations.map((d) => ({ value: d.id, label: `${d.code} - ${d.title}` })));
      } catch (_e) {
        // Keep form usable even if lookup API fails.
      }
    };
    loadOptions();
  }, []);

  const loadEmployeeData = async () => {
    if (!employeeId) {
      message.warning('Enter employee ID');
      return;
    }
    setLoading(true);
    try {
      const [empRes, historyRes, docsRes] = await Promise.all([
        coreHrApi.getEmployeeById(employeeId),
        coreHrApi.listEmployeeJobHistory(employeeId),
        coreHrApi.listEmployeeDocuments(employeeId),
      ]);
      setStatusData(empRes?.data || empRes);
      const history = historyRes?.data?.items ?? (Array.isArray(historyRes?.data) ? historyRes.data : []);
      const docs = docsRes?.data?.items ?? (Array.isArray(docsRes?.data) ? docsRes.data : []);
      setJobHistory(history);
      setDocuments(docs);
      message.success('Loaded');
    } catch (e) {
      message.error(e?.response?.data?.message || 'Failed to load employee data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card title="Employee Lookup">
        <Space wrap>
          <Input
            type="number"
            min={1}
            placeholder="Employee ID"
            value={employeeId ?? ''}
            onChange={(e) => setEmployeeId(e.target.value ? Number(e.target.value) : undefined)}
            style={{ width: 180 }}
          />
          <Button type="primary" loading={loading} onClick={loadEmployeeData}>Load</Button>
        </Space>
      </Card>

      <Card title="Update Employee Status">
        <Form layout="inline" onFinish={async (values) => {
          if (!employeeId) return;
          try {
            await coreHrApi.updateEmployeeStatus(employeeId, { status: values.status });
            message.success('Status updated');
            loadEmployeeData();
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
          }
        }}>
          <Form.Item name="status" rules={[{ required: true }]} initialValue={statusData?.status}>
            <Input placeholder="active / inactive / separated" />
          </Form.Item>
          <Button htmlType="submit">Update status</Button>
        </Form>
        {statusData && (
          <Descriptions bordered size="small" column={2} style={{ marginTop: 12 }}>
            <Descriptions.Item label="Code">{statusData.employee_code}</Descriptions.Item>
            <Descriptions.Item label="Current status">
              <Tag color={statusData.status === 'active' ? 'green' : 'default'}>{statusData.status}</Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <Card title="Job History">
        <Form layout="inline" onFinish={async (values) => {
          if (!employeeId) return;
          try {
            await coreHrApi.addEmployeeJobHistory(employeeId, values);
            message.success('Job history added');
            loadEmployeeData();
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
          }
        }}>
          <Form.Item name="effective_from" rules={[{ required: true }]}><Input placeholder="effective_from (YYYY-MM-DD)" /></Form.Item>
          <Form.Item name="designation_id">
            <Select
              showSearch
              allowClear
              placeholder="Designation"
              options={designationOptions}
              style={{ width: 220 }}
            />
          </Form.Item>
          <Form.Item name="department_id">
            <Select
              showSearch
              allowClear
              placeholder="Department"
              options={departmentOptions}
              style={{ width: 220 }}
            />
          </Form.Item>
          <Button htmlType="submit">Add history</Button>
        </Form>
        <Table
          style={{ marginTop: 12 }}
          size="small"
          rowKey="id"
          dataSource={jobHistory}
          pagination={false}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 80 },
            { title: 'Effective From', dataIndex: 'effective_from' },
            { title: 'Effective To', dataIndex: 'effective_to', render: (v) => v || '—' },
            { title: 'Department', dataIndex: 'department_id' },
            { title: 'Designation', dataIndex: 'designation_id' },
            { title: 'Remarks', dataIndex: 'remarks' },
          ]}
        />
      </Card>

      <Card title="Employee Documents">
        <Form layout="inline" onFinish={async (values) => {
          if (!employeeId) return;
          try {
            await coreHrApi.addEmployeeDocument(employeeId, values);
            message.success('Document added');
            loadEmployeeData();
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
          }
        }}>
          <Form.Item name="document_type" rules={[{ required: true }]}><Input placeholder="document_type" /></Form.Item>
          <Form.Item name="document_name" rules={[{ required: true }]}><Input placeholder="document_name" /></Form.Item>
          <Form.Item name="file_url" rules={[{ required: true }]}><Input placeholder="file_url" style={{ width: 280 }} /></Form.Item>
          <Button htmlType="submit">Add document</Button>
        </Form>
        <Table
          style={{ marginTop: 12 }}
          size="small"
          rowKey="id"
          dataSource={documents}
          pagination={false}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 80 },
            { title: 'Type', dataIndex: 'document_type' },
            { title: 'Name', dataIndex: 'document_name' },
            { title: 'URL', dataIndex: 'file_url', ellipsis: true },
            {
              title: 'Actions',
              valueType: 'option',
              width: 180,
              render: (_, row) => (
                <Space>
                  <a onClick={() => setDocEdit(row)}>Edit</a>
                  <Popconfirm
                    title="Delete document?"
                    onConfirm={async () => {
                      try {
                        await coreHrApi.deleteEmployeeDocument(employeeId, row.id);
                        message.success('Deleted');
                        loadEmployeeData();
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
      </Card>

      <Modal
        title="Update document"
        open={!!docEdit}
        onCancel={() => setDocEdit(null)}
        footer={null}
      >
        <Form
          layout="vertical"
          initialValues={docEdit || undefined}
          onFinish={async (values) => {
            if (!employeeId || !docEdit) return;
            try {
              await coreHrApi.updateEmployeeDocument(employeeId, docEdit.id, values);
              message.success('Updated');
              setDocEdit(null);
              loadEmployeeData();
            } catch (e) {
              message.error(e?.response?.data?.message || 'Failed');
            }
          }}
        >
          <Form.Item name="document_type" label="Type" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="document_name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="file_url" label="File URL" rules={[{ required: true }]}><Input /></Form.Item>
          <Button htmlType="submit" type="primary">Save</Button>
        </Form>
      </Modal>
    </Space>
  );
}
