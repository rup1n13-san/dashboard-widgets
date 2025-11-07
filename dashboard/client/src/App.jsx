import { Toaster } from 'react-hot-toast';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import PrivateRoute from './components/PrivateRoute';

import { ServicesProvider } from './context/ServicesContext';
import { AuthProvider } from './hooks/useAuth';
import HomePage from './pages/HomePage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import OAuthCallback from './pages/auth/OAuthCallback';
import Sidebar from './components/layout/Sidebar';
import TrelloCallbackPage from './pages/TrelloCallbackPage';
function App() {
	return (
		<AuthProvider>
			<ServicesProvider>
				<Router>
					<Toaster position='top-right' />
					<div className='flex'>
						<Routes>
							<Route path='/login' element={<Login />} />
							<Route path='/register' element={<Register />} />
							<Route path="/trello-callback" element={<TrelloCallbackPage />} />
							<Route path='/auth/success' element={<OAuthCallback />} />
							<Route
								path='/'
								element={
									<PrivateRoute>
										<div className='flex w-full'>
											<Sidebar />
											<HomePage />
										</div>
									</PrivateRoute>
								}
							/>
							{/* fallback */}
							<Route path='*' element={<Navigate to='/' replace />} />
						</Routes>
					</div>
				</Router>
			</ServicesProvider>
		</AuthProvider>
	);
}

export default App;
