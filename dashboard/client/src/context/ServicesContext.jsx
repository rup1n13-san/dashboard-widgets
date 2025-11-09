import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/servicesApi';
import { useAuth } from '../hooks/useAuth';

const ServicesContext = createContext(null);

export function ServicesProvider({ children }) {
	const [services, setServices] = useState([]);
	const [connectedServices, setConnectedServices] = useState([]);
	const [loading, setLoading] = useState(true);

	const { user } = useAuth();

	useEffect(() => {
		if (user?.isEmailVerified) {
			loadServices();
		}
	}, [user]);

	const loadServices = async () => {
		try {
			setLoading(true);
			const [servicesResponse, connectedResponse] = await Promise.all([
				servicesApi.getServices(),
				servicesApi.getConnectedServices()
			]);

			setServices(servicesResponse.data);
			setConnectedServices(connectedResponse.data);
		} catch (error) {
			console.error('Failed to load services:', error);
			if (!user?.isEmailVerified) {
				return; // Silent fail if email not verified
			}
			toast.error('Failed to load services');
		} finally {
			setLoading(false);
		}
	};

	const connectService = async (serviceId) => {
		try {
			await servicesApi.connectService(serviceId);
			await loadServices(); // Reload services to update state
			toast.success('Service connected successfully');
		} catch (error) {
			console.error('Failed to connect service:', error);
			toast.error('Failed to connect service');
		}
	};

	const disconnectService = async (serviceId) => {
		try {
			await servicesApi.disconnectService(serviceId);
			await loadServices(); // Reload services to update state
			toast.success('Service disconnected successfully');
		} catch (error) {
			console.error('Failed to disconnect service:', error);
			toast.error('Failed to disconnect service');
		}
	};

	return (
		<ServicesContext.Provider
			value={{
				services,
				connectedServices,
				loading,
				connectService,
				disconnectService,
				refreshServices: loadServices
			}}
		>
			{children}
		</ServicesContext.Provider>
	);
}

export function useServices() {
	const context = useContext(ServicesContext);
	if (!context) {
		throw new Error('useServices must be used within a ServicesProvider');
	}
	return context;
}
