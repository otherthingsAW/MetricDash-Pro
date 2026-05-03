import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Space,
  Select,
  Button,
  Empty,
  Spin,
  message,
  Typography
} from 'antd';
import { ReloadOutlined, BellOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { getNodes } from '../services/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text } = Typography;

const AlertsPage = () => {
  const [nodes, setNodes] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchNodes();
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [selectedNode, statusFilter]);

  const fetchNodes = async () => {
    try {
      const data = await getNodes();
      setNodes(data);
    } catch (error) {
      message.error('获取节点列表失败');
      console.error('Fetch nodes error:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const mockAlerts = [
        {
          id: 1,
          node_id: 1,
          metric_type: 'cpu',
          threshold_value: 80.0,
          actual_value: 92.5,
          message: 'CPU usage 92.5% exceeds threshold 80.0%',
          status: 'active',
          timestamp: dayjs().subtract(5, 'minutes').toISOString(),
          resolved_at: null
        },
        {
          id: 2,
          node_id: 1,
          metric_type: 'memory',
          threshold_value: 80.0,
          actual_value: 88.2,
          message: 'Memory usage 88.2% exceeds threshold 80.0%',
          status: 'resolved',
          timestamp: dayjs().subtract(1, 'hour').toISOString(),
          resolved_at: dayjs().subtract(30, 'minutes').toISOString()
        },
        {
          id: 3,
          node_id: 2,
          metric_type: 'disk',
          threshold_value: 85.0,
          actual_value: 91.8,
          message: 'Disk usage 91.8% exceeds threshold 85.0%',
          status: 'active',
          timestamp: dayjs().subtract(2, 'hours').toISOString(),
          resolved_at: null
        }
      ];

      let filteredAlerts = [...mockAlerts];

      if (selectedNode) {
        filteredAlerts = filteredAlerts.filter(a => a.node_id === selectedNode);
      }

      if (statusFilter !== 'all') {
        filteredAlerts = filteredAlerts.filter(a => a.status === statusFilter);
      }

      setAlerts(filteredAlerts);
    } catch (error) {
      message.error('获取报警记录失败');
      console.error('Fetch alerts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMetricTypeColor = (type) => {
    switch (type) {
      case 'cpu': return 'blue';
      case 'memory': return 'green';
      case 'disk': return 'orange';
      default: return 'default';
    }
  };

  const getMetricTypeName = (type) => {
    switch (type) {
      case 'cpu': return 'CPU';
      case 'memory': return '内存';
      case 'disk': return '磁盘';
      default: return type;
    }
  };

  const getStatusColor = (status) => {
    return status === 'active' ? 'red' : 'green';
  };

  const getStatusName = (status) => {
    return status === 'active' ? '活跃' : '已解决';
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '节点',
      key: 'node',
      render: (_, record) => {
        const node = nodes.find(n => n.id === record.node_id);
        return node ? (
          <Text>{node.name} ({node.ip_address})</Text>
        ) : (
          <Text type="secondary">节点 {record.node_id}</Text>
        );
      },
    },
    {
      title: '指标类型',
      dataIndex: 'metric_type',
      key: 'metric_type',
      render: (type) => (
        <Tag color={getMetricTypeColor(type)}>
          {getMetricTypeName(type)}
        </Tag>
      ),
    },
    {
      title: '阈值',
      key: 'threshold',
      render: (_, record) => (
        <Text>{record.threshold_value}%</Text>
      ),
    },
    {
      title: '实际值',
      key: 'actual',
      render: (_, record) => (
        <Text strong style={{ color: record.status === 'active' ? '#ff4d4f' : '#52c41a' }}>
          {record.actual_value}%
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)} icon={status === 'resolved' ? <CheckCircleOutlined /> : <BellOutlined />}>
          {getStatusName(status)}
        </Tag>
      ),
    },
    {
      title: '触发时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: '解决时间',
      dataIndex: 'resolved_at',
      key: 'resolved_at',
      render: (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
  ];

  return (
    <div>
      <Card
        title="报警记录"
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchAlerts}>
            刷新
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }}>
          <Select
            style={{ width: 200 }}
            placeholder="选择节点"
            onChange={setSelectedNode}
            value={selectedNode || undefined}
            allowClear
            showSearch
            optionFilterProp="children"
          >
            {nodes.map((node) => (
              <Option key={node.id} value={node.id}>
                {node.name} ({node.ip_address})
              </Option>
            ))}
          </Select>
          <Select
            style={{ width: 150 }}
            value={statusFilter}
            onChange={setStatusFilter}
          >
            <Option value="all">全部状态</Option>
            <Option value="active">活跃</Option>
            <Option value="resolved">已解决</Option>
          </Select>
        </Space>

        <Spin spinning={loading}>
          {alerts.length === 0 && !loading ? (
            <Empty description="暂无报警记录" />
          ) : (
            <Table
              columns={columns}
              dataSource={alerts}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              rowClassName={(record) => record.status === 'active' ? 'alert-item' : 'alert-item resolved'}
            />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default AlertsPage;
