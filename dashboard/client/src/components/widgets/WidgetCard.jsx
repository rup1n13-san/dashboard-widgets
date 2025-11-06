
const WidgetCard = ({ widget, onRefresh, onSettings, onDelete }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3 flex-1">
            <div 
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-semibold text-xs shrink-0"
                style={{ backgroundColor: widget.serviceColor }}
            >
                {widget.serviceIcon}
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-base">{widget.title}</h3>
                <p className="text-xs text-gray-500">{widget.serviceName}</p>
            </div>
            </div>

            {/* actions */}
            <div className="flex items-center gap-1">
            <button 
                onClick={() => onRefresh(widget.id)}
                className="p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-gray-500 hover:text-gray-900 transition-colors"
                title="Refresh"
            >
            <svg viewBox="0 0 24 24" className=" w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M11 2L13 3.99545L12.9408 4.05474M13 18.0001L11 19.9108L11.0297 19.9417M12.9408 4.05474L11 6M12.9408 4.05474C12.6323 4.01859 12.3183 4 12 4C7.58172 4 4 7.58172 4 12C4 14.5264 5.17107 16.7793 7 18.2454M17 5.75463C18.8289 7.22075 20 9.47362 20 12C20 16.4183 16.4183 20 12 20C11.6716 20 11.3477 19.9802 11.0297 19.9417M13 22.0001L11.0297 19.9417" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
            </button>
            
            <button 
                onClick={() => onSettings(widget.id)}
                className="p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-gray-500 hover:text-gray-900 transition-colors"
                title="Settings"
            >
            <svg viewBox="0 0 21 21" className=" w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="#5a5858" stroke="#5a5858"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g fill="none" fill-rule="evenodd" stroke="#303030" stroke-linecap="round" stroke-linejoin="round" transform="translate(3 3)"> <path d="m7.5.5c.35132769 0 .69661025.02588228 1.03404495.07584411l.50785434 1.53911115c.44544792.12730646.86820077.30839026 1.26078721.53578009l1.4600028-.70360861c.5166435.39719686.9762801.86487779 1.3645249 1.388658l-.7293289 1.44720284c.2201691.39604534.3936959.82158734.5131582 1.2692035l1.5298263.5338186c.0390082.29913986.0591302.60421522.0591302.91399032 0 .35132769-.0258823.69661025-.0758441 1.03404495l-1.5391112.50785434c-.1273064.44544792-.3083902.86820077-.5357801 1.26078721l.7036087 1.4600028c-.3971969.5166435-.8648778.9762801-1.388658 1.3645249l-1.4472029-.7293289c-.39604532.2201691-.82158732.3936959-1.26920348.5131582l-.5338186 1.5298263c-.29913986.0390082-.60421522.0591302-.91399032.0591302-.35132769 0-.69661025-.0258823-1.03404495-.0758441l-.50785434-1.5391112c-.44544792-.1273064-.86820077-.3083902-1.26078723-.5357801l-1.46000277.7036087c-.51664349-.3971969-.97628006-.8648778-1.36452491-1.388658l.72932886-1.4472029c-.2203328-.39633993-.39395403-.82222042-.51342462-1.27020241l-1.52968981-.53381682c-.03892294-.29882066-.05900023-.60356226-.05900023-.91299317 0-.35132769.02588228-.69661025.07584411-1.03404495l1.53911115-.50785434c.12730646-.44544792.30839026-.86820077.53578009-1.26078723l-.70360861-1.46000277c.39719686-.51664349.86487779-.97628006 1.388658-1.36452491l1.44720284.72932886c.39633995-.2203328.82222044-.39395403 1.27020243-.51342462l.53381682-1.52968981c.29882066-.03892294.60356226-.05900023.91299317-.05900023z" stroke-width=".933"></path> <circle cx="7.5" cy="7.5" r="3"></circle> </g> </g></svg>
            </button>
            
            <button 
                onClick={() => onDelete(widget.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 cursor-pointer text-gray-500 hover:text-red-600 transition-colors"
                title="Delete"
            >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            </button>
            </div>
        </div>

        {/* Content */}
        <div className="p-5">
            {widget.subtitle && (
            <p className="text-sm text-gray-500 mb-4">{widget.subtitle}</p>
            )}
            
            {widget.isLoading ? (
            <div className="flex flex-col items-center gap-3 py-8 text-gray-500">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
                <span className="text-sm">Loading...</span>
            </div>
            ) : (
            <div className="text-3xl font-semibold text-gray-900">
                {widget.mainContent}
            </div>
            )}
        </div>
        </div>
    );
    };

export default WidgetCard;