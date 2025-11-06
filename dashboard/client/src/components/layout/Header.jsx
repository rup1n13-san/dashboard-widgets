import React from 'react';

    const Header = ({ onAddWidget, onToggleTheme }) => {
    return (
        <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
            {/* barre de recherche  */}
            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 rounded-lg w-80">
            <svg className="w-5 h-5 text-gray-400" viewBox="0 0 20 20" fill="none">
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2"/>
                <path d="M13 13L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input 
                type="text" 
                placeholder="Search widgets..." 
                className="bg-transparent border-none outline-none w-full text-sm text-gray-900 placeholder-gray-400"
            />
            </div>

            {/* actions */}
            <div className="flex items-center gap-4">          

            {/* Add Widget Button */}
            <button 
                onClick={onAddWidget}
                class="flex items-center gap-2 cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-5 py-1.5 rounded-lg font-bold text-sm transition-colors"
            >
                <span className="text-lg font-bold">+</span>
                Add Widget
            </button>

            {/* User Menu */}
            <div className="border-l border-gray-200 pl-4">
                <div className="flex items-center gap-3 cursor-pointer">
                <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">John Doe</div>
                    <div className="text-xs text-gray-500">john@company.com</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
                    JD
                </div>
                </div>
            </div>
            </div>
        </div>
        </header>
    );
    };

export default Header;