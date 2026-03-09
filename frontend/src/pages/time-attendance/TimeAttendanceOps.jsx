import { useState } from 'react';
import { Button, Card, Descriptions, Form, Input, InputNumber, Space, message } from 'antd';
import { timeAttendanceApi } from '../../services/api/timeAttendanceApi';

export default function TimeAttendanceOps() {
  const [shiftId, setShiftId] = useState();
  const [shift, setShift] = useState(null);
  const [loadingShift, setLoadingShift] = useState(false);

  const loadShiftById = async () => {
    if (!shiftId) {
      message.warning('Enter shift ID');
      return;
    }
    setLoadingShift(true);
    try {
      const res = await timeAttendanceApi.getShiftById(shiftId);
      setShift(res?.data ?? res);
      message.success('Shift loaded');
    } catch (e) {
      setShift(null);
      message.error(e?.response?.data?.message || 'Failed');
    } finally {
      setLoadingShift(false);
    }
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card title="Get Shift By ID">
        <Space>
          <Input
            type="number"
            min={1}
            placeholder="Shift ID"
            value={shiftId ?? ''}
            onChange={(e) => setShiftId(e.target.value ? Number(e.target.value) : undefined)}
            style={{ width: 180 }}
          />
          <Button type="primary" loading={loadingShift} onClick={loadShiftById}>Fetch Shift</Button>
        </Space>
        {shift && (
          <Descriptions bordered size="small" style={{ marginTop: 12 }} column={2}>
            <Descriptions.Item label="ID">{shift.id}</Descriptions.Item>
            <Descriptions.Item label="Code">{shift.code}</Descriptions.Item>
            <Descriptions.Item label="Name">{shift.name}</Descriptions.Item>
            <Descriptions.Item label="Start">{shift.start_time}</Descriptions.Item>
            <Descriptions.Item label="End">{shift.end_time}</Descriptions.Item>
            <Descriptions.Item label="Night Shift">{String(shift.is_night_shift)}</Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <Card title="Attendance Punch">
        <Form layout="vertical" onFinish={async (values) => {
          try {
            await timeAttendanceApi.punch(values);
            message.success('Punch recorded');
          } catch (e) {
            message.error(e?.response?.data?.message || 'Failed');
          }
        }}>
          <Form.Item label="Employee ID" name="employee_id" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: 220 }} />
          </Form.Item>
          <Form.Item label="Date (YYYY-MM-DD)" name="date" rules={[{ required: true }]}>
            <Input style={{ width: 220 }} />
          </Form.Item>
          <Form.Item label="Type (in/out)" name="type" rules={[{ required: true }]}>
            <Input style={{ width: 220 }} />
          </Form.Item>
          <Form.Item label="Source" name="source">
            <Input style={{ width: 220 }} />
          </Form.Item>
          <Form.Item label="Remarks" name="remarks">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Button htmlType="submit" type="primary">Submit Punch</Button>
        </Form>
      </Card>
    </Space>
  );
}
