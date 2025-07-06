import React from 'react';
import { useVerifyTokenQuery } from '@/features/auth/authApi';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const ProtectedRouteTest: React.FC = () => {
  const { data, error, isLoading, isSuccess, isError, refetch } = useVerifyTokenQuery();
  // if authMiddleware is added to a backend route, then the backend route will return isSuccess = true if everything goes well (including valid token).
  // if the token is invalid, then it will return isError = true

  if (isLoading) {
    return <p>Checking login status</p>;
  }

  if (isSuccess) { // optional add data?.valid if your backend route also returns valid: true
    return <p>You are logged in.</p>;
  }

  if (isError) {
    const fbqErr = error as FetchBaseQueryError;
    const statusCode = typeof fbqErr.status === 'number' ? fbqErr.status : null;

    if (statusCode === 401 || statusCode === 403) {
      return <p>You are not logged in (status {statusCode}).</p>;
    }

    return <p>Unexpected error (status {statusCode ?? 'unknown'}).</p>;
  }

  return null; // shouldn't happen
};

export default ProtectedRouteTest;