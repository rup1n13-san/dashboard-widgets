import { Toaster } from 'react-hot-toast';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import HomePage from './pages/HomePage';


function App() {
	return (
		<Router>
				<Toaster position='top-right' />
				<Routes>
					<Route
						path='/'
						element={<HomePage />}
					/>
				</Routes>
		</Router>
	);
}

export default App;
