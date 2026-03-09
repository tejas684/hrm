import { useEffect, useMemo, useState } from 'react';
import { Card, Empty, Select, Space, Spin, Table, Typography, message } from 'antd';
import { payrollApi } from '../../services/api/payrollApi';

const { Text } = Typography;

const formatCellValue = (value) => {
  if (value == null) return '—';
  if (typeof value === 'number') return Number.isFinite(value) ? value.toFixed(2) : '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.length ? `${value.length} items` : '—';
  if (typeof value === 'object') {
    if (value.name) return String(value.name);
    return JSON.stringify(value);
  }
  return String(value);
};

export default function SalaryRegister() {
  const [runOptions, setRunOptions] = useState([]);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [runsLoading, setRunsLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [rows, setRows] = useState([]);

  const columns = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0]).map((key) => ({
      title: key.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      dataIndex: key,
      key,
      width: 140,
      render: (value) => formatCellValue(value),
    }));
  }, [rows]);

  const loadRuns = async () => {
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

  const loadRegister = async (runId) => {
    if (!runId) {
      setRows([]);
      return;
    }
    setRegisterLoading(true);
    try {
      const res = await payrollApi.getSalaryRegister(runId);
      const payload = res?.data ?? res;
      const items = payload?.items ?? (Array.isArray(payload) ? payload : []);
      setRows(items);
    } catch (e) {
      setRows([]);
      message.error(e?.response?.data?.message || 'Failed to load salary register');
    } finally {
      setRegisterLoading(false);
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  useEffect(() => {
    loadRegister(selectedRunId);
  }, [selectedRunId]);

  return (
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
        {registerLoading ? (
          <Spin />
        ) : rows.length === 0 ? (
          <Empty description="No salary register data for selected run" />
        ) : (
          <Table
            dataSource={rows}
            rowKey={(row, idx) => row.employee_id ?? idx}
            columns={columns}
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            size="small"
          />
        )}
      </Space>
    </Card>
  );
}
