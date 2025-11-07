import { useState } from "react";
import Layout from "../components/layout/layout";
import WidgetCard from "../components/widgets/WidgetCard";
import AddWidgetModal from "../components/widgets/addWidgetModal";
import { mockServices, mockWidgets } from "../data/mockData";

import { GoogleSearchWidget } from "../components/widgets/GoogleSearchWidget";
import YoutubeWidget from "../components/widgets/YoutubeWidget";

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
//  								</button>
//  							</div>
//  						) : (
//  							<div className='text-sm text-gray-500'>Not signed in</div>
//  						)}
//  					</div>
//  				</div>

//  				{/* Widget Test Area */}
//  				<div className='max-w-xl mx-auto'>
//  					<GoogleSearchWidget widget={widget} onRemove={handleRemoveWidget} />
//  				</div>
//  			</div>
//  		</div>
//  	);
//  }

const HomePage = () => {
  const [services] = useState(mockServices);
  const [widgets, setWidgets] = useState(mockWidgets);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleServiceClick = (service) => {
    console.log("Service clicked:", service);
  };

  const handleAddWidget = () => {
    setIsModalOpen(true);
  };

  const handleAddWidgetSubmit = (newWidget) => {
    setWidgets([...widgets, newWidget]);

    setTimeout(() => {
      setWidgets((prevWidgets) =>
        prevWidgets.map((w) =>
          w.id === newWidget.id
            ? {
                ...w,
                isLoading: false,
                subtitle: "Data loaded successfully",
                mainContent: "Sample data",
              }
            : w
        )
      );
    }, 2000);
  };

  const handleRefreshWidget = (widgetId) => {
    setWidgets(
      widgets.map((w) => (w.id === widgetId ? { ...w, isLoading: true } : w))
    );

    setTimeout(() => {
      setWidgets(
        widgets.map((w) => (w.id === widgetId ? { ...w, isLoading: false } : w))
      );
    }, 1000);
  };

  const handleSettingsWidget = (widgetId) => {
    console.log("Settings widget:", widgetId);
  };

  const handleDeleteWidget = (widgetId) => {
    if (window.confirm("Supprimer ce widget ?")) {
      setWidgets(widgets.filter((w) => w.id !== widgetId));
    }
  };

  const handleRemoveWidget = () => {
    console.log("Widget removed");
  };

  const handleToggleTheme = () => {
    console.log("Toggle theme");
  };

  const googleWidget = {
    id: "google-search-1",
    service: "Google Search",
    title: "Web Search",
    color: "#4285F4",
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
            {widgets.map((widget) => {
              // Affichage conditionnel selon le type de widget
              if (widget.type?.includes("youtube")) {
                return <YoutubeWidget key={widget.id} />;
              }

              if (widget.type === "google-search") {
                return (
                  <GoogleSearchWidget
                    key={widget.id}
                    widget={googleWidget}
                    onRemove={handleRemoveWidget}
                  />
                );
              }

              // Sinon, afficher le widget générique
              return (
                <WidgetCard
                  key={widget.id}
                  widget={widget}
                  onRefresh={handleRefreshWidget}
                  onSettings={handleSettingsWidget}
                  onDelete={handleDeleteWidget}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4 opacity-50">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucun widget
            </h3>
            <p className="text-gray-500 mb-6">
              Ajoutez votre premier widget pour commencer
            </p>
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
