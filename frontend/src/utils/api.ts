import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const getSalesPerformance = async (params: any) => {
  const response = await api.get('/sales/performance', { params });
  return response.data;
};

export const getToplineScorecard = async (params: any) => {
  const response = await api.get('/topline/scorecard', { params });
  return response.data;
};

export const getSalesExecution = async (params: any) => {
  const response = await api.get('/sales/execution', { params });
  return response.data;
};

export const getVetEducation = async (params: any) => {
  const response = await api.get('/vet/education', { params });
  return response.data;
};

export const getMarketPerformance = async (params: any) => {
  const response = await api.get('/market/performance', { params });
  return response.data;
};

export default api;
