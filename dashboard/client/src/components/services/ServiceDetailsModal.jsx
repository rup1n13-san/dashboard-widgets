import { useState } from 'react';
import { useWidgets } from '../../context/WidgetsContext';

const ServiceDetailsModal = ({ isOpen, onClose, service }) => {
	const [selectedWidget, setSelectedWidget] = useState(null);
	const widgetsCtx = useWidgets();
	const { addWidget } = widgetsCtx;

	if (!isOpen) return null;

	return (
		<div
			className='fixed inset-0 bg-black/20 backdrop-blur-[3px] flex items-center justify-center z-50'
			onClick={onClose}
		>
			<div
				className='bg-white rounded-2xl shadow-xl w-full max-w-md mx-4'
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className='flex items-center justify-between p-6 border-b border-gray-200'>
					<div className='flex items-center gap-3'>
						<div
							className='w-10 h-10 rounded-xl flex items-center justify-center'
							style={{ backgroundColor: service.color || '#6366F1' }}
						>
							{service.icon}
						</div>
						<div>
							<h2 className='text-xl font-semibold text-gray-900'>{service.displayName}</h2>
							<p className='text-sm text-gray-500'>
								{service.totalWidgets} widgets disponibles · {service.activeInstances} actifs
							</p>
						</div>
					</div>
					<button onClick={onClose} className='text-gray-400 hover:text-gray-600 transition-colors'>
						<svg className='w-6 h-6' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M6 18L18 6M6 6l12 12'
							/>
						</svg>
					</button>
				</div>

				{/* Widgets List */}
				<div className='p-6'>
					<div className='space-y-4'>
						{service.widgets?.map((widget) => (
							<div
								key={widget.id}
								className='p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors'
							>
								<div className='flex items-start justify-between'>
									<div className='flex-1' onClick={() => setSelectedWidget(widget)}>
										<h3 className='font-medium text-gray-900'>{widget.displayName}</h3>
										{widget.description && (
											<p className='text-sm text-gray-500 mt-1'>{widget.description}</p>
										)}
										{widget.instances?.length > 0 && (
											<div className='mt-2 inline-flex items-center px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full'>
												{widget.instances.length} instance{widget.instances.length !== 1 ? 's' : ''}{' '}
												active{widget.instances.length !== 1 ? 's' : ''}
											</div>
										)}
									</div>
									<div className='ml-4 shrink-0'>
										<button
											className='px-3 py-1.5 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700'
											onClick={async () => {
												// create instance using template id and empty config by default
												try {
													await addWidget({ widgetId: widget.id, config: {} });
													// refresh list of widgets in parent contexts if desired
													setSelectedWidget(null);
													onClose();
												} catch (err) {
													console.error('Failed to add widget instance', err);
												}
											}}
										>
											Ajouter
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Widget Details Popup */}
			{selectedWidget && (
				<div
					className='absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center'
					onClick={() => setSelectedWidget(null)}
				>
					<div
						className='bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6'
						onClick={(e) => e.stopPropagation()}
					>
						<h3 className='text-xl font-semibold mb-2'>{selectedWidget.displayName}</h3>
						<p className='text-gray-600 mb-4'>{selectedWidget.description}</p>

						{/* Config Schema if any */}
						{selectedWidget.configSchema && (
							<div className='mb-4'>
								<h4 className='font-medium text-gray-700 mb-2'>Configuration</h4>
								<pre className='bg-gray-50 p-3 rounded-lg text-sm'>
									{JSON.stringify(selectedWidget.configSchema, null, 2)}
								</pre>
							</div>
						)}

						{/* Footer Actions */}
						<div className='flex justify-end gap-3 mt-6'>
							<button
								onClick={() => setSelectedWidget(null)}
								className='px-4 py-2 text-gray-600 hover:text-gray-900'
							>
								Fermer
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ServiceDetailsModal;
