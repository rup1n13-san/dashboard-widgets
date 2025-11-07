import axiosClient from './axiosClient';

export const servicesApi = {
	getServices: () => axiosClient.get('/services'),
	getConnectedServices: () => axiosClient.get('/services/connected'),
	connectService: (serviceId) => axiosClient.post(`/services/${serviceId}/connect`),
	disconnectService: (serviceId) => axiosClient.post(`/services/${serviceId}/disconnect`),
	// Widgets (user instances) endpoints
	// Backend exposes instances under /widgets/instances
	getUserWidgets: () => axiosClient.get('/widgets/instances'),
	createUserWidget: (payload) => axiosClient.post('/widgets/instances', payload),
	updateUserWidget: (id, payload) => axiosClient.put(`/widgets/instances/${id}`, payload),
	deleteUserWidget: (id) => axiosClient.delete(`/widgets/instances/${id}`)
};
