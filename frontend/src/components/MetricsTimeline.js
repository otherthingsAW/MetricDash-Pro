import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Select,
  DatePicker,
  Button,
  Spin,
  Empty,
  Row,
  Col,
  Tag,
  Space,
  message,
  Typography,
  Divider
} from 'antd';
import { 
  ReloadOutlined, 
  LoadMoreOutlined,
  CalendarOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { getNodes, getNodeMetrics } from '../services/api';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const MetricsTimeline = () => {
  const [nodes, setNodes] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    fetchNodes();
  }, []);

  const fetchNodes = async () => {
    try {
      const data = await getNodes();
      setNodes(data);
    } catch (error) {
      message.error('获取节点列表失败');
      console.error('Fetch nodes error:', error);
    }
  };

  const fetchMetrics = useCallback(async (isLoadMore = false) => {
    if (!selectedNode) return;

    try {
      const isInitialLoad = !isLoadMore;
      if (isInitialLoad) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = {
        per_page: 20,
      };

      if (isLoadMore && nextCursor) {
        params.cursor = nextCursor;
      }

      if (dateRange && dateRange.length === 2) {
        params.start_time = dateRange[0].toISOString();
        params.end_time = dateRange[1].toISOString();
      }

      const response = await getNodeMetrics(selectedNode, params);

      if (isLoadMore) {
        setMetrics(prev => [...prev, ...response.metrics]);
      } else {
        setMetrics(response.metrics);
      }

      setNextCursor(response.next_cursor);
      setHasMore(response.has_more);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        if (!isLoadMore) {
          setMetrics([]);
          setHasMore(false);
        }
      } else {
        message.error('获取指标数据失败');
        console.error('Fetch metrics error:', error);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [selectedNode, nextCursor, dateRange]);

  useEffect(() => {
    if (selectedNode) {
      fetchMetrics(false);
    } else {
      setMetrics([]);
      setHasMore(false);
      setNextCursor(null);
    }
  }, [selectedNode, fetchMetrics]);

  const handleNodeSelect = (nodeId) => {
    setSelectedNode(nodeId);
    setMetrics([]);
    setHasMore(false);
    setNextCursor(null);
  };

  const handleDateRangeChange = (dates) => {
    setDateRange(dates);
    if (selectedNode && dates) {
      fetchMetrics(false);
    }
  };

  const handleRefresh = () => {
    if (selectedNode) {
      fetchMetrics(false);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      fetchMetrics(true);
    }
  };

  const getUsageColor = (usage, threshold = 80) => {
    if (usage >= threshold) return '#ff4d4f';
    if (usage >= threshold * 0.8) return '#faad14';
    return '#52c41a';
  };

  const getTagColor = (usage, threshold = 80) => {
    if (usage >= threshold) return 'red';
    if (usage >= threshold * 0.8) return 'orange';
    return 'green';
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '-';
    return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
  };

  const groupByDate = (metricsList) => {
    const groups = {};
    metricsList.forEach(metric => {
      const dateKey = dayjs(metric.timestamp).format('YYYY-MM-DD');
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(metric);
    });
    return groups;
  };

  const groupedMetrics = groupByDate(metrics);

  return (
    <div>
      <Card
        title="历史性能指标"
        extra={
          <Button 
            icon={<ReloadOutlined />} 
            onClick={handleRefresh}
            disabled={!selectedNode || loading}
          >
            刷新
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Row gutter={16}>
            <Col span={8}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                选择节点
              </label>
              <Select
                style={{ width: '100%' }}
                placeholder="请选择一个节点"
                onChange={handleNodeSelect}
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
            </Col>
            <Col span={12}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                时间范围（可选）
              </label>
              <RangePicker
                style={{ width: '100%' }}
                showTime
                format="YYYY-MM-DD HH:mm:ss"
                placeholder={['开始时间', '结束时间']}
                onChange={handleDateRangeChange}
                value={dateRange}
              />
            </Col>
            <Col span={4}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                &nbsp;
              </label>
              <Button 
                onClick={handleRefresh}
                type="primary"
                disabled={!selectedNode || loading}
              >
                查询
              </Button>
            </Col>
          </Row>

          <Divider />

          <Spin spinning={loading}>
            {!selectedNode ? (
              <Empty description="请先选择一个节点查看历史指标" />
            ) : metrics.length === 0 && !loading ? (
              <Empty description="暂无指标数据" />
            ) : (
              <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                {Object.keys(groupedMetrics).sort().reverse().map((dateKey) => (
                  <div key={dateKey}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      marginBottom: 16,
                      marginTop: dateKey === Object.keys(groupedMetrics).sort().reverse()[0] ? 0 : 24
                    }}>
                      <CalendarOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                      <Text strong style={{ fontSize: 16 }}>
                        {dayjs(dateKey).format('YYYY年MM月DD日')}
                      </Text>
                      <Text type="secondary" style={{ marginLeft: 16 }}>
                        共 {groupedMetrics[dateKey].length} 条记录
                      </Text>
                    </div>

                    {groupedMetrics[dateKey].map((metric, index) => (
                      <Card 
                        key={metric.id} 
                        size="small"
                        style={{ 
                          marginBottom: 12,
                          borderLeft: `4px solid ${
                            (metric.cpu_usage >= 80 || metric.memory_usage >= 80 || metric.disk_usage >= 85) 
                              ? '#ff4d4f' 
                              : '#1890ff'
                          }`
                        }}
                      >
                        <Row gutter={16} align="middle">
                          <Col span={6}>
                            <Space>
                              <ClockCircleOutlined style={{ color: '#666' }} />
                              <Text type="secondary">
                                {formatTime(metric.timestamp)}
                              </Text>
                            </Space>
                          </Col>
                          <Col span={18}>
                            <Space wrap size="large">
                              <div>
                                <Text type="secondary" style={{ marginRight: 8 }}>CPU:</Text>
                                <Tag 
                                  color={getTagColor(metric.cpu_usage, 80)}
                                  style={{ margin: 0 }}
                                >
                                  {metric.cpu_usage?.toFixed(1)}%
                                </Tag>
                              </div>
                              <div>
                                <Text type="secondary" style={{ marginRight: 8 }}>内存:</Text>
                                <Tag 
                                  color={getTagColor(metric.memory_usage, 80)}
                                  style={{ margin: 0 }}
                                >
                                  {metric.memory_usage?.toFixed(1)}%
                                </Tag>
                              </div>
                              <div>
                                <Text type="secondary" style={{ marginRight: 8 }}>磁盘:</Text>
                                <Tag 
                                  color={getTagColor(metric.disk_usage, 85)}
                                  style={{ margin: 0 }}
                                >
                                  {metric.disk_usage?.toFixed(1)}%
                                </Tag>
                              </div>
                            </Space>
                          </Col>
                        </Row>
                      </Card>
                    ))}
                  </div>
                ))}

                {hasMore && (
                  <div className="load-more-container">
                    <Button
                      type="dashed"
                      onClick={handleLoadMore}
                      loading={loadingMore}
                      icon={<LoadMoreOutlined />}
                      style={{ width: '100%', height: 40 }}
                    >
                      {loadingMore ? '加载中...' : '加载更多'}
                    </Button>
                  </div>
                )}

                {!hasMore && metrics.length > 0 && (
                  <div style={{ textAlign: 'center', padding: '24px 0', color: '#999' }}>
                    没有更多数据了
                  </div>
                )}
              </div>
            )}
          </Spin>
        </Space>
      </Card>
    </div>
  );
};

export default MetricsTimeline;
