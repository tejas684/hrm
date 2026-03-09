import { Card, Row, Col } from 'antd';
import { UserOutlined, TeamOutlined, DollarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const cardLinks = [
  { title: 'Auth & Users', path: '/auth/users', icon: UserOutlined, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)' },
  { title: 'Core HR', path: '/core-hr/locations', icon: TeamOutlined, color: '#2563eb', bg: 'rgba(37, 99, 235, 0.12)' },
  { title: 'Payroll', path: '/payroll/pay-components', icon: DollarOutlined, color: '#059669', bg: 'rgba(5, 150, 105, 0.12)' },
  { title: 'Time & Attendance', path: '/time-attendance/shifts', icon: ClockCircleOutlined, color: '#ea580c', bg: 'rgba(234, 88, 12, 0.12)' },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Welcome, {user?.email}</p>
      <Row gutter={[20, 20]} className="dashboard-cards">
        {cardLinks.map(({ title, path, icon: Icon, color, bg }, index) => (
          <Col key={path} xs={24} sm={12} lg={6}>
            <div
              className="card-entrance"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <Link to={path} style={{ textDecoration: 'none' }}>
                <Card
                  hoverable
                  className="dashboard-card"
                  style={{
                    borderLeft: `4px solid ${color}`,
                  }}
                  styles={{ body: { padding: '22px 24px' } }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: bg,
                        color,
                      }}
                    >
                      <Icon style={{ fontSize: 24 }} />
                    </span>
                    <span style={{ color: 'rgba(15, 23, 42, 0.88)', fontWeight: 600 }}>{title}</span>
                  </div>
                </Card>
              </Link>
            </div>
          </Col>
        ))}
      </Row>
    </>
  );
}
