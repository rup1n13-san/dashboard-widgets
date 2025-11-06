import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

    const Layout = ({ children, services, onServiceClick, onAddWidget, onToggleTheme }) => {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* <Sidebar services={services} onServiceClick={onServiceClick} /> */}
        
        <main className="flex-1 flex flex-col overflow-hidden">
            <Header onAddWidget={onAddWidget} onToggleTheme={onToggleTheme} />
            
            <div className="flex-1 overflow-y-auto p-8">
            {children}
            </div>
        </main>
        </div>
    );
    };

export default Layout;