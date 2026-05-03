import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  InputNumber,
  Switch,
  Button,
  Select,
  Row,
  Col,
  Divider,
  message,
  Space
} from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { getNodes, getSettings, updateSettings } from '../services/api';

const { Option } = Select;

const SettingsPage = () => {
  const [nodes, setNodes] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchNodes();
  }, []);

  const fetchNodes = async () => {
    try {
      setLoading(true);
      const data = await getNodes();
      setNodes(data);
    } catch (error) {
      message.error('获取节点列表失败');
      console.error('Fetch nodes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeSelect = async (nodeId) => {
    setSelectedNode(nodeId);
    try {
      setLoading(true);
      const settings = await getSettings(nodeId);
      form.setFieldsValue({
        cpu_threshold: settings.cpu_threshold,
        memory_threshold: settings.memory_threshold,
        disk_threshold: settings.disk_threshold,
        cpu_alert_enabled: settings.cpu_alert_enabled,
        memory_alert_enabled: settings.memory_alert_enabled,
        disk_alert_enabled: settings.disk_alert_enabled,
      });
    } catch (error) {
      message.error('获取设置失败');
      console.error('Fetch settings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedNode) {
      message.warning('请先选择一个节点');
      return;
    }

    try {
      setSaving(true);
      const values = await form.validateFields();
      await updateSettings(selectedNode, values);
      message.success('设置保存成功');
    } catch (error) {
      if (error.errorFields) {
        message.error('请检查表单填写是否正确');
      } else {
        message.error('保存设置失败');
        console.error('Save settings error:', error);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    form.setFieldsValue({
      cpu_threshold: 80.0,
      memory_threshold: 80.0,
      disk_threshold: 85.0,
      cpu_alert_enabled: true,
      memory_alert_enabled: true,
      disk_alert_enabled: true,
    });
  };

  return (
    <div>
      <Card title="用户设置" loading={loading}>
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div>
            <h4>选择节点</h4>
            <Select
              style={{ width: '100%' }}
              placeholder="请选择一个节点进行设置"
              onChange={handleNodeSelect}
              value={selectedNode || undefined}
              allowClear
            >
              {nodes.map((node) => (
                <Option key={node.id} value={node.id}>
                  {node.name} ({node.ip_address})
                </Option>
              ))}
            </Select>
          </div>

          {selectedNode && (
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                cpu_threshold: 80.0,
                memory_threshold: 80.0,
                disk_threshold: 85.0,
                cpu_alert_enabled: true,
                memory_alert_enabled: true,
                disk_alert_enabled: true,
              }}
            >
              <Divider>CPU 监控设置</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="cpu_threshold"
                    label="CPU 报警阈值 (%)"
                    rules={[
                      { required: true, message: '请输入 CPU 报警阈值' },
                      { type: 'number', min: 0, max: 100, message: '阈值范围应在 0-100 之间' }
                    ]}
                    extra="当 CPU 使用率超过此值时触发报警"
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0}
                      max={100}
                      step={0.5}
                      placeholder="例如: 80.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="cpu_alert_enabled"
                    label="CPU 报警开关"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>内存监控设置</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="memory_threshold"
                    label="内存报警阈值 (%)"
                    rules={[
                      { required: true, message: '请输入内存报警阈值' },
                      { type: 'number', min: 0, max: 100, message: '阈值范围应在 0-100 之间' }
                    ]}
                    extra="当内存使用率超过此值时触发报警"
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0}
                      max={100}
                      step={0.5}
                      placeholder="例如: 80.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="memory_alert_enabled"
                    label="内存报警开关"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>磁盘监控设置</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="disk_threshold"
                    label="磁盘报警阈值 (%)"
                    rules={[
                      { required: true, message: '请输入磁盘报警阈值' },
                      { type: 'number', min: 0, max: 100, message: '阈值范围应在 0-100 之间' }
                    ]}
                    extra="当磁盘使用率超过此值时触发报警"
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0}
                      max={100}
                      step={0.5}
                      placeholder="例如: 85.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="disk_alert_enabled"
                    label="磁盘报警开关"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider />
              <Form.Item>
                <Space>
                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    onClick={handleSave}
                    loading={saving}
                  >
                    保存设置
                  </Button>
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={handleReset}
                  >
                    恢复默认
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          )}

          {!selectedNode && nodes.length > 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
              请从上方选择一个节点来配置其监控设置
            </div>
          )}

          {!selectedNode && nodes.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
              暂无节点，请先在节点管理中添加节点
            </div>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default SettingsPage;
