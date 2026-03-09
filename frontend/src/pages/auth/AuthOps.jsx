import { useState } from 'react';
import {
  Button, Card, Col, Form, Input, Row, Space, Typography, message,
} from 'antd';
import { authApi } from '../../services/api/authApi';

export default function AuthOps() {
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refresh_token') || '');
  const [loadingKey, setLoadingKey] = useState('');

  const withLoading = async (key, fn) => {
    setLoadingKey(key);
    try {
      await fn();
    } finally {
      setLoadingKey('');
    }
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="Register">
            <Form layout="vertical" onFinish={(values) => withLoading('register', async () => {
              try {
                await authApi.register(values);
                message.success('Registered');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
              <Button type="primary" htmlType="submit" loading={loadingKey === 'register'}>Register</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Bootstrap Admin">
            <Form layout="vertical" onFinish={(values) => withLoading('bootstrap', async () => {
              try {
                await authApi.bootstrapAdmin(
                  { email: values.email, password: values.password },
                  values.bootstrap_secret
                );
                message.success('Bootstrap admin created');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="bootstrap_secret" label="x-bootstrap-secret" rules={[{ required: true }]}><Input.Password /></Form.Item>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
              <Button type="primary" htmlType="submit" loading={loadingKey === 'bootstrap'}>Bootstrap</Button>
            </Form>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="Password Reset">
            <Form layout="vertical" onFinish={(values) => withLoading('forgot', async () => {
              try {
                await authApi.forgotPassword({ email: values.email });
                message.success('Forgot-password requested');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
              <Button type="primary" htmlType="submit" loading={loadingKey === 'forgot'}>Forgot Password</Button>
            </Form>
            <Form layout="vertical" style={{ marginTop: 16 }} onFinish={(values) => withLoading('reset', async () => {
              try {
                await authApi.resetPassword(values);
                message.success('Password reset done');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="token" label="Reset token" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="password" label="New password" rules={[{ required: true }]}><Input.Password /></Form.Item>
              <Button htmlType="submit" loading={loadingKey === 'reset'}>Reset Password</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="2FA">
            <Form layout="vertical" onFinish={(values) => withLoading('login2fa', async () => {
              try {
                await authApi.login2FA(values);
                message.success('Login 2FA completed');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="temp_token" label="Temp token" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
              <Button htmlType="submit" loading={loadingKey === 'login2fa'}>Login with 2FA</Button>
            </Form>
            <Space style={{ marginTop: 16 }} wrap>
              <Button loading={loadingKey === 'setup2fa'} onClick={() => withLoading('setup2fa', async () => {
                try {
                  const res = await authApi.setupTwoFactor();
                  message.success(res?.message || '2FA setup generated');
                } catch (e) {
                  message.error(e?.response?.data?.message || 'Failed');
                }
              })}
              >
                Setup 2FA
              </Button>
              <Button loading={loadingKey === 'enable2fa'} onClick={() => withLoading('enable2fa', async () => {
                const code = prompt('Enter OTP code');
                if (!code) return;
                try {
                  await authApi.enableTwoFactor({ code });
                  message.success('2FA enabled');
                } catch (e) {
                  message.error(e?.response?.data?.message || 'Failed');
                }
              })}
              >
                Enable 2FA
              </Button>
              <Button loading={loadingKey === 'disable2fa'} onClick={() => withLoading('disable2fa', async () => {
                const code = prompt('Enter OTP code');
                if (!code) return;
                try {
                  await authApi.disableTwoFactor({ code });
                  message.success('2FA disabled');
                } catch (e) {
                  message.error(e?.response?.data?.message || 'Failed');
                }
              })}
              >
                Disable 2FA
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="Token Operations">
            <Form layout="vertical" onFinish={(values) => withLoading('refresh', async () => {
              try {
                const res = await authApi.refresh({ refresh_token: values.refresh_token });
                if (res?.data?.token) localStorage.setItem('access_token', res.data.token);
                if (res?.data?.refresh_token) {
                  localStorage.setItem('refresh_token', res.data.refresh_token);
                  setRefreshToken(res.data.refresh_token);
                }
                message.success('Token refreshed');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="refresh_token" initialValue={refreshToken} label="Refresh token" rules={[{ required: true }]}>
                <Input.TextArea rows={3} />
              </Form.Item>
              <Space>
                <Button htmlType="submit" loading={loadingKey === 'refresh'}>Refresh</Button>
                <Button loading={loadingKey === 'logout'} onClick={() => withLoading('logout', async () => {
                  try {
                    await authApi.logout({ refresh_token: refreshToken || localStorage.getItem('refresh_token') });
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    message.success('Logged out');
                  } catch (e) {
                    message.error(e?.response?.data?.message || 'Failed');
                  }
                })}
                >
                  Logout
                </Button>
                <Button loading={loadingKey === 'me'} onClick={() => withLoading('me', async () => {
                  try {
                    const res = await authApi.me();
                    message.success(`Current user: ${res?.data?.email || res?.data?.id || 'ok'}`);
                  } catch (e) {
                    message.error(e?.response?.data?.message || 'Failed');
                  }
                })}
                >
                  Get Me
                </Button>
              </Space>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Accept Invite">
            <Form layout="vertical" onFinish={(values) => withLoading('acceptInvite', async () => {
              try {
                await authApi.acceptInvite(values);
                message.success('Invite accepted');
              } catch (e) {
                message.error(e?.response?.data?.message || 'Failed');
              }
            })}>
              <Form.Item name="invite_token" label="Invite token" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
              <Button type="primary" htmlType="submit" loading={loadingKey === 'acceptInvite'}>Accept Invite</Button>
            </Form>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
              This page maps all remaining Swagger Auth endpoints that are not in Users/Roles screens.
            </Typography.Text>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}
