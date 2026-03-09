import { useRef, useState } from 'react';
import { ProTable, ModalForm, ProFormDatePicker, ProFormDigit } from '@ant-design/pro-components';
import { Button, Tag, Space, Drawer, Descriptions, Table, Spin, Modal, message } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { payrollApi } from '../../services/api/payrollApi';
import { useProTableRequest } from '../../components/ProTableRequest';
import './payslip-theme.css';

const formatCellValue = (value) => {
  if (value == null) return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.length ? `${value.length} items` : '—';
  if (typeof value === 'object') {
    if (value.name) return String(value.name);
    if (value.code) return String(value.code);
    return JSON.stringify(value);
  }
  return String(value);
};

const normalizeNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const getNormalizedLineItems = (payslip) => {
  const rawItems = Array.isArray(payslip?.line_items)
    ? payslip.line_items
    : Array.isArray(payslip?.lineItems)
      ? payslip.lineItems
      : [];

  if (rawItems.length > 0) {
    return rawItems.map((item, index) => ({
      id: item.id ?? `line-${index}`,
      component_name: item?.component?.name || item?.component_name || item?.component_id || '—',
      component_type: item.component_type || item?.component?.type || item.type || '—',
      amount: item.amount ?? item.value ?? item.component_amount ?? 0,
    }));
  }

  return [
    { id: 'gross-earnings', component_name: 'Gross Earnings', component_type: 'earning', amount: normalizeNumber(payslip?.gross_earnings) },
    { id: 'total-deductions', component_name: 'Total Deductions', component_type: 'deduction', amount: normalizeNumber(payslip?.total_deductions) },
    { id: 'net-pay', component_name: 'Net Pay', component_type: 'net', amount: normalizeNumber(payslip?.net_pay) },
  ];
};

const getEmployeeName = (employee) => {
  if (!employee) return '—';
  const fullName = [employee.first_name, employee.last_name].filter(Boolean).join(' ').trim();
  return fullName || employee.name || '—';
};

export default function PayrollRuns() {
  const actionRef = useRef();
  const request = useProTableRequest(payrollApi.listPayrollRuns);
  const [viewRunId, setViewRunId] = useState(null);
  const [runDetail, setRunDetail] = useState(null);
  const [payslips, setPayslips] = useState([]);
  const [salaryRegister, setSalaryRegister] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [payslipLoading, setPayslipLoading] = useState(false);

  const openView = async (row) => {
    setViewRunId(row.id);
    setLoading(true);
    setRunDetail(null);
    setPayslips([]);
    setSalaryRegister(null);
    try {
      const [detailRes, slipsRes, registerRes] = await Promise.all([
        payrollApi.getPayrollRunById(row.id),
        payrollApi.listPayslips(row.id).catch(() => ({ data: { items: [] } })),
        payrollApi.getSalaryRegister(row.id).catch(() => null),
      ]);
      setRunDetail(detailRes?.data ?? detailRes);
      const slipsPayload = slipsRes?.data ?? slipsRes;
      const items = slipsPayload?.items ?? (Array.isArray(slipsPayload) ? slipsPayload : []);
      setPayslips(items);
      const regData = registerRes?.data ?? registerRes;
      setSalaryRegister(regData?.items ?? (Array.isArray(regData) ? regData : []));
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
          <ModalForm
            key="add"
            title="Create payroll run"
            trigger={<Button type="primary" icon={<PlusOutlined />}>Create run</Button>}
            onFinish={async (values) => {
              try {
                await payrollApi.createPayrollRun({
                  month: values.month,
                  year: values.year,
                  run_date: values.run_date || undefined,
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
            <ProFormDigit name="month" label="Month (1-12)" min={1} max={12} rules={[{ required: true }]} />
            <ProFormDigit name="year" label="Year" rules={[{ required: true }]} />
            <ProFormDatePicker name="run_date" label="Run date" />
          </ModalForm>,
        ]}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: 'Year', dataIndex: 'year', width: 80 },
          { title: 'Month', dataIndex: 'month', width: 80 },
          {
            title: 'Status',
            dataIndex: 'status',
            render: (v) => {
              const color = { draft: 'default', calculated: 'blue', finalized: 'green' }[v] || 'default';
              return v ? <Tag color={color}>{v}</Tag> : null;
            },
          },
          {
            title: 'Actions',
            valueType: 'option',
            render: (_, row) => (
              <Space>
                {row.status === 'draft' && (
                  <a
                    onClick={async () => {
                      try {
                        await payrollApi.calculatePayrollRun(row.id);
                        message.success('Calculated');
                        actionRef.current?.reload();
                      } catch (e) {
                        message.error(e?.response?.data?.message || 'Failed');
                      }
                    }}
                  >
                    Calculate
                  </a>
                )}
                {row.status === 'calculated' && (
                  <a
                    onClick={async () => {
                      try {
                        await payrollApi.finalizePayrollRun(row.id);
                        message.success('Finalized');
                        actionRef.current?.reload();
                      } catch (e) {
                        message.error(e?.response?.data?.message || 'Failed');
                      }
                    }}
                  >
                    Finalize
                  </a>
                )}
                <a onClick={() => openView(row)}><EyeOutlined /> View</a>
              </Space>
            ),
          },
        ]}
      />
      <Drawer
        title={`Payroll run ${viewRunId ? `#${viewRunId}` : ''}`}
        open={!!viewRunId}
        onClose={() => setViewRunId(null)}
        width={720}
      >
        {loading ? (
          <Spin />
        ) : (
          <>
            {runDetail && (
              <Descriptions column={1} bordered size="small" style={{ marginBottom: 16 }}>
                <Descriptions.Item label="Year">{runDetail.year}</Descriptions.Item>
                <Descriptions.Item label="Month">{runDetail.month}</Descriptions.Item>
                <Descriptions.Item label="Status">{runDetail.status}</Descriptions.Item>
              </Descriptions>
            )}
            <h4>Payslips</h4>
            <Table
              dataSource={payslips}
              rowKey={(row) => row.id ?? row.employee_id}
              size="small"
              columns={[
                { title: 'Employee ID', dataIndex: 'employee_id', width: 100 },
                { title: 'Employee Name', width: 200, render: (_, row) => getEmployeeName(row.employee) },
                {
                  title: 'Gross',
                  render: (_, row) => {
                    const gross = row?.gross ?? row?.gross_earnings;
                    return gross != null ? Number(gross).toFixed(2) : '—';
                  },
                },
                {
                  title: 'Net',
                  render: (_, row) => {
                    const net = row?.net ?? row?.net_pay;
                    return net != null ? Number(net).toFixed(2) : '—';
                  },
                },
                {
                  title: 'Actions',
                  valueType: 'option',
                  render: (_, row) => (
                    <a
                      onClick={async () => {
                        if (!viewRunId || !row.employee_id) return;
                        setPayslipLoading(true);
                        try {
                          const res = await payrollApi.getPayslipByEmployeeAndRun(viewRunId, row.employee_id);
                          setSelectedPayslip(res?.data ?? res);
                        } catch (e) {
                          message.error(e?.response?.data?.message || 'Failed to load payslip');
                        } finally {
                          setPayslipLoading(false);
                        }
                      }}
                    >
                      View Slip
                    </a>
                  ),
                },
              ]}
              pagination={false}
            />
            {Array.isArray(salaryRegister) && salaryRegister.length > 0 && (
              <>
                <h4 style={{ marginTop: 16 }}>Salary register</h4>
                <Table
                  dataSource={salaryRegister}
                  rowKey={(r, i) => r.employee_id ?? i}
                  size="small"
                  scroll={{ x: 400 }}
                  columns={Object.keys(salaryRegister[0] || {}).map((k) => ({
                    title: k,
                    dataIndex: k,
                    width: 120,
                    render: (v) => formatCellValue(v),
                  }))}
                  pagination={false}
                />
              </>
            )}
          </>
        )}
      </Drawer>
      <Modal
        title="Employee Payslip"
        open={!!selectedPayslip}
        onCancel={() => setSelectedPayslip(null)}
        footer={null}
        width={720}
        rootClassName="payslip-green-modal"
      >
        {payslipLoading ? (
          <Spin />
        ) : selectedPayslip ? (
          <>
            <div className="payslip-green-header">
              <strong style={{ color: '#14532d' }}>{getEmployeeName(selectedPayslip.employee)}</strong>
            </div>
            <Descriptions size="small" bordered column={2} style={{ marginBottom: 12 }}>
              <Descriptions.Item label="Employee Name">{getEmployeeName(selectedPayslip.employee)}</Descriptions.Item>
              <Descriptions.Item label="Employee ID">{selectedPayslip.employee_id}</Descriptions.Item>
              <Descriptions.Item label="Employee Code">{selectedPayslip?.employee?.employee_code || '—'}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedPayslip?.employee?.email || '—'}</Descriptions.Item>
              <Descriptions.Item label="Run ID">{selectedPayslip.payroll_run_id}</Descriptions.Item>
              <Descriptions.Item label="Gross">{Number(selectedPayslip.gross_earnings || 0).toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Deductions">{Number(selectedPayslip.total_deductions || 0).toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Net">{Number(selectedPayslip.net_pay || 0).toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Status">{selectedPayslip.status || '—'}</Descriptions.Item>
            </Descriptions>
            <Table
              className="payslip-green-table"
              dataSource={getNormalizedLineItems(selectedPayslip)}
              rowKey={(row) => row.id}
              size="small"
              pagination={false}
              columns={[
                { title: 'Component', dataIndex: 'component_name' },
                { title: 'Type', dataIndex: 'component_type', width: 120 },
                { title: 'Amount', dataIndex: 'amount', width: 120, render: (v) => Number(v || 0).toFixed(2) },
              ]}
            />
          </>
        ) : null}
      </Modal>
    </>
  );
}
