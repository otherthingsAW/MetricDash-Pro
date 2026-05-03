import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Layout, Menu, theme } from 'antd';
import {
  DashboardOutlined,
  ServerOutlined,
  SettingOutlined,
  HistoryOutlined,
  BellOutlined
} from '@ant-design/icons';
import Dashboard from './components/Dashboard';
import NodeManagement from './components/NodeManagement';
import SettingsPage from './components/SettingsPage';
import MetricsTimeline from './components/MetricsTimeline';
import AlertsPage from './components/AlertsPage';

const { Header, Content, Sider } = Layout;

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">仪表盘</Link>,
    },
    {
      key: '/nodes',
      icon: <ServerOutlined />,
      label: <Link to="/nodes">节点管理</Link>,
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: <Link to="/settings">用户设置</Link>,
    },
    {
      key: '/metrics',
      icon: <HistoryOutlined />,
      label: <Link to="/metrics">历史指标</Link>,
    },
    {
      key: '/alerts',
      icon: <BellOutlined />,
      label: <Link to="/alerts">报警记录</Link>,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={(value) => setCollapsed(value)}
        theme="dark"
      >
        <div 
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? 14 : 18,
            fontWeight: 'bold',
            background: 'rgba(255, 255, 255, 0.1)',
            margin: 16,
            borderRadius: 8
          }}
        >
          {collapsed ? 'MD' : 'MetricDash-Pro'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <div style={{ padding: '0 24px', fontSize: 16, fontWeight: 500 }}>
            服务器性能监控控制台
          </div>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            overflow: 'auto'
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/nodes" element={<NodeManagement />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/metrics" element={<MetricsTimeline />} />
            <Route path="/alerts" element={<AlertsPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}
