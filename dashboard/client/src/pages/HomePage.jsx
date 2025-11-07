import { useState } from 'react';
import WidgetRenderer from '../components/widgets/WidgetRenderer';
import AddWidgetModal from '../components/widgets/addWidgetModal';
import { useServices } from '../context/ServicesContext';
import { useWidgets } from '../context/WidgetsContext';

//  function HomePage() {
//  	const { user, logout } = useAuth();

//  	const handleRemoveWidget = () => {
//  		console.log('Widget removed');
//  	};

//  	const widget = {
//  		id: 'google-search-1',
//  		service: 'Google Search',
//  		title: 'Web Search',
//  		color: '#4285F4'
//  	};

//  	return (
//  		<div className='min-h-screen bg-linear-gradient-to-br from-gray-50 to-gray-100 p-6'>
//  			<div className='max-w-7xl mx-auto'>
//  				{/* Header */}
//  				<div className='mb-8 flex items-center justify-between w-full'>
//  					<div>
//  						<h1 className='text-3xl font-bold text-gray-900 mb-2'>My Dashboard</h1>
//  						<p className='text-gray-600'>Test Google Search Widget</p>
//  					</div>
//  					<div className='flex items-center gap-4'>
//  						{user ? (
//  							<div className='flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm'>
//  								<div className='text-sm text-gray-700'>{user.email}</div>
//  								<button
//  									onClick={logout}
//  									className='ml-2 px-3 py-1 bg-red-50 text-red-600 rounded-md text-sm hover:bg-red-100'
//  								>
//  									Logout
//  						</button>
//  						) : (
//  							<div className='text-sm text-gray-500'>Not signed in</div>
//  						)}
//  					</div>
//  				</div>
//
//  				{/* Widget Test Area */}
//  				<div className='max-w-xl mx-auto'>
//  					<GoogleSearchWidget widget={widget} onRemove={handleRemoveWidget} />
//  				</div>
//  			</div>
//  		</div>
//  	);
//   }

const HomePage = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const { services } = useServices();
	const widgetsCtx = useWidgets();
	const widgets = widgetsCtx.widgets || [];
	//console.log('widgets loaded:', widgets);

	const handleAddWidget = () => {
		setIsModalOpen(true);
	};

	const handleRefreshWidgetInstance = async (instanceId) => {
		try {
			// Mise à jour uniquement du widget spécifique
			const instance = widgets.find((w) => w.id === instanceId);
			if (instance) {
				await widgetsCtx.loadWidgets();
			}
		} catch (e) {
			console.error(e);
		}
	};

	const handleSettingsWidget = (widgetId) => {
		console.log('Settings widget:', widgetId);
	};

	const handleDeleteWidgetInstance = async (widgetId) => {
		if (window.confirm('Supprimer ce widget ?')) {
			await widgetsCtx.removeWidget(widgetId);
		}
	};

	return (
		<>
			<div className='w-full px-4 sm:px-6 lg:px-8'>
				{widgets.length > 0 ? (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
						{widgets.map((instance) => (
							<WidgetRenderer
								key={instance.id}
								widget={instance.widget}
								instance={instance}
								onRefresh={handleRefreshWidgetInstance}
								onSettings={handleSettingsWidget}
								onDelete={handleDeleteWidgetInstance}
							/>
						))}
					</div>
				) : (
					<div className='flex flex-col items-center justify-center py-20 text-center'>
						<div className='text-6xl mb-4 opacity-50'>📊</div>
						<h3 className='text-xl font-semibold text-gray-900 mb-2'>Aucun widget</h3>
						<p className='text-gray-500 mb-6'>Ajoutez votre premier widget pour commencer</p>
						<button
							onClick={handleAddWidget}
							className='flex items-center gap-2 bg-primary bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors'
						>
							<span className='text-lg'>+</span>
							Ajouter un widget
						</button>
					</div>
				)}
			</div>

			<AddWidgetModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				services={services}
			/>
		</>
	);
};

export default HomePage;
