import React from 'react';
import ServiceItem from '../services/ServiceItem';

    const Sidebar = ({ services, onServiceClick }) => {
    const connectedServices = services.filter(s => s.isConnected);
    const disconnectedServices = services.filter(s => !s.isConnected);

    return (
        <aside className="w-72 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 12C12 11.4477 12.4477 11 13 11H19C19.5523 11 20 11.4477 20 12V19C20 19.5523 19.5523 20 19 20H13C12.4477 20 12 19.5523 12 19V12Z" stroke="#000000" stroke-width="2" stroke-linecap="round"></path> <path d="M4 5C4 4.44772 4.44772 4 5 4H8C8.55228 4 9 4.44772 9 5V19C9 19.5523 8.55228 20 8 20H5C4.44772 20 4 19.5523 4 19V5Z" stroke="#000000" stroke-width="2" stroke-linecap="round"></path> <path d="M12 5C12 4.44772 12.4477 4 13 4H19C19.5523 4 20 4.44772 20 5V7C20 7.55228 19.5523 8 19 8H13C12.4477 8 12 7.55228 12 7V5Z" stroke="#000000" stroke-width="2" stroke-linecap="round"></path> </g></svg>
            </div>
            <div>
                <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
                <p className="text-xs text-gray-500">Connected Services</p>
            </div>
            </div>
        </div>

        {/* Services List */}
        <div className="flex-1 overflow-y-auto p-4">
            {/* Connected Services */}
            <div className="space-y-1">
            {connectedServices.map(service => (
                <ServiceItem 
                key={service.id} 
                service={service}
                onClick={() => onServiceClick(service)}
                />
            ))}
            </div>

            {/* Disconnected Services */}
            {disconnectedServices.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 space-y-1">
                {disconnectedServices.map(service => (
                <ServiceItem 
                    key={service.id} 
                    service={service}
                    onClick={() => onServiceClick(service)}
                />
                ))}
            </div>
            )}
        </div>
        </aside>
    );
    };

export default Sidebar;