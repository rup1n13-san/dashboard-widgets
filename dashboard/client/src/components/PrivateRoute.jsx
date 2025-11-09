import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PrivateRoute({ children }) {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className='min-h-screen flex items-center justify-center'>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900'></div>
			</div>
		);
	}

	if (!user) {
		// Only redirect to login if we're sure there's no user after loading
		return <Navigate to='/login' replace />;
	}

	if (!user.isEmailVerified) {
		return <Navigate to='/verify-email' replace />;
	}

	return children;
}
