import { useEffect, useMemo, useState } from 'react';
import { Card, Descriptions, Modal, Select, Space, Spin, Table, Typography, message } from 'antd';
import { payrollApi } from '../../services/api/payrollApi';
import './payslip-theme.css';

const { Title, Text } = Typography;

const numberOrDash = (value) => (value == null ? '—' : Number(value).toFixed(2));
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
    {
      id: 'gross-earnings',
      component_name: 'Gross Earnings',
      component_type: 'earning',
      amount: normalizeNumber(payslip?.gross_earnings),
    },
    {
      id: 'total-deductions',
      component_name: 'Total Deductions',
      component_type: 'deduction',
      amount: normalizeNumber(payslip?.total_deductions),
    },
    {
      id: 'net-pay',
      component_name: 'Net Pay',
      component_type: 'net',
      amount: normalizeNumber(payslip?.net_pay),
    },
  ];
};

const getEmployeeName = (employee) => {
  if (!employee) return '—';
  const fullName = [employee.first_name, employee.last_name].filter(Boolean).join(' ').trim();
  return fullName || employee.name || '—';
};

export default function Payslips() {
  const [runOptions, setRunOptions] = useState([]);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [runsLoading, setRunsLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [payslips, setPayslips] = useState([]);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [payslipLoading, setPayslipLoading] = useState(false);

  const selectedRunLabel = useMemo(
    () => runOptions.find((opt) => opt.value === selectedRunId)?.label,
    [runOptions, selectedRunId]
  );

  const loadRunOptions = async () => {
    setRunsLoading(true);
    try {
      const res = await payrollApi.listPayrollRuns({ page: 1, limit: 200 });
      const payload = res?.data ?? res;
      const items = payload?.items ?? (Array.isArray(payload) ? payload : []);
      const options = items
        .map((run) => ({
          value: run.id,
          label: `Run #${run.id} - ${String(run.month).padStart(2, '0')}/${run.year} (${run.status})`,
        }))
        .sort((a, b) => b.value - a.value);
      setRunOptions(options);
      if (options.length > 0) setSelectedRunId(options[0].value);
    } catch (e) {
      message.error(e?.response?.data?.message || 'Failed to load payroll runs');
    } finally {
      setRunsLoading(false);
    }
  };

  const loadPayslips = async (runId) => {
    if (!runId) {
      setPayslips([]);
      return;
    }
    setTableLoading(true);
    try {
      const res = await payrollApi.listPayslips(runId);
      const payload = res?.data ?? res;
      const items = payload?.items ?? (Array.isArray(payload) ? payload : []);
      setPayslips(items);
    } catch (e) {
      setPayslips([]);
      message.error(e?.response?.data?.message || 'Failed to load payslips');
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadRunOptions();
  }, []);

  useEffect(() => {
    loadPayslips(selectedRunId);
  }, [selectedRunId]);

  return (
    <>
      <Card>
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <Space wrap>
            <Text strong>Payroll Run</Text>
            <Select
              style={{ minWidth: 320 }}
              placeholder="Select payroll run"
              loading={runsLoading}
              value={selectedRunId}
              options={runOptions}
              onChange={setSelectedRunId}
              allowClear
            />
          </Space>
          <Table
            loading={tableLoading}
            dataSource={payslips}
            rowKey={(row) => row.id ?? `${row.payroll_run_id}-${row.employee_id}`}
            columns={[
              { title: 'Employee ID', dataIndex: 'employee_id', width: 120 },
              {
                title: 'Employee Name',
                width: 220,
                render: (_, row) => getEmployeeName(row.employee),
              },
              { title: 'Gross', dataIndex: 'gross_earnings', width: 120, render: numberOrDash },
              { title: 'Deductions', dataIndex: 'total_deductions', width: 120, render: numberOrDash },
              { title: 'Net', dataIndex: 'net_pay', width: 120, render: numberOrDash },
              {
                title: 'Actions',
                width: 120,
                render: (_, row) => (
                  <a
                    onClick={async () => {
                      if (!selectedRunId || !row.employee_id) return;
                      setPayslipLoading(true);
                      try {
                        const res = await payrollApi.getPayslipByEmployeeAndRun(selectedRunId, row.employee_id);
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
            pagination={{ pageSize: 10, showSizeChanger: false }}
          />
        </Space>
      </Card>

      <Modal
        title="Employee Payslip"
        open={!!selectedPayslip}
        onCancel={() => setSelectedPayslip(null)}
        footer={null}
        width={760}
        rootClassName="payslip-green-modal"
      >
        {payslipLoading ? (
          <Spin />
        ) : selectedPayslip ? (
          <Space direction="vertical" size={12} style={{ width: '100%' }}>
            <div className="payslip-green-header">
              <Title level={5} style={{ margin: 0, color: '#14532d' }}>
                {getEmployeeName(selectedPayslip.employee)}
              </Title>
              <Text style={{ color: '#166534' }}>{selectedRunLabel || `Run #${selectedRunId}`}</Text>
            </div>
            <Descriptions size="small" bordered column={2}>
              <Descriptions.Item label="Employee Name">{getEmployeeName(selectedPayslip.employee)}</Descriptions.Item>
              <Descriptions.Item label="Employee ID">{selectedPayslip.employee_id}</Descriptions.Item>
              <Descriptions.Item label="Employee Code">{selectedPayslip?.employee?.employee_code || '—'}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedPayslip?.employee?.email || '—'}</Descriptions.Item>
              <Descriptions.Item label="Run ID">{selectedPayslip.payroll_run_id}</Descriptions.Item>
              <Descriptions.Item label="Gross">{numberOrDash(selectedPayslip.gross_earnings)}</Descriptions.Item>
              <Descriptions.Item label="Deductions">{numberOrDash(selectedPayslip.total_deductions)}</Descriptions.Item>
              <Descriptions.Item label="Net">{numberOrDash(selectedPayslip.net_pay)}</Descriptions.Item>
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
                { title: 'Type', dataIndex: 'component_type', width: 140 },
                { title: 'Amount', dataIndex: 'amount', width: 140, render: numberOrDash },
              ]}
            />
          </Space>
        ) : null}
      </Modal>
    </>
  );
}
