import { useState } from 'react';
import { Button, Card, Descriptions, Space, Tag, message } from 'antd';
import { authApi } from '../../services/api/authApi';

export default function Health() {
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const res = await authApi.health();
      setPayload(res);
      message.success('Health check successful');
    } catch (e) {
      setPayload({ error: e?.response?.data || e?.message || 'Failed' });
      message.error('Health check failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="System Health">
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Button type="primary" onClick={checkHealth} loading={loading}>
          Check `/health`
        </Button>
        {payload && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Status">
              {'error' in payload ? <Tag color="red">DOWN</Tag> : <Tag color="green">UP</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="Response">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(payload, null, 2)}</pre>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Space>
    </Card>
  );
}
