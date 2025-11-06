import axiosClient from './axiosClient';

export const servicesApi = {
  getServices: () => axiosClient.get('/services'),
  getConnectedServices: () => axiosClient.get('/services/connected'),
  connectService: (serviceId) => axiosClient.post(`/services/${serviceId}/connect`),
  disconnectService: (serviceId) => axiosClient.post(`/services/${serviceId}/disconnect`),
};