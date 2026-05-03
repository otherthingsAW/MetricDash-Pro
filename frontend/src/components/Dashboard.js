import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, message } from 'antd';
import { 
  ArrowUpOutlined, 
  ArrowDownOutlined, 
  ServerOutlined,
  DashboardOutlined,
  AlertOutlined 
} from '@ant-design/icons';
import { getNodes, getLatestMetric } from '../services/api';
import dayjs from 'dayjs';

const Dashboard = () => {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nodeMetrics, setNodeMetrics] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const nodesData = await getNodes();
      setNodes(nodesData);

      const metricsMap = {};
      for (const node of nodesData) {
        try {
          const latest = await getLatestMetric(node.id);
          metricsMap[node.id] = latest;
        } catch (err) {
          console.error(`Failed to get metrics for node ${node.id}:`, err);
        }
      }
      setNodeMetrics(metricsMap);
    } catch (error) {
      message.error('获取仪表盘数据失败');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'green';
      case 'inactive': return 'default';
      case 'error': return 'red';
      default: return 'default';
    }
  };

  const getUsageColor = (usage, threshold = 80) => {
    if (usage >= threshold) return '#ff4d4f';
    if (usage >= threshold * 0.8) return '#faad14';
    return '#52c41a';
  };

  const columns = [
    {
      title: '节点名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <span>
          <ServerOutlined style={{ marginRight: 8 }} />
          {text}
        </span>
      ),
    },
    {
      title: 'IP 地址',
      dataIndex: 'ip_address',
      key: 'ip_address',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status === 'active' ? '在线' : status === 'inactive' ? '离线' : '错误'}
        </Tag>
      ),
    },
    {
      title: 'CPU 使用率',
      key: 'cpu',
      render: (_, record) => {
        const metrics = nodeMetrics[record.id];
        if (!metrics) return <span style={{ color: '#999' }}>暂无数据</span>;
        return (
          <span style={{ color: getUsageColor(metrics.cpu_usage) }}>
            {metrics.cpu_usage?.toFixed(1)}%
          </span>
        );
      },
    },
    {
      title: '内存使用率',
      key: 'memory',
      render: (_, record) => {
        const metrics = nodeMetrics[record.id];
        if (!metrics) return <span style={{ color: '#999' }}>暂无数据</span>;
        return (
          <span style={{ color: getUsageColor(metrics.memory_usage) }}>
            {metrics.memory_usage?.toFixed(1)}%
          </span>
        );
      },
    },
    {
      title: '磁盘使用率',
      key: 'disk',
      render: (_, record) => {
        const metrics = nodeMetrics[record.id];
        if (!metrics) return <span style={{ color: '#999' }}>暂无数据</span>;
        return (
          <span style={{ color: getUsageColor(metrics.disk_usage) }}>
            {metrics.disk_usage?.toFixed(1)}%
          </span>
        );
      },
    },
    {
      title: '最后更新',
      key: 'updated',
      render: (_, record) => {
        const metrics = nodeMetrics[record.id];
        if (!metrics || !metrics.timestamp) return <span style={{ color: '#999' }}>-</span>;
        return dayjs(metrics.timestamp).format('MM-DD HH:mm:ss');
      },
    },
  ];

  const activeNodes = nodes.filter(n => n.status === 'active').length;
  const inactiveNodes = nodes.filter(n => n.status === 'inactive').length;

  return (
    <div>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总节点数"
              value={nodes.length}
              prefix={<ServerOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="在线节点"
              value={activeNodes}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="离线节点"
              value={inactiveNodes}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活跃报警"
              value={0}
              prefix={<AlertOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card 
        title="节点状态概览" 
        style={{ marginTop: 24 }}
        extra={<a onClick={fetchDashboardData}>刷新</a>}
      >
        <Table
          columns={columns}
          dataSource={nodes}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
