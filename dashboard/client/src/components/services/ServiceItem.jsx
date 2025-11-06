
const ServiceItem = ({ service, onClick }) => {
    return (
        <div 
        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
            !service.isConnected && 'opacity-60'
        }`}
        onClick={onClick}
        >
        <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm shrink-0"
            style={{ backgroundColor: service.color }}
        >
            {service.icon}
        </div>
        
        <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="font-medium text-sm text-gray-900">{service.name}</span>
            {service.isConnected ? (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" fill="#10B981"/>
                <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" stroke="#9CA3AF" strokeWidth="2"/>
                </svg>
            )}
            </div>
            <span className="text-xs text-gray-500">
            {service.widgetCount} widget{service.widgetCount !== 1 ? 's' : ''}
            </span>
        </div>
        </div>
    );
};

export default ServiceItem;