import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ProLayout } from '@ant-design/pro-components';
import { Dropdown, Spin, message } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  BankOutlined,
  IdcardOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
  DashboardOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import defaultProps from './menuConfig';

// Dark sidebar theme – slate background, indigo accent, high contrast
const siderToken = {
  sider: {
    colorMenuBackground: '#1e293b',
    colorBgMenuItemSelected: 'rgba(99, 102, 241, 0.24)',
    colorBgMenuItemHover: 'rgba(255, 255, 255, 0.08)',
    colorBgMenuItemActive: 'rgba(99, 102, 241, 0.16)',
    colorTextMenu: 'rgba(255, 255, 255, 0.88)',
    colorTextMenuSelected: '#ffffff',
    colorTextMenuActive: '#a5b4fc',
    colorTextMenuItemHover: '#e2e8f0',
    colorTextMenuTitle: 'rgba(255, 255, 255, 0.88)',
    colorTextMenuSecondary: 'rgba(255, 255, 255, 0.5)',
    colorMenuItemDivider: 'rgba(255, 255, 255, 0.08)',
    colorBgCollapsedButton: 'rgba(255, 255, 255, 0.06)',
    colorTextCollapsedButton: 'rgba(255, 255, 255, 0.5)',
    colorTextCollapsedButtonHover: '#e2e8f0',
    colorBgMenuItemCollapsedElevated: '#334155',
  },
};

const getActionLabel = (element) => {
  if (!element) return '';
  const raw = (
    element.getAttribute?.('aria-label') ||
    element.getAttribute?.('title') ||
    element.textContent ||
    ''
  )
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) return '';
  const compact = raw.length > 48 ? `${raw.slice(0, 48).trim()}...` : raw;
  return compact;
};

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, loading } = useAuth();
  const [pathname, setPathname] = useState(location.pathname);
  useEffect(() => setPathname(location.pathname), [location.pathname]);

  const showShortActionPopup = (event) => {
    const el = event.target?.closest?.('button, a');
    if (!el) return;
    const label = getActionLabel(el);
    if (!label) return;
    message.open({
      key: 'ui-action-tip',
      type: 'info',
      content: `Action: ${label}`,
      duration: 1,
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <ProLayout
      {...defaultProps}
      title="HRM"
      logo={false}
      location={{ pathname: pathname || location.pathname }}
      menuItemRender={(item, dom) => (
        <a
          onClick={() => {
            setPathname(item.path || '/');
            navigate(item.path || '/');
          }}
        >
          {dom}
        </a>
      )}
      avatarProps={{
        src: null,
        title: user?.email ?? 'User',
        render: (_, dom) => (
          <Dropdown
            menu={{
              items: [
                { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', onClick: () => logout().then(() => navigate('/login')) },
              ],
            }}
          >
            {dom}
          </Dropdown>
        ),
      }}
      onMenuHeaderClick={() => navigate('/')}
      contentWidth="Fluid"
      contentStyle={{ background: 'transparent' }}
      token={{
        ...siderToken,
        header: {
          colorBgHeader: '#f8fafc',
          colorHeaderTitle: '#0f172a',
        },
      }}
    >
      <div className="app-content" onClickCapture={showShortActionPopup}>
        <Outlet />
      </div>
    </ProLayout>
  );
}
