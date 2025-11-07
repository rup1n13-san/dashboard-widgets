import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = ({ children, onServiceClick, onAddWidget }) => {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	const handleCloseSidebar = () => setSidebarOpen(false);
	const handleToggleSidebar = () => setSidebarOpen((s) => !s);

	return (
		<div className='min-h-screen flex bg-gray-50 w-full'>
			{/* Desktop sidebar */}
			<div className='hidden md:block'>
				<Sidebar onServiceClick={onServiceClick} />
			</div>

			{/* Mobile sidebar overlay */}
			{sidebarOpen && (
				<div className='fixed inset-0 z-40 md:hidden flex'>
					<div className='absolute inset-0 bg-black opacity-30' onClick={handleCloseSidebar} />
					<div className='relative w-72 bg-white border-r border-gray-200'>
						<Sidebar
							onServiceClick={(s) => {
								onServiceClick?.(s);
								handleCloseSidebar();
							}}
						/>
					</div>
				</div>
			)}

			{/* Main content area */}
			<div className='flex-1 flex flex-col min-h-screen'>
				<Header onAddWidget={onAddWidget} onToggleSidebar={handleToggleSidebar} />

				<main className='flex-1 overflow-y-auto p-6 pt-4 md:pt-6'>{children}</main>
			</div>
		</div>
	);
};

export default Layout;
