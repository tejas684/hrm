import { useEffect, useMemo, useRef, useState } from 'react';
import { ProTable, DrawerForm, ProFormDatePicker, ProFormDigit, ProFormSelect } from '@ant-design/pro-components';
import { Button, DatePicker, Input, Space, Tag, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { payrollApi } from '../../services/api/payrollApi';

export default function SalaryStructures() {
  const actionRef = useRef();
  const [employeeId, setEmployeeId] = useState();
  const [asOf, setAsOf] = useState();
  const [components, setComponents] = useState([]);

  useEffect(() => {
    const loadComponents = async () => {
      try {
        const res = await payrollApi.listPayComponents({ page: 1, limit: 200 });
        const items = res?.data?.items ?? [];
        setComponents(items);
      } catch {
        setComponents([]);
      }
    };
    loadComponents();
  }, []);

  const componentOptions = useMemo(
    () => components.map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id })),
    [components]
  );

  return (
    <ProTable
      actionRef={actionRef}
      rowKey="id"
      search={false}
      request={async () => {
        if (!employeeId) return { data: [], success: true, total: 0 };
        const res = await payrollApi.listEmployeeSalaryStructures(employeeId, asOf ? { as_of: asOf } : undefined);
        const items = res?.data ?? [];
        return { data: Array.isArray(items) ? items : [], success: !!res?.success, total: Array.isArray(items) ? items.length : 0 };
      }}
      headerTitle="Employee Salary Structures"
      toolBarRender={() => [
        <Input
          key="employee-id-filter"
          type="number"
          min={1}
          placeholder="Employee ID"
          value={employeeId ?? ''}
          onChange={(e) => setEmployeeId(e.target.value ? Number(e.target.value) : undefined)}
          style={{ width: 160 }}
        />,
        <DatePicker
          key="as-of-filter"
          placeholder="As of date"
          onChange={(_, dateString) => setAsOf(dateString || undefined)}
        />,
        <Button
          key="load"
          onClick={() => {
            if (!employeeId) {
              message.warning('Enter employee ID first');
              return;
            }
            actionRef.current?.reload();
          }}
        >
          Load
        </Button>,
        <DrawerForm
          key="add-salary-structure"
          title="Add salary structure row"
          trigger={<Button type="primary" icon={<PlusOutlined />}>Add</Button>}
          onFinish={async (values) => {
            if (!employeeId) {
              message.warning('Enter employee ID first');
              return false;
            }
            try {
              await payrollApi.createEmployeeSalaryStructure(employeeId, {
                component_id: values.component_id,
                amount: values.amount,
                effective_from: values.effective_from,
                effective_to: values.effective_to || null,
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
          <ProFormSelect name="component_id" label="Pay Component" options={componentOptions} rules={[{ required: true }]} />
          <ProFormDigit name="amount" label="Amount" min={0} rules={[{ required: true }]} />
          <ProFormDatePicker name="effective_from" label="Effective From" rules={[{ required: true }]} />
          <ProFormDatePicker name="effective_to" label="Effective To" />
        </DrawerForm>,
      ]}
      columns={[
        { title: 'ID', dataIndex: 'id', width: 80 },
        { title: 'Employee ID', dataIndex: 'employee_id', width: 110 },
        {
          title: 'Component',
          dataIndex: 'component',
          render: (_, row) => row.component ? `${row.component.code} - ${row.component.name}` : row.component_id,
        },
        {
          title: 'Type',
          dataIndex: ['component', 'type'],
          width: 110,
          render: (v) => (v ? <Tag color={v === 'earning' ? 'green' : 'orange'}>{v}</Tag> : '—'),
        },
        { title: 'Amount', dataIndex: 'amount', render: (v) => (v != null ? Number(v).toFixed(2) : '—') },
        { title: 'Effective From', dataIndex: 'effective_from', width: 130 },
        { title: 'Effective To', dataIndex: 'effective_to', width: 130, render: (v) => v || '—' },
        {
          title: 'Hint',
          valueType: 'option',
          width: 210,
          render: () => (
            <Space>
              <Tag color="blue">Create only from backend rule set</Tag>
            </Space>
          ),
        },
      ]}
    />
  );
}
