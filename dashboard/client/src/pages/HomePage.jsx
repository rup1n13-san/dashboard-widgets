import React, { useState } from 'react';
import Layout from '../components/layout/layout';
import WidgetCard from '../components/widgets/WidgetCard';
import AddWidgetModal from '../components/widgets/addWidgetModal';
import { mockServices, mockWidgets } from '../data/mockData';

	const HomePage = () => {
	const [services] = useState(mockServices);
	const [widgets, setWidgets] = useState(mockWidgets);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const handleServiceClick = (service) => {
		console.log('Service clicked:', service);
	};

	const handleAddWidget = () => {
		setIsModalOpen(true);
	};

	const handleAddWidgetSubmit = (newWidget) => {
		setWidgets([...widgets, newWidget]);
		
		// Simuler le chargement des données après 2 secondes
		setTimeout(() => {
		setWidgets(prevWidgets => 
			prevWidgets.map(w => 
			w.id === newWidget.id 
				? { 
					...w, 
					isLoading: false, 
					subtitle: 'Data loaded successfully',
					mainContent: 'Sample data'
				} 
				: w
			)
		);
		}, 2000);
	};

	const handleRefreshWidget = (widgetId) => {
		setWidgets(widgets.map(w => 
		w.id === widgetId ? { ...w, isLoading: true } : w
		));

		setTimeout(() => {
		setWidgets(widgets.map(w => 
			w.id === widgetId ? { ...w, isLoading: false } : w
		));
		}, 1000);
	};

	const handleSettingsWidget = (widgetId) => {
		console.log('Settings widget:', widgetId);
	};

	const handleDeleteWidget = (widgetId) => {
		if (window.confirm('Supprimer ce widget ?')) {
		setWidgets(widgets.filter(w => w.id !== widgetId));
		}
	};

	const handleToggleTheme = () => {
		console.log('Toggle theme');
	};

	return (
		<>
		<Layout
			services={services}
			onServiceClick={handleServiceClick}
			onAddWidget={handleAddWidget}
			onToggleTheme={handleToggleTheme}
		>
			{widgets.length > 0 ? (
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{widgets.map(widget => (
				<WidgetCard
					key={widget.id}
					widget={widget}
					onRefresh={handleRefreshWidget}
					onSettings={handleSettingsWidget}
					onDelete={handleDeleteWidget}
				/>
				))}
			</div>
			) : (
			<div className="flex flex-col items-center justify-center py-20 text-center">
				<div className="text-6xl mb-4 opacity-50">📊</div>
				<h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun widget</h3>
				<p className="text-gray-500 mb-6">Ajoutez votre premier widget pour commencer</p>
				<button 
				onClick={handleAddWidget}
				className="flex items-center gap-2 bg-primary hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors"
				>
				<span className="text-lg">+</span>
				Ajouter un widget
				</button>
			</div>
			)}
		</Layout>

		<AddWidgetModal
			isOpen={isModalOpen}
			onClose={() => setIsModalOpen(false)}
			services={services}
			onAddWidget={handleAddWidgetSubmit}
		/>
		</>
	);
	};

export default HomePage;