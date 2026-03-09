import { useState } from 'react';
import { Button, Card, Col, Form, Input, InputNumber, Row, Space, Switch, Typography, message } from 'antd';
import { payrollApi } from '../../services/api/payrollApi';

export default function StatutoryConfig() {
  const [employeeId, setEmployeeId] = useState();
  const [financialYear, setFinancialYear] = useState('');
  const [loading, setLoading] = useState(false);

  const [pfForm] = Form.useForm();
  const [esiForm] = Form.useForm();
  const [taxForm] = Form.useForm();

  const loadData = async () => {
    if (!employeeId) {
      message.warning('Enter employee ID');
      return;
    }
    setLoading(true);
    try {
      const [pfRes, esiRes, taxRes] = await Promise.all([
        payrollApi.getPfConfig(employeeId),
        payrollApi.getEsiConfig(employeeId),
        payrollApi.getTaxDeclaration(employeeId, financialYear || undefined),
      ]);
      pfForm.setFieldsValue(pfRes?.data || {});
      esiForm.setFieldsValue(esiRes?.data || {});
      taxForm.setFieldsValue({
        ...(taxRes?.data || { financial_year: financialYear || '' }),
        other_exemptions_json: taxRes?.data?.other_exemptions_json
          ? JSON.stringify(taxRes.data.other_exemptions_json, null, 2)
          : '',
      });
      message.success('Loaded');
    } catch (e) {
      message.error(e?.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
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
          <Input
            placeholder="Financial year (e.g. 2025-26)"
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
            style={{ width: 220 }}
          />
          <Button type="primary" loading={loading} onClick={loadData}>Load configs</Button>
        </Space>
        <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
          Financial year is required for fetching an existing tax declaration.
        </Typography.Text>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card title="PF Config">
            <Form form={pfForm} layout="vertical" onFinish={async (values) => {
              if (!employeeId) return;
              try {
                await payrollApi.updatePfConfig(employeeId, values);
                message.success('PF config saved');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed to save PF config');
              }
            }}>
              <Form.Item label="UAN" name="uan">
                <Input />
              </Form.Item>
              <Form.Item label="PF Number" name="pf_number">
                <Input />
              </Form.Item>
              <Form.Item label="Voluntary PF %" name="voluntary_pf_percent">
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="Active" name="is_active" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Button type="primary" htmlType="submit" block>Save PF</Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="ESI Config">
            <Form form={esiForm} layout="vertical" onFinish={async (values) => {
              if (!employeeId) return;
              try {
                await payrollApi.updateEsiConfig(employeeId, values);
                message.success('ESI config saved');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed to save ESI config');
              }
            }}>
              <Form.Item label="ESI Number" name="esi_number">
                <Input />
              </Form.Item>
              <Form.Item label="Active" name="is_active" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Button type="primary" htmlType="submit" block>Save ESI</Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Tax Declaration">
            <Form form={taxForm} layout="vertical" onFinish={async (values) => {
              if (!employeeId) return;
              if (!values.financial_year) {
                message.warning('Financial year is required');
                return;
              }
              try {
                let parsedOtherExemptions;
                if (values.other_exemptions_json) {
                  try {
                    parsedOtherExemptions = JSON.parse(values.other_exemptions_json);
                  } catch {
                    message.error('Other exemptions must be valid JSON');
                    return;
                  }
                }
                await payrollApi.upsertTaxDeclaration({
                  employee_id: employeeId,
                  financial_year: values.financial_year,
                  section_80c: values.section_80c ?? 0,
                  hra_exemption: values.hra_exemption ?? 0,
                  other_exemptions_json: parsedOtherExemptions ?? null,
                });
                message.success('Tax declaration saved');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed to save declaration');
              }
            }}>
              <Form.Item label="Financial Year" name="financial_year">
                <Input placeholder="2025-26" />
              </Form.Item>
              <Form.Item label="Section 80C" name="section_80c">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="HRA Exemption" name="hra_exemption">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="Other Exemptions JSON" name="other_exemptions_json">
                <Input.TextArea rows={4} placeholder='{"section_80d": 25000}' />
              </Form.Item>
              <Button type="primary" htmlType="submit" block>Save Tax</Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}
