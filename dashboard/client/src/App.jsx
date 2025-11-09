import { Toaster } from 'react-hot-toast';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import PrivateRoute from './components/PrivateRoute';

import Layout from './components/layout/layout';
import { ServicesProvider } from './context/ServicesContext';
import { WidgetsProvider } from './context/WidgetsContext';
import { AuthProvider } from './hooks/useAuth';
import OAuthCallback from './pages/auth/OAuthCallback';
import EmailVerification from './pages/EmailVerification';
import HomePage from './pages/HomePage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

function App() {
	return (
		<AuthProvider>
			<ServicesProvider>
				<WidgetsProvider>
					<Router>
						<Toaster position='top-right' />
						<div className='flex'>
							<Routes>
								<Route path='/login' element={<Login />} />
								<Route path='/register' element={<Register />} />
								<Route path='/verify-email' element={<EmailVerification />} />
								<Route path='/auth/success' element={<OAuthCallback />} />
								<Route
									path='/'
									element={
										<PrivateRoute>
											<Layout>
												<HomePage />
											</Layout>
										</PrivateRoute>
									}
								/>
								{/* fallback */}
								<Route path='*' element={<Navigate to='/' replace />} />
							</Routes>
						</div>
					</Router>
				</WidgetsProvider>
			</ServicesProvider>
		</AuthProvider>
	);
}

export default App;
