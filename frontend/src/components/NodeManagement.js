import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Popconfirm,
  message,
  Card,
  Tag,
  Descriptions
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { getNodes, createNode, updateNode, deleteNode, getLatestMetric } from '../services/api';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const NodeManagement = () => {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [nodeMetrics, setNodeMetrics] = useState({});
  const [form] = Form.useForm();

  useEffect(() => {
    fetchNodes();
  }, []);

  const fetchNodes = async () => {
    try {
      setLoading(true);
      const data = await getNodes();
      setNodes(data);

      const metricsMap = {};
      for (const node of data) {
        try {
          const latest = await getLatestMetric(node.id);
          metricsMap[node.id] = latest;
        } catch (err) {
          console.error(`Failed to get metrics for node ${node.id}:`, err);
        }
      }
      setNodeMetrics(metricsMap);
    } catch (error) {
      message.error('获取节点列表失败');
      console.error('Fetch nodes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedNode(null);
    form.resetFields();
    form.setFieldsValue({ status: 'inactive' });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setSelectedNode(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (nodeId) => {
    try {
      await deleteNode(nodeId);
      message.success('节点删除成功');
      fetchNodes();
    } catch (error) {
      message.error('删除节点失败');
      console.error('Delete node error:', error);
    }
  };

  const handleViewDetail = async (record) => {
    setSelectedNode(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (selectedNode) {
        await updateNode(selectedNode.id, values);
        message.success('节点更新成功');
      } else {
        await createNode(values);
        message.success('节点创建成功');
      }
      
      setModalVisible(false);
      fetchNodes();
    } catch (error) {
      if (error.errorFields) {
        message.error('请检查表单填写是否正确');
      } else {
        message.error(selectedNode ? '更新节点失败' : '创建节点失败');
        console.error('Submit error:', error);
      }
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

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '节点名称',
      dataIndex: 'name',
      key: 'name',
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
        if (!metrics) return <span style={{ color: '#999' }}>-</span>;
        return <span>{metrics.cpu_usage?.toFixed(1)}%</span>;
      },
    },
    {
      title: '内存使用率',
      key: 'memory',
      render: (_, record) => {
        const metrics = nodeMetrics[record.id];
        if (!metrics) return <span style={{ color: '#999' }}>-</span>;
        return <span>{metrics.memory_usage?.toFixed(1)}%</span>;
      },
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      render: (time) => time ? dayjs(time).format('MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<InfoCircleOutlined />} 
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个节点吗？"
            description="删除后将无法恢复相关数据"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="节点管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加节点
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={nodes}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={selectedNode ? '编辑节点' : '添加节点'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'inactive' }}
        >
          <Form.Item
            name="name"
            label="节点名称"
            rules={[{ required: true, message: '请输入节点名称' }]}
          >
            <Input placeholder="请输入节点名称" />
          </Form.Item>
          
          <Form.Item
            name="ip_address"
            label="IP 地址"
            rules={[
              { required: true, message: '请输入 IP 地址' },
              { pattern: /^(\d{1,3}\.){3}\d{1,3}$/, message: '请输入有效的 IP 地址' }
            ]}
          >
            <Input placeholder="例如: 192.168.1.1" />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} placeholder="请输入节点描述（可选）" />
          </Form.Item>
          
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Option value="active">在线</Option>
              <Option value="inactive">离线</Option>
              <Option value="error">错误</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="节点详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {selectedNode && (
          <div>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="节点名称">{selectedNode.name}</Descriptions.Item>
              <Descriptions.Item label="IP 地址">{selectedNode.ip_address}</Descriptions.Item>
              <Descriptions.Item label="描述">{selectedNode.description || '-'}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={getStatusColor(selectedNode.status)}>
                  {selectedNode.status === 'active' ? '在线' : selectedNode.status === 'inactive' ? '离线' : '错误'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {selectedNode.created_at ? dayjs(selectedNode.created_at).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {selectedNode.updated_at ? dayjs(selectedNode.updated_at).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
            </Descriptions>

            {nodeMetrics[selectedNode.id] && (
              <Card title="最新性能指标" size="small" style={{ marginTop: 16 }}>
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="CPU 使用率">
                    {nodeMetrics[selectedNode.id].cpu_usage?.toFixed(1)}%
                  </Descriptions.Item>
                  <Descriptions.Item label="内存使用率">
                    {nodeMetrics[selectedNode.id].memory_usage?.toFixed(1)}%
                  </Descriptions.Item>
                  <Descriptions.Item label="磁盘使用率">
                    {nodeMetrics[selectedNode.id].disk_usage?.toFixed(1)}%
                  </Descriptions.Item>
                  <Descriptions.Item label="采集时间">
                    {nodeMetrics[selectedNode.id].timestamp 
                      ? dayjs(nodeMetrics[selectedNode.id].timestamp).format('YYYY-MM-DD HH:mm:ss') 
                      : '-'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NodeManagement;
