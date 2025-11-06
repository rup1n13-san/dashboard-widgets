import { Toaster } from 'react-hot-toast';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import PrivateRoute from './components/PrivateRoute';
import { AuthProvider } from './hooks/useAuth';
import HomePage from './pages/HomePage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import OAuthCallback from './pages/auth/OAuthCallback';

function App() {
	return (
		<AuthProvider>
			<Router>
				<Toaster position='top-right' />
				<Routes>
					<Route path='/login' element={<Login />} />
					<Route path='/register' element={<Register />} />
					<Route path='/auth/success' element={<OAuthCallback />} />
					<Route
						path='/'
						element={
							<PrivateRoute>
								<HomePage />
							</PrivateRoute>
						}
					/>
					{/* fallback */}
					<Route path='*' element={<Navigate to='/' replace />} />
				</Routes>
			</Router>
		</AuthProvider>
	);
}

export default App;
