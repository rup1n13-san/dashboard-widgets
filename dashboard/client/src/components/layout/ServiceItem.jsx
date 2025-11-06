import { FiCheck } from 'react-icons/fi';
import { useServices } from '../../context/ServicesContext';
import { getServiceIcon } from '../../utils/serviceIcons';

export default function ServiceItem({ service, isConnected }) {
	const { connectService, disconnectService } = useServices();

	const handleToggleConnection = async () => {
		if (isConnected) {
			await disconnectService(service.id);
		} else {
			await connectService(service.id);
		}
	};

	const ServiceIcon = getServiceIcon(service.name);

	return (
		<div className='group flex items-center justify-between p-3 rounded-lg hover:bg-gray-50'>
			<div className='flex items-center gap-3'>
				<div
					className={`w-8 h-8 rounded-md flex items-center justify-center ${
						isConnected ? 'bg-blue-100' : 'bg-gray-100'
					}`}
				>
					<ServiceIcon className={`w-5 h-5 ${isConnected ? 'text-blue-600' : 'text-gray-600'}`} />
				</div>
				<div>
					<h4 className='font-medium text-gray-900'>{service.displayName}</h4>
					<p className='text-sm text-gray-500'>
						{isConnected ? `${service.widgetCount || 0} widgets` : 'Not connected'}
					</p>
				</div>
			</div>
			<button
				onClick={handleToggleConnection}
				className={`ml-2 p-2 rounded-full ${
					isConnected
						? 'text-green-600 bg-green-50 hover:bg-green-100'
						: 'text-gray-400 hover:text-gray-600'
				}`}
			>
				<FiCheck
					size={18}
					className={isConnected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
				/>
			</button>
		</div>
	);
}
