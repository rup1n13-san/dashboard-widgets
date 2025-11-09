import React from 'react';
import { useAuth } from '../hooks/useAuth';

export default function EmailVerification() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 w-full">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Email Verification Required
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Please verify your email address to access the dashboard.
          </p>
          <p className="mt-4 text-center text-sm text-gray-500">
            We've sent a verification email to: <br />
            <span className="font-medium">{user?.email}</span>
          </p>
        </div>
        <div className="mt-6">
          <p className="text-center text-sm text-gray-500">
            Haven't received the email? Check your spam folder or contact support.
          </p>
        </div>
      </div>
    </div>
  );
}