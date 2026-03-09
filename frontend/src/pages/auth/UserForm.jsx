import { ProForm, ProFormText } from '@ant-design/pro-components';

export default function UserForm({ initialValues, onFinish }) {
  return (
    <ProForm initialValues={initialValues} onFinish={onFinish}>
      <ProFormText name="email" label="Email" rules={[{ required: true }]} />
    </ProForm>
  );
}
