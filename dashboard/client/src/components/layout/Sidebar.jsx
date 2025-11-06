import React from 'react';
import { useServices } from '../../context/ServicesContext';
import { FiPlus } from 'react-icons/fi';
import ServiceItem from './ServiceItem';

export function Sidebar() {
  const { services, connectedServices, loading } = useServices();

  if (loading) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 p-4 h-screen">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const connectedServiceIds = connectedServices.map(s => s.id);

  return (
    <div className="w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold">Dashboard</h2>
          <button className="text-purple-600 hover:bg-purple-50 p-2 rounded-full">
            <FiPlus size={20} />
          </button>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search widgets..."
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg"
          />
        </div>
      </div>

      {/* Connected Services */}
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-500 mb-3">Connected Services</h3>
        <div className="space-y-2">
          {services
            .filter(service => connectedServiceIds.includes(service.id))
            .map(service => (
              <ServiceItem
                key={service.id}
                service={service}
                isConnected={true}
              />
            ))}
        </div>
      </div>

      {/* Available Services */}
      <div className="p-4 border-t border-gray-200">
        <h3 className="text-sm font-medium text-gray-500 mb-3">Available Services</h3>
        <div className="space-y-2">
          {services
            .filter(service => !connectedServiceIds.includes(service.id))
            .map(service => (
              <ServiceItem
                key={service.id}
                service={service}
                isConnected={false}
              />
            ))}
        </div>
      </div>
    </div>
  );
}