import { getServiceIcon } from "../../utils/serviceIconsSimple";

const ServiceItem = ({ service, onClick }) => {
	const totalWidgets = service._count?.widgets ?? (service.widgets ? service.widgets.length : 0);

	const ServiceIcon = getServiceIcon(service.name);

	const activeInstances =
		service.activeInstances ??
		(service.widgets ? service.widgets.reduce((sum, w) => sum + (w.instances?.length || 0), 0) : 0);

	return (
		<div
			className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
				!service.serviceConnection && 'opacity-60'
			}`}
			onClick={() => onClick && onClick(service)}
		>
			<div
				className='w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm shrink-0'
				style={{ backgroundColor: service.color }}
			>
				<ServiceIcon className='w-5 h-5 text-blue-600' />
			</div>

			<div className='flex-1 min-w-0'>
				<div className='flex items-center justify-between gap-2 mb-0.5'>
					<span className='font-medium text-sm text-gray-900'>
						{service.displayName || service.name}
					</span>
					{service.serviceConnection?.length > 0 ? (
						<svg className='w-4 h-4 shrink-0' viewBox='0 0 16 16' fill='none'>
							<circle cx='8' cy='8' r='7' fill='#10B981' />
							<path d='M5 8l2 2 4-4' stroke='white' strokeWidth='2' strokeLinecap='round' />
						</svg>
					) : (
						<svg className='w-4 h-4 shrink-0' viewBox='0 0 16 16' fill='none'>
							<circle cx='8' cy='8' r='7' stroke='#9CA3AF' strokeWidth='2' />
						</svg>
					)}
				</div>
				<span className='text-xs text-gray-500'>
					{`${activeInstances} widget${activeInstances !== 1 ? 's' : ''} actif${
						activeInstances !== 1 ? 's' : ''
					} / ${totalWidgets} disponible${totalWidgets !== 1 ? 's' : ''}`}
				</span>
			</div>
		</div>
	);
};

export default ServiceItem;
