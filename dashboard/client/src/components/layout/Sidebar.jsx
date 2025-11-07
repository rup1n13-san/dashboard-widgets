import { useState } from 'react';
import { useServices } from '../../context/ServicesContext';
import ServiceDetailsModal from '../services/ServiceDetailsModal';
import ServiceItem from '../services/ServiceItem';

const Sidebar = ({ onServiceClick }) => {
	const { services, connectedServices } = useServices();
	const [selectedService, setSelectedService] = useState(null);
	const connectedServiceIds = connectedServices.map((s) => s.id);

	const handleServiceClick = (service) => {
		// Always open the service details modal so user can see templates and stats
		setSelectedService(service);
		// Also call parent handler if provided (for e.g. connect flow)
		onServiceClick?.(service);
	};

	return (
		<>
			<aside className='w-72 bg-white border-r border-gray-200 flex flex-col overflow-hidden h-screen'>
				{/* Header */}
				<div className='p-6 border-b border-gray-200'>
					<div className='flex items-center gap-3'>
						<div className='w-10 h-10 rounded-xl flex items-center justify-center'>
							<svg viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
								<g id='SVGRepo_bgCarrier' strokeWidth='0'></g>
								<g id='SVGRepo_tracerCarrier' strokeLinecap='round' strokeLinejoin='round'></g>
								<g id='SVGRepo_iconCarrier'>
									{' '}
									<path
										d='M12 12C12 11.4477 12.4477 11 13 11H19C19.5523 11 20 11.4477 20 12V19C20 19.5523 19.5523 20 19 20H13C12.4477 20 12 19.5523 12 19V12Z'
										stroke='#000000'
										strokeWidth='2'
										strokeLinecap='round'
									></path>{' '}
									<path
										d='M4 5C4 4.44772 4.44772 4 5 4H8C8.55228 4 9 4.44772 9 5V19C9 19.5523 8.55228 20 8 20H5C4.44772 20 4 19.5523 4 19V5Z'
										stroke='#000000'
										strokeWidth='2'
										strokeLinecap='round'
									></path>{' '}
									<path
										d='M12 5C12 4.44772 12.4477 4 13 4H19C19.5523 4 20 4.44772 20 5V7C20 7.55228 19.5523 8 19 8H13C12.4477 8 12 7.55228 12 7V5Z'
										stroke='#000000'
										strokeWidth='2'
										strokeLinecap='round'
									></path>{' '}
								</g>
							</svg>
						</div>
						<div>
							<h1 className='text-lg font-semibold text-gray-900'>Dashboard</h1>
							<p className='text-xs text-gray-500'>
								{connectedServices.length} service{connectedServices.length !== 1 ? 's' : ''}{' '}
								connecté{connectedServices.length !== 1 ? 's' : ''}
							</p>
						</div>
					</div>
				</div>

				{/* Services List */}
				<div className='flex-1 overflow-y-auto'>
					{/* Connected Services Section */}
					{connectedServices.length > 0 && (
						<div className='p-4'>
							<h2 className='text-xs font-medium text-gray-500 uppercase mb-3'>
								Services Connectés
							</h2>
							<div className='space-y-2'>
								{services
									.filter((service) => connectedServiceIds.includes(service.id))
									.map((service) => (
										<ServiceItem key={service.id} service={service} onClick={handleServiceClick} />
									))}
							</div>
						</div>
					)}

					{/* Disconnected Services Section */}
					<div className='p-4 border-t border-gray-100'>
						<h2 className='text-xs font-medium text-gray-500 uppercase mb-3'>
							Services Disponibles
						</h2>
						<div className='space-y-2'>
							{services
								.filter((service) => !connectedServiceIds.includes(service.id))
								.map((service) => (
									<ServiceItem key={service.id} service={service} onClick={handleServiceClick} />
								))}
						</div>
					</div>
				</div>
			</aside>

			{/* Service Details Modal */}
			<ServiceDetailsModal
				isOpen={!!selectedService}
				onClose={() => setSelectedService(null)}
				service={selectedService}
			/>
		</>
	);
};

export default Sidebar;
// import { useServices } from '../../context/ServicesContext';
// import { FiPlus } from 'react-icons/fi';
// import ServiceItem from './ServiceItem';

// export function Sidebar() {
//   const { services, connectedServices, loading } = useServices();

//   if (loading) {
//     return (
//       <div className="w-80 bg-white border-r border-gray-200 p-4 h-screen">
//         <div className="animate-pulse">
//           <div className="h-8 bg-gray-200 rounded mb-4"></div>
//           <div className="space-y-3">
//             {[1, 2, 3, 4].map((n) => (
//               <div key={n} className="h-12 bg-gray-100 rounded"></div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const connectedServiceIds = connectedServices.map(s => s.id);

//   return (
//     <div className="w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto">
//       {/* Header */}
//       <div className="p-4 border-b border-gray-200">
//         <div className="flex items-center justify-between mb-2">
//           <h2 className="text-xl font-semibold">Dashboard</h2>
//           <button className="text-purple-600 hover:bg-purple-50 p-2 rounded-full">
//             <FiPlus size={20} />
//           </button>
//         </div>
//         <div className="relative">
//           <input
//             type="text"
//             placeholder="Search widgets..."
//             className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg"
//           />
//         </div>
//       </div>

//       {/* Connected Services */}
//       <div className="p-4">
//         <h3 className="text-sm font-medium text-gray-500 mb-3">Connected Services</h3>
//         <div className="space-y-2">
//           {services
//             .filter(service => connectedServiceIds.includes(service.id))
//             .map(service => (
//               <ServiceItem
//                 key={service.id}
//                 service={service}
//                 isConnected={true}
//               />
//             ))}
//         </div>
//       </div>

//       {/* Available Services */}
//       <div className="p-4 border-t border-gray-200">
//         <h3 className="text-sm font-medium text-gray-500 mb-3">Available Services</h3>
//         <div className="space-y-2">
//           {services
//             .filter(service => !connectedServiceIds.includes(service.id))
//             .map(service => (
//               <ServiceItem
//                 key={service.id}
//                 service={service}
//                 isConnected={false}
//               />
//             ))}
//         </div>
//       </div>
//     </div>
//   );
// }
