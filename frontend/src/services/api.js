import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getNodes = async () => {
  const response = await api.get('/nodes/');
  return response.data;
};

export const getNode = async (nodeId) => {
  const response = await api.get(`/nodes/${nodeId}`);
  return response.data;
};

export const createNode = async (nodeData) => {
  const response = await api.post('/nodes/', nodeData);
  return response.data;
};

export const updateNode = async (nodeId, nodeData) => {
  const response = await api.put(`/nodes/${nodeId}`, nodeData);
  return response.data;
};

export const deleteNode = async (nodeId) => {
  const response = await api.delete(`/nodes/${nodeId}`);
  return response.data;
};

export const getSettings = async (nodeId) => {
  const response = await api.get(`/settings/${nodeId}`);
  return response.data;
};

export const updateSettings = async (nodeId, settingsData) => {
  const response = await api.put(`/settings/${nodeId}`, settingsData);
  return response.data;
};

export const getAllSettings = async () => {
  const response = await api.get('/settings/');
  return response.data;
};

export const getNodeMetrics = async (nodeId, params = {}) => {
  const response = await api.get(`/metrics/${nodeId}`, { params });
  return response.data;
};

export const getLatestMetric = async (nodeId) => {
  const response = await api.get(`/metrics/${nodeId}/latest`);
  return response.data;
};

export const getAggregatedMetrics = async (nodeId, params = {}) => {
  const response = await api.get(`/metrics/${nodeId}/aggregate`, { params });
  return response.data;
};

export default api;
